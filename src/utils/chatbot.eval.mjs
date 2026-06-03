// Offline chatbot evaluation harness (run: `node src/utils/chatbot.eval.mjs`).
// A held-out set of Indian-legal questions with the expected response category,
// so we can measure the retrieval/routing quality and catch regressions — the
// kind of evaluation a viva examiner asks for ("how do you know it works?").

import { chatbotResponse } from './aiEngine.js';
import { retrieveSections } from './legalRetrieval.js';

// expect: a substring that MUST appear in the answer for the case to pass.
const CASES = [
  // — Situations should surface helplines / actionable steps —
  { q: 'my husband beats me every day', expect: 'DV Act', tag: 'situation' },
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
const RECALL = [
  { q: 'punishment for robbery', want: 'IPC-392' },
  { q: 'attempt to murder', want: 'IPC-307' },
  { q: 'organised crime', want: 'BNS-111' },
  { q: 'cheating and fraud', want: 'BNS-318' },
  { q: 'theft of property', want: 'BNS-303' },
  { q: 'defamation of character', want: 'IPC-500' },
  { q: 'dowry death', want: 'IPC-304B' },
  { q: 'kidnapping', want: 'IPC-363' },
];
let r = 0;
for (const t of RECALL) {
  const ids = retrieveSections(t.q, 3).map(x => x.doc.id);
  if (ids.includes(t.want)) r++;
}
console.log(`\nRetrieval recall@3: ${r}/${RECALL.length} (${Math.round(100 * r / RECALL.length)}%)\n`);

process.exit(fails.length ? 1 : 0);
