import { useState, useRef, useEffect } from 'react';
import { Scale, Mic, Send, Volume2, RotateCcw, ChevronRight, AlertCircle, CheckCircle, Gavel } from 'lucide-react';

// ─── AI Judge AI Engine ────────────────────────────────────────
const judgePersonalities = [
  {
    id: 'strict',
    name: 'Justice Rajendra Kumar',
    court: 'Delhi High Court',
    style: 'Strict & Technical',
    avatar: '⚖️',
    description: 'Demands precise legal citations. Interrupts frequently. Asks tough questions on procedure.',
    color: '#991b1b',
    bg: 'rgba(153,27,27,0.08)',
  },
  {
    id: 'balanced',
    name: 'Justice Priya Nair',
    court: 'Bombay High Court',
    style: 'Balanced & Analytical',
    avatar: '🏛️',
    description: 'Fair minded. Weighs both sides. Appreciates structured arguments with clear facts.',
    color: '#1d4ed8',
    bg: 'rgba(29,78,216,0.08)',
  },
  {
    id: 'empathetic',
    name: 'Justice Meera Shah',
    court: 'Supreme Court of India',
    style: 'Rights-Focused',
    avatar: '🌟',
    description: 'Prioritizes fundamental rights and social justice. Questions on impact on common people.',
    color: '#0d9488',
    bg: 'rgba(13,148,136,0.08)',
  },
];

const judgeResponses = {
  strict: {
    opening: [
      "Counsel, before you proceed — which section of CrPC or BNSS are you relying on? Cite precisely.",
      "I've read your brief. The limitation issue concerns me. Address that first before anything else.",
      "Counsel, this court's time is valuable. State your strongest legal point — just one — in 30 seconds.",
    ],
    interrupt: [
      "⚠️ Stop! That's a bald assertion. Where is the evidence? Paragraph number, please.",
      "⚠️ Counsel, that argument was rejected by the Supreme Court in 2019. Are you aware of that?",
      "⚠️ You're trying my patience. The other side's argument on Section 173 is quite compelling. How do you distinguish?",
      "⚠️ I'm not convinced. The FIR was filed 6 months after the incident. Address this delay.",
    ],
    impressed: [
      "✅ That's a good point, counsel. The precedent supports you on that specific issue.",
      "✅ I'll note that argument. However, does your position survive if I read Section 438 strictly?",
      "✅ Proceed. But I want your response to the State's objection on maintainability.",
    ],
    verdict: [
      "After hearing arguments, I find the legal position of the petitioner to be {outcome}. The reasoning is sound on {strong_point} but deficient on procedural compliance.",
    ],
  },
  balanced: {
    opening: [
      "Good morning, counsel. Please begin with the facts — briefly — and then take me to the core legal question.",
      "I've read the brief. What is the single most important legal question this court must answer today?",
      "Counsel, before we begin — is there any possibility of a settlement? No? Very well, proceed.",
    ],
    interrupt: [
      "⚠️ Counsel, please pause. How does your argument reconcile with the ratio in Maneka Gandhi v. Union of India?",
      "⚠️ The opposing counsel makes a fair point about delay. How do you explain the 8-month gap?",
      "⚠️ Is there any documentary evidence supporting what you just stated? I'd like to see it.",
    ],
    impressed: [
      "✅ That's a well-taken point. I understand the distinction you're drawing.",
      "✅ That case is directly on point. What about the jurisdiction question, though?",
      "✅ The logic is clear. But how does the court ensure implementation if we rule in your favour?",
    ],
  },
  empathetic: {
    opening: [
      "We're dealing with a citizen whose fundamental rights may be at stake. Begin with the human impact, then the law.",
      "Counsel, tell me — who are the people most affected by this matter? Let's start there.",
      "Article 21 is the soul of our Constitution. How does this case touch that right?",
    ],
    interrupt: [
      "⚠️ Counsel, I appreciate the technical argument, but what does justice demand in this specific case?",
      "⚠️ You've cited the law correctly. But laws exist to serve people, not the other way around. Address the human aspect.",
      "⚠️ The Supreme Court has repeatedly held that access to justice is a fundamental right. How does denying this application advance that right?",
    ],
    impressed: [
      "✅ That argument resonates with the constitutional ethos the framers intended.",
      "✅ Counsel, you've identified the core injustice here. However, what is your specific prayer?",
      "✅ That's a compelling socio-legal argument. Can you back it with citations from NALSA judgments?",
    ],
  },
};

const caseTypes = [
  { id: 'bail', label: '⛓️ Bail Application', context: 'Your client is in custody. Argue for bail based on personal liberty and no flight risk.' },
  { id: 'fir_quash', label: '🗑️ FIR Quashing (HC)', context: 'Challenge the FIR as malicious and abuse of process. Argue for quashing under Article 226.' },
  { id: 'writ', label: '📜 Writ Petition (Art. 226)', context: 'Government has denied a fundamental right. Argue the writ petition before the High Court.' },
  { id: 'civil_injunction', label: '🔒 Interim Injunction', context: 'Argue for an interim injunction to prevent irreparable harm to your client before trial.' },
  { id: 'anticipatory_bail', label: '🛡️ Anticipatory Bail', context: 'Your client fears arrest. Argue for anticipatory bail under Section 438 CrPC / BNSS.' },
  { id: 'sc_appeal', label: '🏛️ SLP before Supreme Court', context: 'Challenge the High Court\'s order in an SLP. Argue special leave is warranted.' },
];

function getJudgeResponse(judge, input, turn) {
  const responses = judgeResponses[judge.id];
  const inputLower = input.toLowerCase();
  const hasSection = /section|article|s\.\s?\d|ipc|bns|crpc|bnss/i.test(input);
  const hasCase = /vs?\.|v\.|judgement|held|precedent|ratio|2019|2020|2021|2022|2023|2024/i.test(input);
  const isShort = input.split(' ').length < 20;

  if (turn === 0) {
    return responses.opening[Math.floor(Math.random() * responses.opening.length)];
  }

  if (isShort) {
    return `⚠️ Counsel, that response is too brief. This is a court of law — develop your argument with facts, law, and precedent. Try again with full reasoning.`;
  }

  if (hasSection && hasCase) {
    const impressed = responses.impressed;
    return impressed[Math.floor(Math.random() * impressed.length)];
  }

  if (!hasSection && turn > 1) {
    return `⚠️ Counsel, I appreciate the narrative, but you haven't cited a single legal provision. Which statute or precedent supports your submission? The court cannot proceed on sympathy alone.`;
  }

  const interrupts = responses.interrupt;
  return interrupts[Math.floor(Math.random() * interrupts.length)];
}

function generateVerdict(judge, caseType, userMessages) {
  const hasGoodCitations = userMessages.some(m =>
    /section|article|ipc|bns|crpc|bnss|supreme court|high court/i.test(m) &&
    /2019|2020|2021|2022|2023|2024|held|ratio|precedent/i.test(m)
  );
  const hasArgued = userMessages.length >= 3;
  const avgLength = userMessages.reduce((a, m) => a + m.split(' ').length, 0) / userMessages.length;

  const outcome = hasGoodCitations && hasArgued && avgLength > 30 ? 'PARTLY ALLOWED' :
    hasArgued && avgLength > 20 ? 'RESERVED FOR HEARING' : 'REJECTED';

  const score = Math.min(100, Math.round(
    (hasGoodCitations ? 35 : 0) + (hasArgued ? 30 : 0) + Math.min(35, avgLength)
  ));

  return {
    outcome,
    score,
    feedback: [
      hasGoodCitations ? '✅ Good use of legal citations and precedents' : '❌ Lacked specific legal citations — cite sections and case names',
      hasArgued ? '✅ Developed multiple arguments across the hearing' : '❌ Needed more substantive arguments',
      avgLength > 30 ? '✅ Well-developed submissions with adequate detail' : '❌ Arguments were too brief — expand reasoning',
      caseType === 'bail' ? '💡 Tip: For bail, always address: (1) nature of offence, (2) flight risk, (3) evidence tampering risk, (4) personal antecedents' : '',
      caseType === 'writ' ? '💡 Tip: For writs, establish: (1) fundamental right violated, (2) state action, (3) absence of alternative remedy' : '',
    ].filter(Boolean),
  };
}

export default function CourtSimulator() {
  const [phase, setPhase] = useState('setup'); // setup | hearing | verdict
  const [selectedJudge, setSelectedJudge] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [turn, setTurn] = useState(0);
  const [isJudgeTyping, setIsJudgeTyping] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const [listening, setListening] = useState(false);
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startHearing = () => {
    if (!selectedJudge || !selectedCase) return;
    const openingByJudge = getJudgeResponse(selectedJudge, '', 0);
    setMessages([{ role: 'judge', text: openingByJudge, time: new Date().toLocaleTimeString() }]);
    setPhase('hearing');
    setTurn(1);
  };

  const sendArgument = () => {
    if (!input.trim() || isJudgeTyping) return;
    const userMsg = { role: 'user', text: input, time: new Date().toLocaleTimeString() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsJudgeTyping(true);

    setTimeout(() => {
      const userOnlyMessages = newMessages.filter(m => m.role === 'user').map(m => m.text);

      if (turn >= 5) {
        const v = generateVerdict(selectedJudge, selectedCase.id, userOnlyMessages);
        setVerdict(v);
        setMessages(prev => [...prev, {
          role: 'judge',
          text: `Order! After hearing arguments from both sides, this matter is hereby — **${v.outcome}**.\n\nThe Court has considered the submissions made. ${v.score >= 60 ? 'Counsel demonstrated reasonable legal preparation.' : 'The arguments lacked sufficient legal foundation.'}`,
          time: new Date().toLocaleTimeString(),
          isVerdict: true,
        }]);
        setPhase('verdict');
      } else {
        const resp = getJudgeResponse(selectedJudge, input, turn);
        setMessages(prev => [...prev, { role: 'judge', text: resp, time: new Date().toLocaleTimeString() }]);
        setTurn(t => t + 1);
      }
      setIsJudgeTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice not supported in this browser. Type your argument.');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.lang = 'en-IN';
    recognitionRef.current.onresult = e => {
      const transcript = e.results[0][0].transcript;
      setInput(prev => prev ? prev + ' ' + transcript : transcript);
    };
    recognitionRef.current.onend = () => setListening(false);
    recognitionRef.current.start();
    setListening(true);
  };

  const reset = () => { setPhase('setup'); setMessages([]); setTurn(0); setVerdict(null); setSelectedJudge(null); setSelectedCase(null); };

  const outcomeColor = { 'ALLOWED': '#10b981', 'PARTLY ALLOWED': '#f59e0b', 'RESERVED FOR HEARING': '#3b82f6', 'REJECTED': '#ef4444' };

  if (phase === 'setup') return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Gavel size={28} /></div>
        <h1 className="page-title">⚖️ AI Courtroom Simulator</h1>
        <p className="page-subtitle">Practice arguing real legal cases in front of an AI judge. Experience the pressure of a real courtroom, get feedback on your arguments, and learn what separates winning arguments from losing ones.</p>
      </div>
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.06), rgba(13,148,136,0.03))', borderColor: 'rgba(239,68,68,0.2)' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ fontSize: '2rem' }}>🎭</div>
          <div>
            <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>How It Works</div>
            <div style={{ fontSize: '0.875rem', lineHeight: 1.8, color: 'var(--text-secondary)' }}>
              1. Choose a case type and a judge → 2. Present your oral arguments (text or voice) → 3. The judge interrupts, questions, and challenges you → 4. After 5 exchanges, receive a ruling and detailed feedback on your performance.
            </div>
          </div>
        </div>
      </div>

      {/* Case Type Selection */}
      <h3 className="mb-4">Step 1 — Select Your Case</h3>
      <div className="grid-3 mb-6">
        {caseTypes.map(c => (
          <button key={c.id} id={`sim-case-${c.id}`}
            onClick={() => setSelectedCase(c)}
            style={{ padding: '1.25rem', borderRadius: '1rem', border: `2px solid ${selectedCase?.id === c.id ? '#0d9488' : 'var(--border-light)'}`, background: selectedCase?.id === c.id ? 'rgba(13,148,136,0.08)' : 'var(--bg-card)', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)', transition: 'all 0.2s' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>{c.label}</div>
            <div style={{ fontSize: '0.78rem', lineHeight: 1.6, color: 'var(--text-muted)' }}>{c.context}</div>
          </button>
        ))}
      </div>

      {/* Judge Selection */}
      <h3 className="mb-4">Step 2 — Pick Your Judge</h3>
      <div className="grid-3 mb-6">
        {judgePersonalities.map(j => (
          <button key={j.id} id={`sim-judge-${j.id}`}
            onClick={() => setSelectedJudge(j)}
            style={{ padding: '1.5rem', borderRadius: '1rem', border: `2px solid ${selectedJudge?.id === j.id ? j.color : 'var(--border-light)'}`, background: selectedJudge?.id === j.id ? j.bg : 'var(--bg-card)', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)', transition: 'all 0.2s' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{j.avatar}</div>
            <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.25rem', color: selectedJudge?.id === j.id ? j.color : 'var(--text-primary)' }}>{j.name}</div>
            <div style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: j.color, marginBottom: '0.5rem' }}>{j.court}</div>
            <span style={{ fontSize: '0.7rem', background: j.bg, color: j.color, padding: '0.15rem 0.6rem', borderRadius: '1rem', fontWeight: 700 }}>{j.style}</span>
            <p style={{ fontSize: '0.78rem', marginTop: '0.75rem', lineHeight: 1.6 }}>{j.description}</p>
          </button>
        ))}
      </div>

      {selectedCase && selectedJudge && (
        <div className="card animate-scaleIn" style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>🔨</div>
          <h3 style={{ marginBottom: '0.5rem' }}>Ready to Enter Court!</h3>
          <p style={{ marginBottom: '1.25rem' }}>Arguing <strong>{selectedCase.label}</strong> before <strong>{selectedJudge.name}</strong></p>
          <button id="sim-start-btn" className="btn btn-primary btn-lg" onClick={startHearing} style={{ justifyContent: 'center' }}>
            <Gavel size={18} /> All Rise — Begin Hearing
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="page-container animate-fadeIn">
      {/* Courtroom Header */}
      <div style={{ padding: '1rem 1.5rem', background: selectedJudge?.bg || 'var(--bg-secondary)', border: `1px solid ${selectedJudge?.color || 'var(--border-light)'}30`, borderRadius: '1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '2rem' }}>{selectedJudge?.avatar}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: '1rem' }}>{selectedJudge?.court}</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedCase?.label} • Presiding: {selectedJudge?.name}</div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <div style={{ padding: '0.375rem 0.875rem', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', animation: 'pulse-red 2s infinite' }} />
            IN SESSION
          </div>
          <span style={{ padding: '0.375rem 0.875rem', background: 'var(--bg-secondary)', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600 }}>Turn {turn}/5</span>
          {phase === 'verdict' && <button className="btn btn-secondary btn-sm" onClick={reset}><RotateCcw size={14} /> New Case</button>}
        </div>
      </div>

      {/* Chat Window */}
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '1.25rem', overflow: 'hidden', marginBottom: '1rem', boxShadow: 'var(--shadow-lg)' }}>
        {/* Courtroom Banner */}
        <div style={{ background: 'linear-gradient(90deg, #1a1a2e, #16213e)', padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', animation: 'pulse-red 2s infinite' }} />
          <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.8rem', fontWeight: 600 }}>COURTROOM RECORDING — ORAL PROCEEDINGS</span>
          <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', fontFamily: 'monospace' }}>{new Date().toLocaleDateString('en-IN')}</span>
        </div>

        {/* Messages */}
        <div style={{ height: 420, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Case context */}
          <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.875rem', padding: '1rem', border: '1px solid var(--border-light)', opacity: 0.8 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem', textTransform: 'uppercase' }}>📋 Case Brief — For Counsel</div>
            <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.7 }}>{selectedCase?.context}</p>
          </div>

          {messages.map((msg, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: msg.role === 'judge' ? `linear-gradient(135deg, ${selectedJudge?.color}, ${selectedJudge?.color}99)` : 'linear-gradient(135deg, #0d9488, #14b8a6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: msg.role === 'judge' ? '1rem' : '0.75rem', fontWeight: 800, color: 'white', flexShrink: 0 }}>
                {msg.role === 'judge' ? selectedJudge?.avatar : '🧑‍⚖️'}
              </div>
              <div style={{ maxWidth: '75%' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.375rem', textAlign: msg.role === 'user' ? 'right' : 'left' }}>
                  {msg.role === 'judge' ? selectedJudge?.name : 'You (Counsel)'} • {msg.time}
                </div>
                <div style={{
                  padding: '0.875rem 1.125rem', borderRadius: '1rem', fontSize: '0.9rem', lineHeight: 1.7,
                  background: msg.role === 'judge' ? (msg.isVerdict ? `${selectedJudge?.color}15` : 'var(--bg-secondary)') : 'linear-gradient(135deg, #0d9488, #14b8a6)',
                  color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                  border: msg.isVerdict ? `2px solid ${selectedJudge?.color}` : '1px solid var(--border-light)',
                  ...(msg.role === 'user' ? { borderBottomRightRadius: '0.25rem' } : { borderBottomLeftRadius: '0.25rem' }),
                  whiteSpace: 'pre-wrap',
                }}>
                  {msg.text}
                </div>
              </div>
            </div>
          ))}

          {isJudgeTyping && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${selectedJudge?.color}, ${selectedJudge?.color}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>{selectedJudge?.avatar}</div>
              <div style={{ padding: '0.75rem 1.125rem', background: 'var(--bg-secondary)', borderRadius: '1rem', border: '1px solid var(--border-light)' }}>
                <div className="typing-dots"><div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" /></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        {phase === 'hearing' && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-light)', background: 'var(--bg-secondary)' }}>
            <div style={{ marginBottom: '0.625rem', fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
              💡 Tip: Include legal sections (e.g., "Section 438 CrPC"), case names, and facts. Use voice input to practice oral advocacy!
            </div>
            <div style={{ display: 'flex', gap: '0.625rem' }}>
              <textarea id="sim-input" className="form-input" style={{ flex: 1, minHeight: 80, resize: 'none', fontSize: '0.875rem' }}
                placeholder="Your oral argument to the court... Cite sections, mention precedents, address the judge's concerns..."
                value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && e.ctrlKey) sendArgument(); }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <button id="sim-send-btn" className="btn btn-primary" onClick={sendArgument} disabled={!input.trim() || isJudgeTyping} style={{ justifyContent: 'center' }}>
                  <Send size={16} /> Submit
                </button>
                <button id="sim-voice-btn" className={`btn ${listening ? 'btn-danger' : 'btn-secondary'} btn-sm`} onClick={startListening} style={{ justifyContent: 'center' }}>
                  <Mic size={14} /> {listening ? 'Listening…' : 'Voice'}
                </button>
              </div>
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>Ctrl+Enter to submit • {5 - turn} exchanges remaining before judgment</div>
          </div>
        )}
      </div>

      {/* Verdict Feedback */}
      {phase === 'verdict' && verdict && (
        <div className="card animate-scaleIn" style={{ marginTop: '1.5rem', borderColor: `${outcomeColor[verdict.outcome] || '#6b7280'}40` }}>
          <h3 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Gavel size={20} color={outcomeColor[verdict.outcome] || '#6b7280'} /> Judgment & Performance Review
          </h3>
          <div className="grid-3 mb-6">
            <div style={{ textAlign: 'center', padding: '1.5rem', background: `${outcomeColor[verdict.outcome] || '#6b7280'}10`, borderRadius: '1rem', border: `2px solid ${outcomeColor[verdict.outcome] || '#6b7280'}30` }}>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: outcomeColor[verdict.outcome] }}>{verdict.outcome}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Court Order</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: '1rem' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, color: verdict.score >= 70 ? '#10b981' : verdict.score >= 50 ? '#f59e0b' : '#ef4444' }}>{verdict.score}/100</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Advocacy Score</div>
            </div>
            <div style={{ textAlign: 'center', padding: '1.5rem', background: 'var(--bg-secondary)', borderRadius: '1rem' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#7c3aed' }}>{messages.filter(m => m.role === 'user').length}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Arguments Made</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
            {verdict.feedback.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', padding: '0.75rem', background: f.startsWith('✅') ? 'rgba(16,185,129,0.06)' : f.startsWith('❌') ? 'rgba(239,68,68,0.06)' : 'rgba(59,130,246,0.06)', borderRadius: '0.625rem', fontSize: '0.875rem' }}>
                <span style={{ flexShrink: 0 }}>{f.slice(0, 2)}</span>
                <span>{f.slice(2)}</span>
              </div>
            ))}
          </div>
          <button id="sim-retry-btn" className="btn btn-primary mt-4" onClick={reset} style={{ justifyContent: 'center' }}><RotateCcw size={16} /> Argue Another Case</button>
        </div>
      )}
    </div>
  );
}
