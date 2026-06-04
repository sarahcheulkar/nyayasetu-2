// Offline chatbot evaluation harness (run: `node src/utils/chatbot.eval.mjs`).
// A held-out set of Indian-legal questions with the expected response category,
// so we can measure the retrieval/routing quality and catch regressions — the
// kind of evaluation a viva examiner asks for ("how do you know it works?").

import { chatbotResponse } from './aiEngine.js';
import { retrieveSections } from './legalRetrieval.js';

// expect: a substring that MUST appear in the answer for the case to pass.
const CASES = [
  // — Situations should surface helplines / actionable steps —
  { q: 'my husband beats me every day', expect: '1091', tag: 'situation' },
  { q: 'i was arrested by the police last night', expect: 'Article 22', tag: 'situation' },
  { q: 'someone stole my motorcycle', expect: 'Theft', tag: 'situation' },
  { q: 'i was cheated in an online upi payment', expect: '1930', tag: 'situation' },
  { q: 'my landlord is illegally evicting me', expect: 'Rent Control', tag: 'situation' },

  // — Definitional / section queries should cite the real section —
  { q: 'what is the punishment for robbery', expect: 'Robbery', tag: 'section' },
  { q: 'sentence for attempt to murder', expect: 'Attempt to Murder', tag: 'section' },
  { q: 'tell me about organised crime in bns', expect: 'Organised Crime', tag: 'section' },
  { q: 'punishment for defamation', expect: 'Defamation', tag: 'section' },
  { q: 'kidnapping section', expect: 'Kidnapping', tag: 'section' },
  { q: 'criminal breach of trust', expect: 'Breach of Trust', tag: 'section' },
  { q: 'rash driving punishment', expect: 'Rash Driving', tag: 'section' },

  // — Curated procedural topics —
  { q: 'how do i get bail', expect: 'Bail', tag: 'curated' },
  { q: 'how to file an fir', expect: 'FIR', tag: 'curated' },
  { q: 'i need a free lawyer, no money', expect: 'Legal Aid', tag: 'curated' },
  { q: 'hello', expect: 'Nyaya AI', tag: 'curated' },

  // — Typo tolerance —
  { q: 'robery punishmnt', expect: 'Robbery', tag: 'typo' },
  { q: 'defamaton sectn', expect: 'Defamation', tag: 'typo' },

  // — Context follow-ups —
  { q: 'what is the punishment?', history: [{ role: 'user', content: 'tell me about robbery' }], expect: 'Robbery', tag: 'context' },

  // — Out-of-domain must be refused —
  { q: 'who won the cricket match yesterday', expect: 'only assist with Indian legal', tag: 'refusal' },
  { q: 'write me a python function', expect: 'only assist with Indian legal', tag: 'refusal' },
  { q: 'what is the recipe for biryani', expect: 'only assist with Indian legal', tag: 'refusal' },
];

let pass = 0;
const byTag = {};
const fails = [];
for (const c of CASES) {
  const ans = chatbotResponse(c.q, c.history || []);
  const ok = ans.includes(c.expect);
  byTag[c.tag] = byTag[c.tag] || { pass: 0, total: 0 };
  byTag[c.tag].total++;
  if (ok) { pass++; byTag[c.tag].pass++; } else fails.push({ ...c, got: ans.split('\n')[0] });
}

console.log(`\nChatbot routing eval: ${pass}/${CASES.length} passed (${Math.round(100 * pass / CASES.length)}%)\n`);
for (const [tag, s] of Object.entries(byTag)) {
  console.log(`  ${tag.padEnd(10)} ${s.pass}/${s.total}`);
}
if (fails.length) {
  console.log('\nFailures:');
  for (const f of fails) console.log(`  [${f.tag}] ${JSON.stringify(f.q)}\n     expected ~"${f.expect}"  got: ${f.got}`);
}

// Retrieval recall@3: does the right section appear in the top-3 hits?
// Includes EVERYDAY-language phrasings (not legal jargon) — this is what proves
// the Situation Analyzer can map a layperson's words to the correct section.
const RECALL = [
  // legal-term phrasings
  { q: 'punishment for robbery', want: 'BNS-309' },
  { q: 'attempt to murder', want: 'BNS-109' },
  { q: 'organised crime', want: 'BNS-111' },
  { q: 'cheating and fraud', want: 'BNS-318' },
  { q: 'criminal intimidation', want: 'BNS-351' },
  { q: 'extortion case', want: 'BNS-308' },
  // everyday-language phrasings (the real test)
  { q: 'my motorcycle was stolen', want: 'BNS-303' },
  { q: 'a man attacked me with a knife', want: 'BNS-118' },
  { q: 'he is threatening to leak my photos unless i pay money', want: 'BNS-308' },
  { q: 'a man groped me in the bus', want: 'BNS-74' },
  { q: 'a guy keeps following and messaging me', want: 'BNS-78' },
  { q: 'my neighbour beat me and slapped me', want: 'BNS-115' },
  { q: 'my uncle forged my signature on documents', want: 'BNS-336' },
  { q: 'someone is spreading false rumours about me', want: 'BNS-356' },
  { q: 'two men kidnapped my son', want: 'BNS-137' },
];
let r = 0;
for (const t of RECALL) {
  const ids = retrieveSections(t.q, 3).map(x => x.doc.id);
  if (ids.includes(t.want)) r++;
}
console.log(`\nRetrieval recall@3: ${r}/${RECALL.length} (${Math.round(100 * r / RECALL.length)}%)\n`);

process.exit(fails.length ? 1 : 0);
