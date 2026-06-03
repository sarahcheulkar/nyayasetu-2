import { useState } from 'react';
import { Brain, Radar, CheckCircle, ChevronRight, RotateCcw, Zap, Star, Shield } from 'lucide-react';
import { Radar as RadarChart } from 'react-chartjs-2';
import { Chart, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
Chart.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const questions = [
  {
    id: 1, category: 'rights', dimension: 'Fundamental Rights IQ',
    question: 'The police arrive at your home without a search warrant at 11 PM. What is your primary right?',
    options: [
      { text: 'I must let them in — they are police officers', score: 0 },
      { text: 'I can refuse entry and demand a search warrant (Article 19/21)', score: 10 },
      { text: 'I can let them in but record the search', score: 6 },
      { text: 'I should call my lawyer before saying anything', score: 8 },
    ],
    explainRight: '🛡️ Under Article 19 & 21, your home is protected. Police cannot enter without a search warrant signed by a Magistrate, except in specific emergencies under BNSS.',
  },
  {
    id: 2, category: 'arrest', dimension: 'Arrest Rights Awareness',
    question: 'You are arrested. The police say you have no right to call your family. This is:',
    options: [
      { text: 'True — during interrogation, no calls are allowed', score: 0 },
      { text: 'False — Section 50A BNSS gives right to inform family immediately', score: 10 },
      { text: 'Partly true — only one call after 24 hours', score: 3 },
      { text: 'Depends on the type of crime', score: 4 },
    ],
    explainRight: '📞 Under BNSS Section 50A + D.K. Basu guidelines, you MUST be allowed to inform a family member or friend of your arrest IMMEDIATELY.',
  },
  {
    id: 3, category: 'fir', dimension: 'FIR & police Literacy',
    question: 'You file a complaint at the police station and they refuse to register an FIR. Your next step is:',
    options: [
      { text: 'Accept their decision and go home', score: 0 },
      { text: 'Send the complaint by post to the SP (Superintendent of Police) under Section 173 BNSS', score: 10 },
      { text: 'Hire a lawyer and fight in court', score: 7 },
      { text: 'File a complaint with the National Human Rights Commission', score: 5 },
    ],
    explainRight: '📝 Under BNSS Section 173, you can send your complaint by post to the SP/DSP, who must then direct registration or investigation. Also, Section 174(3) allows filing a private complaint directly to a Magistrate.',
  },
  {
    id: 4, category: 'consumer', dimension: 'Consumer Rights Literacy',
    question: 'You bought a phone worth ₹40,000 online. The seller refuses to refund for a manufacturing defect. Where do you file?',
    options: [
      { text: 'District Consumer Disputes Redressal Commission (up to ₹1 crore)', score: 10 },
      { text: 'Sessions Court', score: 0 },
      { text: 'Post a negative review online', score: 0 },
      { text: 'National Consumer Commission (above ₹10 crore)', score: 4 },
    ],
    explainRight: '🛍️ Consumer Protection Act 2019: District Commission handles complaints up to ₹1 crore. No lawyer needed. Filing fee is minimal. Resolution within 90 days.',
  },
  {
    id: 5, category: 'women', dimension: "Women's Rights Awareness",
    question: 'A woman is harassed at her workplace by her manager. The company has no internal complaints committee. She should:',
    options: [
      { text: 'File a complaint with the Local Complaints Committee under POSH Act', score: 10 },
      { text: 'Just resign to avoid further harassment', score: 0 },
      { text: 'File an FIR under Section 354 BNS directly', score: 8 },
      { text: 'Post publicly on social media', score: 2 },
    ],
    explainRight: '👩 POSH Act 2013: Every employer must have an Internal Complaints Committee. If not, District Officer appoints Local Complaints Committee. Both valid for complaints.',
  },
  {
    id: 6, category: 'property', dimension: 'Property Law Knowledge',
    question: 'Your landlord verbally tells you to vacate in 7 days. You have no written agreement. What is your immediate right?',
    options: [
      { text: 'You must leave within 7 days since there is no written agreement', score: 0 },
      { text: 'The landlord cannot evict without 30 days notice + court order even without agreement', score: 10 },
      { text: 'You can stay but must pay double rent', score: 2 },
      { text: 'File an FIR against the landlord', score: 4 },
    ],
    explainRight: '🏠 Under State Rent Control Acts, no tenant can be evicted without due notice (minimum 30 days) and a court order, regardless of verbal agreements.',
  },
  {
    id: 7, category: 'cyber', dimension: 'Cyber Law Awareness',
    question: 'Someone used your photos to create fake social media profiles. Your immediate legal options are:',
    options: [
      { text: 'Only report to the social media platform', score: 3 },
      { text: 'File a complaint at cybercrime.gov.in + FIR under IT Act S.66C + BNS 318', score: 10 },
      { text: "It's not a crime — no legal recourse", score: 0 },
      { text: 'Sue in civil court for damages only', score: 5 },
    ],
    explainRight: '💻 IT Act S.66C (identity theft) + BNS 318 (cheating by personation) apply. File at cybercrime.gov.in OR nearest cyber police station. Free legal aid available.',
  },
  {
    id: 8, category: 'labour', dimension: 'Labour Rights IQ',
    question: 'Your employer deducted ₹5,000 from salary without reason and you have no written salary slip. Your right is:',
    options: [
      { text: 'Accept it — employer controls salary', score: 0 },
      { text: 'File complaint with Labour Commissioner + demand written payslip under Payment of Wages Act', score: 10 },
      { text: 'Post about it on LinkedIn', score: 1 },
      { text: 'Take employer to civil court directly', score: 5 },
    ],
    explainRight: '💼 Payment of Wages Act 1936 prohibits unauthorized salary deductions. Labour Commissioner can order recovery + compensation. All employees must receive payslips by law.',
  },
  {
    id: 9, category: 'bail', dimension: 'Criminal Procedure Literacy',
    question: 'After arrest for a bailable offence, the police say bail will only be given after 24 hours. This is:',
    options: [
      { text: 'Correct — 24 hours is the minimum wait period', score: 0 },
      { text: 'Wrong — for bailable offences, bail must be given immediately even by police (BNSS S.478)', score: 10 },
      { text: 'Correct if the crime is serious', score: 2 },
      { text: 'Only a court can grant bail, not police', score: 3 },
    ],
    explainRight: '⚖️ BNSS Section 478: In bailable offences, the police officer MUST release the arrested person on bail. Only non-bailable offences require a court. Jail beyond necessity is illegal.',
  },
  {
    id: 10, category: 'rti', dimension: 'RTI & Civic Knowledge',
    question: 'You want to know details of a government project in your area. The fastest right to use is:',
    options: [
      { text: 'RTI application under RTI Act 2005 — response in 30 days', score: 10 },
      { text: 'File a PIL in High Court', score: 5 },
      { text: 'Write to your MP/MLA', score: 4 },
      { text: 'You have no right to government information', score: 0 },
    ],
    explainRight: '📋 RTI Act 2005: Fee just ₹10. Government MUST respond within 30 days (48 hours if life/liberty). Online at rtionline.gov.in. One of the most powerful citizen tools.',
  },
];

const dimensions = ['Fundamental Rights IQ', 'Arrest Rights Awareness', 'FIR & Police Literacy', 'Consumer Rights Literacy', "Women's Rights Awareness", 'Property Law Knowledge', 'Cyber Law Awareness', 'Labour Rights IQ', 'Criminal Procedure Literacy', 'RTI & Civic Knowledge'];

const profileTypes = [
  { minScore: 85, label: 'Legal Guardian 🏆', desc: 'Exceptional legal awareness. You understand your rights comprehensively and can protect yourself and others in most legal situations.', color: '#10b981' },
  { minScore: 70, label: 'Rights Aware Citizen ⭐', desc: 'Strong legal knowledge. You know your key rights but have a few blind spots, especially in specialized areas.', color: '#0d9488' },
  { minScore: 55, label: 'Developing Awareness 📚', desc: 'Average legal awareness. You know some rights but significant gaps exist that could be exploited. Recommended: complete the learning modules.', color: '#f59e0b' },
  { minScore: 0, label: 'Legal Awareness Needed 🚨', desc: 'Critical gaps in rights knowledge. This platform can help you — start with the Situation Analyzer and ELI5 Mode immediately.', color: '#ef4444' },
];

export default function LegalDNA() {
  const [phase, setPhase] = useState('intro'); // intro | quiz | result
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showExplain, setShowExplain] = useState(false);

  const handleAnswer = (option) => {
    setSelected(option);
    setShowExplain(true);
  };

  const nextQuestion = () => {
    setAnswers([...answers, selected]);
    setSelected(null);
    setShowExplain(false);
    if (currentQ + 1 >= questions.length) setPhase('result');
    else setCurrentQ(q => q + 1);
  };

  const totalScore = answers.reduce((a, opt) => a + (opt?.score || 0), 0);
  const maxScore = questions.length * 10;
  const percent = Math.round((totalScore / maxScore) * 100);
  const profile = profileTypes.find(p => percent >= p.minScore) || profileTypes[profileTypes.length - 1];
  const dimScores = dimensions.map((dim, i) => {
    const q = questions.find(q => q.dimension === dim);
    if (!q) return 5;
    const ans = answers[questions.indexOf(q)];
    return ans ? Math.round((ans.score / 10) * 10) : 5;
  });

  const radarData = {
    labels: dimensions.map(d => d.split(' ').slice(0, 2).join(' ')),
    datasets: [{
      label: 'Your Score',
      data: dimScores,
      backgroundColor: 'rgba(13,148,136,0.2)',
      borderColor: '#0d9488',
      pointBackgroundColor: '#0d9488',
      borderWidth: 2,
    }]
  };

  if (phase === 'intro') return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Brain size={28} /></div>
        <h1 className="page-title">🧬 Legal DNA Profiler</h1>
        <p className="page-subtitle">Discover your personalized Legal Awareness Blueprint. 10 real-world questions across 10 legal categories. Get a detailed radar profile, vulnerability report, and customized learning plan.</p>
      </div>
      <div className="alert alert-info mb-6">
        <p style={{ margin: 0, fontSize: '0.85rem' }}>📊 <strong>Notice:</strong> This tool uses historical litigation patterns and generalized scenarios to suggest tendencies, not definitive behaviors. It is designed for educational purposes and self-assessment, not formal legal profiling.</p>
      </div>
      <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', marginBottom: '2rem' }}>
        {dimensions.slice(0, 5).map((d, i) => (
          <div key={i} className="card" style={{ padding: '1rem', textAlign: 'center', fontSize: '0.85rem', fontWeight: 600 }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{'🔵🟢🟡🔴🟣🟠⚪🟤🔺🏛️'.split('').filter((_,j) => j % 2 === 0)[i]}</div>
            {d}
          </div>
        ))}
      </div>
      <div className="card mb-6" style={{ textAlign: 'center', padding: '2.5rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🧬</div>
        <h3 style={{ marginBottom: '0.75rem' }}>Your Legal Awareness DNA</h3>
        <p style={{ maxWidth: 500, margin: '0 auto 1.5rem', lineHeight: 1.8 }}>10 real scenarios from everyday Indian legal life. Answer honestly — find out where you are vulnerable and where you are strong. Takes 5 minutes.</p>
        <button id="dna-start-btn" className="btn btn-primary btn-lg" onClick={() => setPhase('quiz')} style={{ justifyContent: 'center' }}>
          <Brain size={18} /> Begin Legal DNA Profiling
        </button>
      </div>
    </div>
  );

  if (phase === 'quiz') {
    const q = questions[currentQ];
    return (
      <div className="page-container animate-fadeIn" style={{ maxWidth: 720 }}>
        {/* Progress */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Question {currentQ + 1} of {questions.length}</span>
            <span className="badge badge-primary">{q.dimension}</span>
          </div>
          <div className="progress-bar" style={{ height: 10 }}>
            <div className="progress-fill" style={{ width: `${((currentQ + 1) / questions.length) * 100}%`, height: 10 }} />
          </div>
        </div>

        <div className="card">
          <div className="badge badge-primary mb-4" style={{ fontSize: '0.75rem' }}>📍 {q.dimension}</div>
          <h3 style={{ marginBottom: '1.5rem', lineHeight: 1.5 }}>{q.question}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {q.options.map((opt, i) => {
              let borderColor = 'var(--border-light)';
              let bg = 'var(--bg-card)';
              if (showExplain) {
                if (opt.score === 10) { borderColor = '#10b981'; bg = 'rgba(16,185,129,0.08)'; }
                else if (selected === opt) { borderColor = '#ef4444'; bg = 'rgba(239,68,68,0.08)'; }
              } else if (selected === opt) {
                borderColor = '#0d9488'; bg = 'rgba(13,148,136,0.08)';
              }
              return (
                <button key={i} id={`dna-opt-${i}`}
                  onClick={() => !showExplain && handleAnswer(opt)}
                  style={{ padding: '1rem 1.25rem', borderRadius: '0.75rem', border: `2px solid ${borderColor}`, background: bg, cursor: showExplain ? 'default' : 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', lineHeight: 1.6, transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--bg-secondary)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                    {showExplain && opt.score === 10 ? '✅' : showExplain && selected === opt ? '❌' : String.fromCharCode(65 + i)}
                  </div>
                  {opt.text}
                </button>
              );
            })}
          </div>

          {showExplain && (
            <div className="animate-slideDown" style={{ marginTop: '1.25rem', padding: '1rem', background: 'rgba(13,148,136,0.06)', borderRadius: '0.75rem', border: '1px solid rgba(13,148,136,0.2)', fontSize: '0.875rem', lineHeight: 1.8 }}>
              {q.explainRight}
              <div style={{ fontWeight: 700, color: selected?.score === 10 ? '#10b981' : '#f59e0b', marginTop: '0.5rem' }}>
                {selected?.score === 10 ? '🏆 Perfect! Full 10 points.' : `You scored ${selected?.score}/10 on this question.`}
              </div>
              <button id="dna-next-btn" className="btn btn-primary btn-sm mt-4" onClick={nextQuestion}>
                {currentQ + 1 < questions.length ? <>Next Question <ChevronRight size={14} /></> : <>See My Legal DNA 🧬</>}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fadeIn">
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ fontSize: '4rem', marginBottom: '0.75rem' }}>🧬</div>
        <h2 style={{ marginBottom: '0.5rem' }}>Your Legal DNA Profile</h2>
        <p style={{ color: 'var(--text-muted)' }}>Based on {questions.length} real-world Indian legal scenarios</p>
      </div>

      {/* Profile Header */}
      <div className="card mb-6" style={{ background: `${profile.color}08`, borderColor: `${profile.color}30`, textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '3rem', fontWeight: 900, color: profile.color, marginBottom: '0.5rem' }}>{percent}%</div>
        <h3 style={{ color: profile.color, marginBottom: '0.5rem' }}>{profile.label}</h3>
        <p style={{ maxWidth: 500, margin: '0 auto', lineHeight: 1.8 }}>{profile.desc}</p>
        <div className="progress-bar" style={{ maxWidth: 300, margin: '1rem auto 0', height: 12 }}>
          <div className="progress-fill" style={{ width: `${percent}%`, background: profile.color, height: 12 }} />
        </div>
      </div>

      <div className="grid-2 mb-6">
        {/* Radar Chart */}
        <div className="card">
          <h4 className="mb-4" style={{ textAlign: 'center' }}>Legal Awareness Radar</h4>
          <RadarChart data={radarData} options={{ scales: { r: { min: 0, max: 10, ticks: { stepSize: 2 } } }, plugins: { legend: { display: false } } }} />
        </div>

        {/* Dim-by-dim scores */}
        <div className="card">
          <h4 className="mb-4">Score by Dimension</h4>
          {dimensions.map((dim, i) => {
            const s = dimScores[i];
            const color = s >= 8 ? '#10b981' : s >= 5 ? '#f59e0b' : '#ef4444';
            return (
              <div key={dim} style={{ marginBottom: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.25rem' }}>
                  <span style={{ fontWeight: 600 }}>{dim}</span>
                  <span style={{ color, fontWeight: 700 }}>{s}/10</span>
                </div>
                <div className="progress-bar" style={{ height: 8 }}>
                  <div className="progress-fill" style={{ width: `${s * 10}%`, background: color, height: 8 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weak areas */}
      <div className="card mb-6">
        <h4 className="mb-4">🎯 Personalized Learning Plan</h4>
        <div className="grid-3">
          {dimensions.filter((_, i) => dimScores[i] < 6).map((dim, i) => (
            <div key={dim} style={{ padding: '1rem', background: 'rgba(239,68,68,0.06)', borderRadius: '0.875rem', border: '1px solid rgba(239,68,68,0.2)' }}>
              <div style={{ fontWeight: 700, color: '#ef4444', fontSize: '0.85rem', marginBottom: '0.375rem' }}>❗ Weakness: {dim}</div>
              <div style={{ fontSize: '0.78rem', lineHeight: 1.6 }}>Focus on this area. Use ELI5 Mode and Scenario Simulator for this topic.</div>
            </div>
          ))}
          {dimensions.filter((_, i) => dimScores[i] >= 8).map((dim, i) => (
            <div key={dim} style={{ padding: '1rem', background: 'rgba(16,185,129,0.06)', borderRadius: '0.875rem', border: '1px solid rgba(16,185,129,0.2)' }}>
              <div style={{ fontWeight: 700, color: '#10b981', fontSize: '0.85rem', marginBottom: '0.375rem' }}>✅ Strength: {dim}</div>
              <div style={{ fontSize: '0.78rem', lineHeight: 1.6 }}>Excellent! Consider helping others or exploring advanced scenarios.</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <button id="dna-retry-btn" className="btn btn-primary" onClick={() => { setPhase('quiz'); setCurrentQ(0); setAnswers([]); setSelected(null); setShowExplain(false); }}>
          <RotateCcw size={16} /> Retake Assessment
        </button>
        <button className="btn btn-secondary" onClick={() => { setPhase('intro'); setCurrentQ(0); setAnswers([]); }}>← Back to Start</button>
      </div>
    </div>
  );
}
