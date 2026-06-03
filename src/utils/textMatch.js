// Shared text-matching utilities (used by aiEngine.js and legalRetrieval.js).
// Kept dependency-free so both the rule engine and the retrieval index can
// import them without creating a circular dependency.

// Optimal String Alignment distance (Damerau-Levenshtein with adjacent
// transpositions), so common typos like "bial"→"bail" cost 1, not 2.
export function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); // transposition
      }
    }
  }
  return d[m][n];
}

// Does one input token approximately equal a target word?
// Typos rarely change the first letter, so we require it to match — this keeps
// fuzzing tight (e.g. "bial"→"bail" ✓ but "jail"→"bail" ✗).
export function tokenMatches(token, word) {
  if (token === word) return true;
  // Never fuzzy-match very short strings — "a"/"is"/"by" would spuriously hit
  // long words via substring/edit-distance. Short words must match exactly.
  if (word.length <= 3 || token.length <= 3) return false;
  // Containment, but only between sufficiently long strings (bailable ⊃ bail).
  if (token.length >= 4 && word.length >= 4 &&
      (token.includes(word) || word.includes(token))) return true;
  if (token[0] !== word[0]) return false;        // typos rarely change 1st letter
  const tolerance = word.length <= 6 ? 1 : 2;
  return editDistance(token, word) <= tolerance;
}

// Split a string into searchable tokens (Latin digits + Devanagari).
export function tokenize(text) {
  return text.toLowerCase().split(/[^a-z0-9ऀ-ॿ]+/).filter(Boolean);
}

// English stopwords + a few legal-query filler words. Dropping these from the
// TF-IDF index sharpens retrieval (so "what is the punishment for theft"
// ranks on "punishment"/"theft", not "what"/"is"/"the").
export const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'of', 'to', 'in', 'on',
  'for', 'and', 'or', 'but', 'if', 'with', 'as', 'by', 'at', 'from', 'into', 'about', 'my', 'me',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'this', 'that', 'these', 'those', 'what', 'which',
  'who', 'whom', 'how', 'when', 'where', 'why', 'do', 'does', 'did', 'can', 'could', 'should',
  'would', 'will', 'shall', 'may', 'might', 'has', 'have', 'had', 'get', 'got', 'whoever', 'any',
  'some', 'all', 'no', 'not', 'so', 'than', 'then', 'there', 'their', 'his', 'her', 'shall',
]);
