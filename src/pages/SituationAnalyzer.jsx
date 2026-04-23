import { useState, useRef } from 'react';
import { Mic, MicOff, Search, ShieldCheck, AlertTriangle, CheckCircle, ChevronDown, ExternalLink, BookOpen, Phone } from 'lucide-react';
import { analyzeSituation } from '../utils/aiEngine';
import { useLang } from '../context/LanguageContext';

const eli5Examples = {
  'arrested': 'Police ne pakad liya? 👮\nGhabrao mat! Aapko 3 important cheezein yaad rakhni hai:\n1️⃣ Poochho kyun pakda — yeh aapka haq hai!\n2️⃣ Lawyer ko bulao — force nahi kar sakte\n3️⃣ 24 ghante mein judge ke paas jaana padega — guarantee hai yeh!',
  'domestic': 'Ghar mein koi maar raha hai? 😢\nYeh bilkul galat hai aur KANOON ke khilaf hai!\nTurant 1091 dial karo — yeh FREE helpline hai sirf tumhare liye.\nPolice se darr mat — UN KA KAAM hai tumhari madad karna!',
  'fraud': 'Kisne paise le liye dhoka dekar? 😠\nSabse pehle bank ko call karo — abhi turant!\nPhir cybercrime.gov.in pe complaint daalo.\nBhaago mat — kanoon tumhare saath hai!',
};

const quickSituations = [
  '🚨 Police arrested me without reason', '👊 Being beaten at home by husband',
  '💸 Lost money in UPI fraud', '🏠 Landlord throwing me out illegally',
  '🚗 Met with a road accident', '💼 Employer not paying salary',
  '🌐 Someone leaked my personal data', '📱 Getting cyberbullied online',
];

export default function SituationAnalyzer() {
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [eli5, setEli5] = useState(false);
  const [listening, setListening] = useState(false);
  const [expanded, setExpanded] = useState({});
  const { t, lang } = useLang();
  const recogRef = useRef(null);

  const analyze = async (input) => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const res = await analyzeSituation(input, lang);
      setResult(res);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Please use Chrome for voice recognition.');
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const reco = new SR();
    reco.lang = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-IN';
    reco.continuous = false;
    reco.onresult = (e) => { setText(e.results[0][0].transcript); setListening(false); };
    reco.onerror = reco.onend = () => setListening(false);
    reco.start();
    setListening(true);
    recogRef.current = reco;
  };

  const stopVoice = () => { recogRef.current?.stop(); setListening(false); };

  const severityConfig = {
    critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', label: '🚨 CRITICAL — Immediate Action Required' },
    high: { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', label: '⚠️ HIGH Priority — Act Now' },
    medium: { color: '#3b82f6', bg: 'rgba(59,130,246,0.08)', label: 'ℹ️ Important — Take Action Soon' },
    low: { color: '#10b981', bg: 'rgba(16,185,129,0.08)', label: '✅ Manageable — Follow the Steps' },
  };

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><ShieldCheck size={28} /></div>
        <h1 className="page-title">{t('situationAnalyzer')}</h1>
        <p className="page-subtitle">Describe any situation in plain language. Our AI instantly identifies your legal rights, applicable laws, and exact steps to take.</p>
      </div>

      {/* Input Area */}
      <div className="card mb-6">
        <div className="form-group mb-4">
          <label className="form-label" htmlFor="situation-input">Describe your situation (in English, Hindi or Marathi):</label>
          <textarea
            id="situation-input"
            className="form-textarea"
            style={{ minHeight: 120, fontSize: '1rem' }}
            placeholder='Example: "My landlord is trying to evict me illegally and threatening me" or "मुझे पुलिस ने बिना कारण गिरफ्तार कर लिया"'
            value={text}
            onChange={e => setText(e.target.value)}
          />
        </div>

        {/* Voice Button */}
        <button
          id="voice-input-btn"
          className={`voice-btn mb-4 ${listening ? 'listening' : ''}`}
          onClick={listening ? stopVoice : startVoice}
        >
          {listening ? <><MicOff size={20} /> {t('stopListening')}</> : <><Mic size={20} /> {t('speakNow')} — Voice Input</>}
        </button>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button id="analyze-btn" className="btn btn-primary btn-lg"
            onClick={() => analyze(text)} disabled={loading || !text.trim()}>
            {loading ? <><div className="spinner" /> Analyzing...</> : <><Search size={18} /> {t('analyze')} My Situation</>}
          </button>
          {result && (
            <button id="eli5-toggle-btn" className={`btn ${eli5 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setEli5(!eli5)}>
              {eli5 ? '🎓 Show Full Analysis' : '👶 Explain Like I\'m 10'}
            </button>
          )}
        </div>

        {/* Quick Situations */}
        <div style={{ marginTop: '1.5rem' }}>
          <p className="text-sm text-muted mb-2">Quick select common situations:</p>
          <div className="tags">
            {quickSituations.map((s, i) => (
              <button key={i} id={`quick-situation-${i}`} className="tag"
                onClick={() => { setText(s); analyze(s); }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card text-center" style={{ padding: 'var(--space-12)' }}>
          <div className="spinner spinner-lg" style={{ margin: '0 auto 1.5rem' }} />
          <h3>Analyzing Your Situation...</h3>
          <p>Our AI is scanning Indian law database — IPC, BNS, BNSS, Constitution, Special Acts...</p>
          <div className="progress-bar" style={{ maxWidth: 300, margin: '1.5rem auto 0' }}>
            <div className="progress-fill" style={{ width: '100%', animation: 'none', transition: 'width 1.5s ease' }} />
          </div>
        </div>
      )}

      {/* ELI5 Mode */}
      {result && eli5 && (
        <div className="ai-result animate-slideUp mb-6" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))', borderColor: 'rgba(245,158,11,0.3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>👶</span>
            <div>
              <h3 style={{ color: '#b45309' }}>Explain Like I'm 10 Mode</h3>
              <p className="text-sm text-muted">Simple language, no jargon</p>
            </div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: '0.75rem', padding: '1.25rem', fontSize: '1.05rem', lineHeight: 1.9, whiteSpace: 'pre-line', color: 'var(--text-primary)' }}>
            {result.eli5}
          </div>
        </div>
      )}

      {/* Full Analysis Result */}
      {result && !eli5 && (
        <div className="animate-slideUp">
          {/* Severity Banner */}
          <div style={{
            background: severityConfig[result.severity]?.bg || severityConfig.medium.bg,
            border: `1px solid ${severityConfig[result.severity]?.color || severityConfig.medium.color}`,
            borderRadius: 'var(--radius-xl)', padding: 'var(--space-4)', marginBottom: 'var(--space-4)',
            display: 'flex', alignItems: 'center', gap: '1rem'
          }}>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, color: severityConfig[result.severity]?.color, fontSize: '1.05rem' }}>
                {severityConfig[result.severity]?.label}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI Confidence</div>
              <div style={{ fontWeight: 800, fontSize: '1.25rem', color: severityConfig[result.severity]?.color }}>
                {result.confidence}%
              </div>
            </div>
          </div>

          {/* Emergency Action */}
          {result.emergencyAction && (
            <div className="alert alert-danger mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Phone size={20} color="var(--color-danger)" style={{ flexShrink: 0 }} />
              <div>
                <strong>Emergency Action:</strong> {result.emergencyAction}
              </div>
            </div>
          )}

          {/* Rights */}
          <div className="card mb-4">
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={20} color="var(--teal-600)" /> Your Legal Rights in This Situation
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {result.rights.map((r, i) => (
                <div key={i} id={`right-${i}`} style={{ background: 'var(--bg-overlay)', borderRadius: '0.75rem', overflow: 'hidden' }}>
                  <button
                    style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)' }}
                    onClick={() => setExpanded(e => ({ ...e, [i]: !e[i] }))}>
                    <CheckCircle size={18} color="var(--teal-600)" style={{ flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{r.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--teal-600)', fontWeight: 600 }}>{r.article}</div>
                    </div>
                    <ChevronDown size={16} style={{ transform: expanded[i] ? 'rotate(180deg)' : 'none', transition: '0.2s', color: 'var(--text-muted)' }} />
                  </button>
                  {expanded[i] && (
                    <div style={{ padding: '0 1rem 1rem', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                      {r.desc}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step by Step Actions */}
          {result.steps && (
            <div className="card mb-4">
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle size={20} color="var(--teal-600)" /> Step-by-Step Action Plan
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {result.steps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--teal-600), var(--teal-400))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', flexShrink: 0, marginTop: '0.125rem' }}>{i + 1}</div>
                    <p style={{ flex: 1, margin: 0, fontSize: '0.9rem', lineHeight: 1.6 }}>{step}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Applicable Sections */}
          {result.sections?.length > 0 && (
            <div className="card mb-4">
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BookOpen size={20} color="var(--teal-600)" /> Applicable Laws & Sections
              </h3>
              <div className="tags">
                {result.sections.map(s => (
                  <span key={s} className="tag active">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div className="alert alert-info">
            <p style={{ fontSize: '0.8rem', margin: 0 }}>
              ⚠️ <strong>Disclaimer:</strong> This analysis is for informational purposes based on Indian law. Always consult a qualified advocate for specific legal advice. For emergencies, contact emergency services or NALSA (15100) immediately.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
