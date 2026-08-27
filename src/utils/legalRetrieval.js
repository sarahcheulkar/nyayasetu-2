// ── Offline Legal Retrieval (RAG, retrieval half) ────────────────────────────
// A tiny, dependency-free TF-IDF retriever over the project's BNS/IPC corpus.
// This is the "R" in RAG: given a question it returns the most relevant REAL
// statutory sections (with citations) — it never invents a section. It runs
// fully offline in pure JS and is light enough for any phone (no model, no
// vector DB; the corpus is a few dozen short docs). When an online LLM is added
// later, feed these retrieved docs into the prompt as grounding context.
//
// Why TF-IDF (not embeddings) for the first version: for a few dozen snippets,
// keyword TF-IDF + cosine is accurate, instant, and needs zero download. The
// retrieve() interface is designed so a transformers.js embedding ranker can be
// swapped in later without touching callers.

import { ipcSections, bnsSections } from '../data/ipc_bns.js';
import { alignedMappings } from '../data/aligned_mappings.js';
import { tokenize, editDistance, STOPWORDS } from './textMatch.js';

export function lookupSection(sectionId) {
    if (!sectionId) return null;
    const [act, ...rest] = sectionId.split('-');
    const secNo = rest.join('-');
    if (act === 'IPC') {
        return ipcSections.find(s => s.section === secNo);
    } else {
        return bnsSections.find(s => s.section === secNo);
    }
}

// ── Build the corpus: one document per statutory section ─────────────────────
// We index BNS as the primary law (it replaced IPC in July 2024) and IPC for
// historical lookups / the IPC↔BNS mapping the app advertises.
function buildCorpus() {
  const docs = [];
  
  // Hydrate BNS sections
  for (const s of bnsSections) {
    const mapping = alignedMappings.find(m => String(m.bns_section) === String(s.number));
    const title = mapping ? (mapping.bns_title || s.title) : s.title;
    const desc = mapping ? (mapping.bns_description || s.description) : s.description;
    const punishment = mapping ? (mapping.bns_punishment || s.punishment) : s.punishment;
    docs.push({
      ...s,
      title,
      description: desc,
      punishment,
      searchText: `${title} ${title} ${desc} ${s.category} ${(s.tags || []).join(' ')} ${(s.tags || []).join(' ')} ${punishment}`,
    });
  }
  
  // Hydrate IPC sections
  for (const s of ipcSections) {
    const mapping = alignedMappings.find(m => String(m.ipc_section) === String(s.number));
    const title = mapping ? (mapping.ipc_title || s.title) : s.title;
    const desc = mapping ? (mapping.ipc_description || s.description) : s.description;
    const punishment = mapping ? (mapping.ipc_punishment || s.punishment) : s.punishment;
    docs.push({
      ...s,
      title,
      description: desc,
      punishment,
      searchText: `${title} ${title} ${desc} ${s.category} ${(s.tags || []).join(' ')} ${(s.tags || []).join(' ')} ${punishment}`,
    });
  }
  return docs;
}

function prepTokens(text) {
  return tokenize(text).filter(t => t.length > 1 && !STOPWORDS.has(t));
}

// ── Build the TF-IDF index once at module load ───────────────────────────────
function buildIndex(docs) {
  const N = docs.length;
  const df = new Map();              // term -> document frequency
  const docVectors = [];             // per-doc Map(term -> tf)

  for (const doc of docs) {
    const tf = new Map();
    const tokens = prepTokens(doc.searchText);
    for (const tok of tokens) tf.set(tok, (tf.get(tok) || 0) + 1);
    for (const term of tf.keys()) df.set(term, (df.get(term) || 0) + 1);
    docVectors.push(tf);
  }

  const idf = new Map();
  for (const [term, freq] of df) idf.set(term, Math.log((N + 1) / (freq + 1)) + 1);

  // Convert each doc's tf map into an L2-normalised tf-idf weight map.
  const docWeights = docVectors.map(tf => {
    const w = new Map();
    let norm = 0;
    for (const [term, count] of tf) {
      const weight = (1 + Math.log(count)) * (idf.get(term) || 0);
      w.set(term, weight);
      norm += weight * weight;
    }
    norm = Math.sqrt(norm) || 1;
    for (const term of w.keys()) w.set(term, w.get(term) / norm);
    return w;
  });

  return { idf, docWeights, vocab: [...df.keys()] };
}

const CORPUS = buildCorpus();
const INDEX = buildIndex(CORPUS);

// Map a query token to a vocabulary term, tolerating a single typo. Stricter
// than the rule engine's tokenMatches: NO substring/containment (which would
// wrongly map "rent" → "diffe[rent]"), only a near-identical edit-distance-1
// match between similar-length words. Avoids spurious retrieval hits.
function resolveToken(tok) {
  if (INDEX.idf.has(tok)) return tok;
  if (tok.length < 5) return null;          // too short to fuzzy-resolve safely
  for (const term of INDEX.vocab) {
    if (term.length < 4 || term[0] !== tok[0]) continue;
    if (Math.abs(term.length - tok.length) > 1) continue;
    if (editDistance(tok, term) <= 1) return term;
  }
  return null;
}

function buildQueryVector(query) {
  const tf = new Map();
  for (const raw of prepTokens(query)) {
    const term = resolveToken(raw);
    if (term) tf.set(term, (tf.get(term) || 0) + 1);
  }
  const w = new Map();
  let norm = 0;
  for (const [term, count] of tf) {
    const weight = (1 + Math.log(count)) * (INDEX.idf.get(term) || 0);
    w.set(term, weight);
    norm += weight * weight;
  }
  norm = Math.sqrt(norm) || 1;
  for (const term of w.keys()) w.set(term, w.get(term) / norm);
  return w;
}

function cosine(qVec, dVec) {
  // Iterate the smaller map for speed; both are L2-normalised so dot = cosine.
  const [small, large] = qVec.size < dVec.size ? [qVec, dVec] : [dVec, qVec];
  let dot = 0;
  for (const [term, weight] of small) {
    const other = large.get(term);
    if (other) dot += weight * other;
  }
  return dot;
}

/**
 * Retrieve the most relevant legal sections for a query.
 * @param {string} query
 * @param {number} k  number of results
 * @returns {Array<{doc: object, score: number}>}  sorted, score in [0,1]
 */
export function retrieveSections(query, k = 3) {
  const qVec = buildQueryVector(query);
  if (qVec.size === 0) return [];
  const scored = INDEX.docWeights.map((dVec, i) => {
    // BNS is the operative law since July 2024 — give it a small edge so it
    // ranks as primary when a matching IPC and BNS section both score.
    const boost = CORPUS[i].act === 'BNS' ? 1.15 : 1;
    return { doc: CORPUS[i], score: Math.min(1, cosine(qVec, dVec) * boost) };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.filter(r => r.score > 0).slice(0, k);
}

// Below MIN, retrieval is too weak to trust — fall back rather than show a
// barely-related section. At/above HIGH, the query is clearly section-specific,
// so a grounded section answer should beat coarse curated keyword matches
// (e.g. "attempt to murder" should not collapse to the generic "murder" blurb).
export const RETRIEVAL_MIN_SCORE = 0.18;
export const RETRIEVAL_HIGH_SCORE = 0.42;

const DISCLAIMER = '\n\n⚖️ *General legal information grounded in the Act, not legal advice.*';

// Format retrieved sections into a grounded, cited chat answer.
export function formatSectionAnswer(results) {
  if (!results.length) return null;
  const top = results[0].doc;
  const map = top.act === 'BNS' && top.ipcEquivalent ? `  *(was ${top.ipcEquivalent.replace('-', ' ')})*`
    : top.act === 'IPC' && top.bnsEquivalent ? `  *(now ${top.bnsEquivalent.replace('-', ' ')})*`
    : top.newProvision ? '  *(new in BNS 2023)*' : '';

  let out = `**${top.act} Section ${top.number} — ${top.title}**${map}\n\n`;
  out += `${top.description}\n\n`;
  out += `**Punishment:** ${top.punishment}\n`;
  out += `**Category:** ${top.category}`;

  // List up to two other relevant sections as "related".
  const related = results.slice(1, 3)
    .map(r => `${r.doc.act} ${r.doc.number} (${r.doc.title})`);
  if (related.length) out += `\n\n*Related:* ${related.join(' · ')}`;

  return out + DISCLAIMER;
}
