import { useState } from 'react';
import { Search, AlertCircle, CheckCircle, Clipboard, ChevronDown, ChevronUp, Mic } from 'lucide-react';

// ─── Statement Analyzer Engine ────────────────────────────────
const inconsistencyPatterns = [
  { pattern: /first.*then|initially.*later|before.*after/i,  type: 'timeline', msg: '⚠️ Timeline inconsistency detected — sequence of events may be contradictory.' },
  { pattern: /always|never|everyone|no one|all the time/i,   type: 'absolute', msg: '⚠️ Absolute language detected — "always/never" claims are often challenged in cross-examination.' },
  { pattern: /i think|i believe|maybe|perhaps|probably|might/i, type: 'speculation', msg: '⚠️ Speculative language — witness is not asserting facts but opinions. Admissibility questionable.' },
  { pattern: /told me|he said|she said|they said/i, type: 'hearsay', msg: '⚠️ Potential hearsay — third-party statement not directly witnessed. May be excluded under Indian Evidence Act/BSA.' },
  { pattern: /i don.t remember|i can.t recall|i forget|not sure/i, type: 'memory', msg: '⚠️ Memory gaps noted — witness demonstrates recall uncertainty. Credibility factor.' },
  { pattern: /everyone saw|many people|the whole locality|neighbors/i, type: 'vagueness', msg: '⚠️ Vague reference to other witnesses — names not specified. Follow up: Who specifically witnessed this?' },
  { pattern: /dark|night|far away|couldn.t see clearly/i, type: 'visibility', msg: '⚠️ Visibility impairment noted — conditions may have prevented clear observation.' },
  { pattern: /angry|furious|hated|wanted to harm/i, type: 'motive', msg: '🔍 Potential motive language detected — may indicate bias or prior animus affecting objectivity.' },
];

const credibilityFactors = [
  { id: 'prior_statement', label: 'Has prior recorded statement (police/magistrate)?' },
  { id: 'hostile', label: 'Is witness related to any party?' },
  { id: 'delay', label: 'Is there unexplained delay in giving statement?' },
  { id: 'corroboration', label: 'Is there corroborating documentary evidence?' },
  { id: 'motive', label: 'Does witness have any known motive to lie?' },
  { id: 'consistency', label: 'Has witness given consistent statements before?' },
];

const crossExamQuestions = [
  'You mentioned [X] — can you tell us exactly when and where this took place?',
  'Were any other witnesses present when this allegedly occurred? Can you name them?',
  'You stated [phrase] — is that your own observation or something you were told?',
  'How long have you known the accused/complainant? Describe your relationship.',
  'What is the lighting/visibility condition at the time and place you describe?',
  'Have you given any statement to the police in this matter before today?',
  'Is there any enmity or dispute between you and the opposite party?',
  'Can you explain the time gap between the incident and when you first reported it?',
  'Were you under the influence of any substance at the time of the alleged event?',
  'What documentation, photographs, or recordings do you have to support your account?',
];

function analyzeStatement(text) {
  const issues = [];
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const wordCount = text.split(/\s+/).length;
  const keywords = [];
  let keyFacts = [];

  // Run pattern checks
  inconsistencyPatterns.forEach(p => {
    if (p.pattern.test(text)) issues.push({ ...p });
  });

  // Extract potential key facts
  const datePattern = /\b(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{1,2}\s+\w+\s+\d{4}|yesterday|last week|last month)\b/gi;
  const timePattern = /\b(\d{1,2}[:\.]\d{2}\s*[AaPp][Mm]?|\d{1,2}\s*[AaPp][Mm]|morning|evening|night|afternoon|midnight)\b/gi;
  const placePattern = /\bat\s+[\w\s]+|\bin\s+[\w\s]+\b/gi;
  const namePattern = /\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g;

  const dates = [...(text.matchAll(datePattern) || [])].map(m => m[0]);
  const times = [...(text.matchAll(timePattern) || [])].map(m => m[0]);
  const places = [...(text.matchAll(placePattern) || [])].map(m => m[0]);
  const names = [...(text.matchAll(namePattern) || [])].map(m => m[0]);

  if (dates.length > 0) keyFacts.push(`📅 Dates mentioned: ${[...new Set(dates)].join(', ')}`);
  if (times.length > 0) keyFacts.push(`🕐 Times mentioned: ${[...new Set(times)].join(', ')}`);
  if (places.length > 0) keyFacts.push(`📍 Locations: ${[...new Set(places)].slice(0, 3).join(', ')}`);
  if (names.length > 0) keyFacts.push(`👤 Names detected: ${[...new Set(names)].slice(0, 5).join(', ')}`);

  // Credibility score (0-100)
  let credScore = 70; // baseline
  if (wordCount < 50) credScore -= 15; // Too short
  if (wordCount > 300) credScore += 10; // Detailed
  credScore -= issues.filter(i => i.type === 'hearsay').length * 8;
  credScore -= issues.filter(i => i.type === 'memory').length * 10;
  credScore -= issues.filter(i => i.type === 'inconsistency').length * 12;
  credScore -= issues.filter(i => i.type === 'speculation').length * 7;
  credScore -= issues.filter(i => i.type === 'absolute').length * 5;
  credScore -= issues.filter(i => i.type === 'visibility').length * 8;
  credScore = Math.max(15, Math.min(95, credScore));

  const relevantCrossQ = crossExamQuestions.filter((_, i) => {
    if (i === 0) return true;
    if (i === 1 && issues.some(x => x.type === 'vagueness')) return true;
    if (i === 2 && issues.some(x => x.type === 'hearsay')) return true;
    if (i === 4 && issues.some(x => x.type === 'visibility')) return true;
    if (i === 5) return true;
    if (i === 6 && issues.some(x => x.type === 'motive')) return true;
    if (i === 7 && issues.some(x => x.type === 'timeline')) return true;
    if (i === 9) return true;
    return false;
  });

  return { issues, keyFacts, credScore, relevantCrossQ: relevantCrossQ.slice(0, 6), wordCount, sentences: sentences.length };
}

const sampleStatement = `I was at home on the night of the incident. Someone told me that the accused was seen running away. I think it was around 9 or 10 at night, but I am not sure exactly. Initially I thought nothing of it, but later I realized it was serious. The accused always used to fight with the complainant, everyone in the locality knows this. It was quite dark outside. I believe the accused must have done this because they had a dispute over money. I cannot remember the exact date but it was sometime last month.`;

export default function WitnessAnalyzer() {
  const [statement, setStatement] = useState('');
  const [result, setResult] = useState(null);
  const [checklist, setChecklist] = useState({});
  const [listening, setListening] = useState(false);
  const [showCross, setShowCross] = useState(false);

  const analyze = () => {
    if (!statement.trim() || statement.trim().split(' ').length < 10) return;
    setResult(analyzeStatement(statement));
  };

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice not supported. Please type.'); return; }
    const r = new SR(); r.lang = 'en-IN'; r.continuous = true;
    r.onresult = e => setStatement(Array.from(e.results).map(r => r[0].transcript).join(' '));
    r.onend = () => setListening(false);
    r.start(); setListening(true);
  };

  const toggleCheck = (id) => setChecklist(c => ({ ...c, [id]: !c[id] }));

  const credColor = result ? (result.credScore >= 70 ? '#10b981' : result.credScore >= 50 ? '#f59e0b' : '#ef4444') : '#6b7280';

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon" style={{ background: 'linear-gradient(135deg, #7c3aed, #a78bfa)' }}>
          <Search size={26} color="white" />
        </div>
        <h1 className="page-title">🕵️ Witness Statement Analyzer</h1>
        <p className="page-subtitle">Paste any witness statement. Our AI flags inconsistencies, hearsay, memory gaps, credibility issues, extracts key facts, and generates sharp cross-examination questions — in seconds.</p>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
        {/* Input Panel */}
        <div>
          <div className="card mb-4">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h4 style={{ margin: 0 }}>Paste Witness Statement</h4>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setStatement(sampleStatement)} id="witness-sample-btn">
                  📄 Load Sample
                </button>
                <button id="witness-voice-btn" className={`btn btn-sm ${listening ? 'btn-danger' : 'btn-secondary'}`} onClick={startListening}>
                  <Mic size={13} /> {listening ? 'Recording…' : 'Voice Input'}
                </button>
              </div>
            </div>
            <textarea id="witness-input" className="form-textarea" style={{ minHeight: 280, fontSize: '0.9rem', lineHeight: 1.8 }}
              placeholder="Paste the witness's statement here... The longer and more detailed, the better the analysis."
              value={statement} onChange={e => { setStatement(e.target.value); setResult(null); }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{statement.trim().split(/\s+/).filter(Boolean).length} words</span>
              <button id="witness-analyze-btn" className="btn btn-primary" onClick={analyze} disabled={statement.trim().split(' ').length < 10} style={{ justifyContent: 'center' }}>
                🔍 Analyze Statement
              </button>
            </div>
          </div>

          {/* Credibility Checklist */}
          <div className="card">
            <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Clipboard size={16} color="#7c3aed" /> Credibility Checklist
              <span style={{ fontSize: '0.72rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: 'auto' }}>For counsel use</span>
            </h4>
            {credibilityFactors.map(f => (
              <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem', borderRadius: '0.625rem', marginBottom: '0.375rem', background: checklist[f.id] ? 'rgba(16,185,129,0.06)' : 'var(--bg-secondary)', cursor: 'pointer' }}
                onClick={() => toggleCheck(f.id)} id={`credcheck-${f.id}`}>
                <div style={{ width: 20, height: 20, borderRadius: '4px', border: `2px solid ${checklist[f.id] ? '#10b981' : 'var(--border-light)'}`, background: checklist[f.id] ? '#10b981' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                  {checklist[f.id] && <CheckCircle size={12} color="white" />}
                </div>
                <span style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>{f.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Analysis Panel */}
        <div>
          {!result ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', border: '2px dashed var(--border-light)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🕵️</div>
              <h4 style={{ color: 'var(--text-muted)', fontWeight: 400 }}>Paste a statement and click Analyze to see: inconsistencies, hearsay flags, key facts, credibility score, and cross-examination questions.</h4>
            </div>
          ) : (
            <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Credibility Score */}
              <div className="card" style={{ textAlign: 'center', borderColor: `${credColor}30`, background: `${credColor}06` }}>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: credColor }}>{result.credScore}%</div>
                <div style={{ fontWeight: 700, color: credColor, fontSize: '1rem', marginBottom: '0.25rem' }}>
                  {result.credScore >= 70 ? 'High Credibility' : result.credScore >= 50 ? 'Medium Credibility' : 'Low Credibility'}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>AI credibility estimate • {result.wordCount} words, {result.sentences} sentences</div>
                <div className="progress-bar" style={{ marginTop: '0.75rem', height: 10 }}>
                  <div className="progress-fill" style={{ width: `${result.credScore}%`, background: credColor, height: 10 }} />
                </div>
              </div>

              {/* Issues Found */}
              {result.issues.length > 0 && (
                <div className="card">
                  <h4 className="mb-3" style={{ color: '#ef4444' }}>🚨 Issues Flagged ({result.issues.length})</h4>
                  {result.issues.map((issue, i) => (
                    <div key={i} style={{ padding: '0.75rem', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '0.625rem', marginBottom: '0.5rem', fontSize: '0.85rem', lineHeight: 1.6 }}>
                      <span className="badge badge-danger" style={{ fontSize: '0.6rem', marginRight: '0.5rem' }}>{issue.type}</span>
                      {issue.msg}
                    </div>
                  ))}
                </div>
              )}

              {result.issues.length === 0 && (
                <div className="card" style={{ background: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                    <CheckCircle size={20} color="#10b981" />
                    <span>No major inconsistencies or hearsay patterns detected in this statement.</span>
                  </div>
                </div>
              )}

              {/* Key Facts Extracted */}
              {result.keyFacts.length > 0 && (
                <div className="card">
                  <h4 className="mb-3" style={{ color: '#0d9488' }}>🔑 Key Facts Extracted</h4>
                  {result.keyFacts.map((f, i) => (
                    <div key={i} style={{ padding: '0.5rem 0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.625rem', marginBottom: '0.375rem', fontSize: '0.85rem' }}>{f}</div>
                  ))}
                </div>
              )}

              {/* Cross Exam Questions */}
              <div className="card">
                <button id="witness-crossq-toggle" onClick={() => setShowCross(!showCross)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', width: '100%', fontFamily: 'var(--font-sans)', padding: 0 }}>
                  <h4 style={{ margin: 0, flex: 1, textAlign: 'left', color: '#7c3aed' }}>⚔️ Cross-Examination Questions ({result.relevantCrossQ.length})</h4>
                  {showCross ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                </button>
                {showCross && (
                  <div className="animate-slideDown" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                    {result.relevantCrossQ.map((q, i) => (
                      <div key={i} style={{ padding: '0.75rem 1rem', background: 'rgba(124,58,237,0.05)', border: '1px solid rgba(124,58,237,0.15)', borderRadius: '0.625rem', fontSize: '0.875rem', lineHeight: 1.6 }}>
                        <span style={{ fontWeight: 700, color: '#7c3aed', marginRight: '0.5rem' }}>Q{i + 1}.</span>{q}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Indian Evidence Act guidance */}
              <div className="card" style={{ background: 'rgba(59,130,246,0.05)', borderColor: 'rgba(59,130,246,0.2)' }}>
                <h4 className="mb-3" style={{ color: '#1d4ed8' }}>📜 Applicable Legal Provisions</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem' }}>
                  {result.issues.some(x => x.type === 'hearsay') && <div><strong>Bharatiya Sakshya Adhiniyam (BSA) S.27:</strong> Hearsay evidence is inadmissible unless covered by exceptions (dying declaration, res gestae etc.)</div>}
                  {result.issues.some(x => x.type === 'memory') && <div><strong>BSA S.145:</strong> Previous statements used to contradict witness — memory gaps can be used in cross-examination.</div>}
                  {result.issues.some(x => x.type === 'motive') && <div><strong>BSA S.148:</strong> Questions affecting credibility, including motive to misrepresent, are permissible.</div>}
                  {!result.issues.some(x => ['hearsay', 'memory', 'motive'].includes(x.type)) && <div><strong>BSA S.118:</strong> All persons are competent to testify unless prevented by extreme age, unsound mind, or disease. Competency ≠ credibility.</div>}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
