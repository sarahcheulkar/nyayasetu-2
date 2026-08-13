import { useState, useRef } from 'react';
import { Mic, MicOff, Search, ShieldCheck, AlertTriangle, CheckCircle, ChevronDown, BookOpen, Phone, Volume2 } from 'lucide-react';
import { analyzeSituation } from '../utils/aiEngine';
import { useLang } from '../context/LanguageContext';

// Quick-select situations shown in all 3 languages
const quickSituationsI18n = {
  en: [
    '🚨 Police arrested me without reason',
    '👊 Being beaten at home by husband',
    '💸 Lost money in UPI/online fraud',
    '🏠 Landlord throwing me out illegally',
    '🚗 Met with a road accident',
    '💼 Employer not paying my salary',
    '🌐 Someone leaked my personal data',
    '📱 Getting cyberbullied online',
    '🛒 Bought defective product, refund denied',
    '⚕️ Doctor made a serious medical error',
  ],
  hi: [
    '🚨 पुलिस ने बिना कारण गिरफ्तार किया',
    '👊 पति घर में मार रहा है',
    '💸 यूपीआई / ऑनलाइन ठगी हो गई',
    '🏠 मकान मालिक गैरकानूनी तरीके से निकाल रहा है',
    '🚗 सड़क दुर्घटना हुई',
    '💼 नियोक्ता वेतन नहीं दे रहा',
    '🌐 किसी ने मेरी जानकारी लीक की',
    '📱 साइबर बुलिंग हो रही है',
    '🛒 खराब सामान मिला, वापसी नहीं मिली',
    '⚕️ डॉक्टर की गलती से नुकसान हुआ',
  ],
  mr: [
    '🚨 पोलिसांनी कारणाशिवाय अटक केली',
    '👊 नवरा घरात मारतो',
    '💸 यूपीआय / ऑनलाइन फसवणूक झाली',
    '🏠 मालक बेकायदेशीरपणे बाहेर काढतो',
    '🚗 रस्ता अपघात झाला',
    '💼 मालक पगार देत नाही',
    '🌐 कोणी माझी माहिती लीक केली',
    '📱 सायबर बुलिंग होत आहे',
    '🛒 सदोष माल मिळाला, परतावा नाही',
    '⚕️ डॉक्टरांच्या चुकीने नुकसान झाले',
  ],
};

const VOICE_LANGS = [
  { code: 'en-IN', label: 'English', flag: '🇬🇧' },
  { code: 'hi-IN', label: 'हिंदी',   flag: '🇮🇳' },
  { code: 'mr-IN', label: 'मराठी',   flag: '🟠' },
];

export default function SituationAnalyzer() {
  const [text, setText]           = useState('');
  const [result, setResult]       = useState(null);
  const [loading, setLoading]     = useState(false);
  const [eli5, setEli5]           = useState(false);
  const [listening, setListening] = useState(false);
  const [expanded, setExpanded]   = useState({});
  const [voiceLang, setVoiceLang] = useState('hi-IN'); // Default: Hindi
  const { t, lang }               = useLang();
  const recogRef                  = useRef(null);

  const analyze = async (input) => {
    if (!input.trim()) return;
    setLoading(true);
    setResult(null);
    setEli5(false);
    try {
      const res = await analyzeSituation(input, lang);
      setResult(res);
    } catch (err) {
      console.error('Analysis failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const startVoice = async () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice input requires a supported browser (Chrome, Edge, or Safari).');
      return;
    }

    try {
      // Force microphone permission prompt (Web Speech API often fails silently without this)
      await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      alert('Microphone permission denied. Please allow microphone access to use voice typing.');
      return;
    }

    const SR   = window.SpeechRecognition || window.webkitSpeechRecognition;
    const reco = new SR();
    reco.lang        = voiceLang;
    reco.continuous  = false;
    reco.interimResults = false;
    reco.maxAlternatives = 1;
    
    reco.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setText(prev => prev ? `${prev} ${transcript}` : transcript);
      setListening(false);
    };
    
    reco.onerror = (e) => {
      console.error('Speech recognition error:', e.error);
      setListening(false);
    };
    
    reco.onend = () => setListening(false);
    
    try {
        reco.start();
        setListening(true);
        recogRef.current = reco;
    } catch (err) {
        console.error('Failed to start speech recognition:', err);
    }
  };

  const stopVoice = () => { recogRef.current?.stop(); setListening(false); };

  const severityConfig = {
    critical: { color: '#dc2626', bg: 'rgba(220,38,38,0.08)',   border: 'rgba(220,38,38,0.3)',   label: '🚨 CRITICAL — Immediate Action Required' },
    high:     { color: '#d97706', bg: 'rgba(217,119,6,0.08)',   border: 'rgba(217,119,6,0.3)',   label: '⚠️ HIGH Priority — Act Now' },
    medium:   { color: '#2563eb', bg: 'rgba(37,99,235,0.08)',   border: 'rgba(37,99,235,0.3)',   label: 'ℹ️ Important — Take Action Soon' },
    low:      { color: '#16a34a', bg: 'rgba(22,163,74,0.08)',   border: 'rgba(22,163,74,0.3)',   label: '✅ Manageable — Follow the Steps' },
  };

  const quickSituations = quickSituationsI18n[lang] || quickSituationsI18n.en;

  return (
    <div className="page-container animate-fadeIn">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="page-header">
        <div className="page-header-icon"><ShieldCheck size={28} /></div>
        <h1 className="page-title">{t('situationAnalyzerTitle')}</h1>
        <p className="page-subtitle">{t('situationAnalyzerSubtitle')}</p>
      </div>

      {/* ── Input Card ────────────────────────────────────────────────────── */}
      <div className="card mb-6">
        <div className="form-group mb-4">
          <label className="form-label" htmlFor="situation-input">
            {t('describeInAnyLanguage')}
          </label>
          <textarea
            id="situation-input"
            className="form-textarea"
            style={{ minHeight: 130, fontSize: '1rem' }}
            placeholder={
              lang === 'hi'
                ? 'उदाहरण: "पुलिस ने मुझे बिना कारण गिरफ्तार कर लिया" या "मेरे मकान मालिक ने मुझे अवैध रूप से निकाला"'
                : lang === 'mr'
                ? 'उदाहरण: "पोलिसांनी मला कारणाशिवाय अटक केली" किंवा "माझ्या मालकाने बेकायदेशीरपणे बाहेर काढले"'
                : 'Example: "My landlord is trying to evict me illegally" or "मुझे पुलिस ने बिना कारण गिरफ्तार किया"'
            }
            value={text}
            onChange={e => setText(e.target.value)}
          />
        </div>

        {/* ── Voice Dictation Panel ─────────────────────────────────────── */}
        <div style={{
          background: 'var(--bg-overlay)',
          borderRadius: 'var(--radius-lg)',
          padding: '1rem',
          marginBottom: '1rem',
          border: '1px solid var(--border-color)',
        }}>
          <p className="text-sm text-muted mb-3" style={{ fontWeight: 600 }}>
            🎙️ {t('voiceInputHint')}
          </p>

          {/* Language selector for voice */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className="text-sm" style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
              {t('voiceLanguageLabel')}
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {VOICE_LANGS.map(vl => (
                <button
                  key={vl.code}
                  id={`voice-lang-${vl.code}`}
                  onClick={() => setVoiceLang(vl.code)}
                  style={{
                    padding: '0.35rem 0.85rem',
                    borderRadius: 'var(--radius-full)',
                    border: `2px solid ${voiceLang === vl.code ? 'var(--saffron-500)' : 'var(--border-color)'}`,
                    background: voiceLang === vl.code ? 'rgba(249,115,22,0.12)' : 'transparent',
                    color: voiceLang === vl.code ? 'var(--saffron-500)' : 'var(--text-secondary)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  {vl.flag} {vl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mic button */}
          <button
            id="voice-input-btn"
            className={`voice-btn ${listening ? 'listening' : ''}`}
            onClick={listening ? stopVoice : startVoice}
            style={{ width: 'auto' }}
          >
            {listening
              ? <><MicOff size={20} /> <span style={{ animation: 'pulse 1s infinite' }}>{t('listening')}</span></>
              : <><Mic size={20} /> {t('speakNow')}</>
            }
          </button>
          {listening && (
            <p className="text-sm text-muted mt-2" style={{ color: 'var(--saffron-500)', fontWeight: 600 }}>
              🔴 {VOICE_LANGS.find(vl => vl.code === voiceLang)?.label} — {t('listening')}
            </p>
          )}
        </div>

        {/* ── Action Buttons ────────────────────────────────────────────── */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <button
            id="analyze-btn"
            className="btn btn-primary btn-lg"
            onClick={() => analyze(text)}
            disabled={loading || !text.trim()}
          >
            {loading
              ? <><div className="spinner" /> {t('analyzing')}</>
              : <><Search size={18} /> {t('analyzeMySituation')}</>
            }
          </button>
          {result && (
            <button
              id="eli5-toggle-btn"
              className={`btn ${eli5 ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setEli5(!eli5)}
            >
              {eli5 ? `🎓 ${t('showFullAnalysis')}` : `👶 ${t('explainLikeIm10')}`}
            </button>
          )}
          {text && (
            <button
              id="clear-btn"
              className="btn btn-secondary"
              onClick={() => { setText(''); setResult(null); setEli5(false); }}
            >
              {t('clear')}
            </button>
          )}
        </div>

        {/* ── Quick Situations ──────────────────────────────────────────── */}
        <div>
          <p className="text-sm text-muted mb-2">
            {t('quickSituations')}
          </p>
          <div className="tags">
            {quickSituations.map((s, i) => (
              <button
                key={i}
                id={`quick-situation-${i}`}
                className="tag"
                onClick={() => { setText(s); analyze(s); }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Loading State ─────────────────────────────────────────────────── */}
      {loading && (
        <div className="card text-center" style={{ padding: 'var(--space-12)' }}>
          <div className="spinner spinner-lg" style={{ margin: '0 auto 1.5rem' }} />
          <h3>{t('analyzingYourSituation')}</h3>
          <p>{t('aiScanning')}</p>
          <div className="progress-bar" style={{ maxWidth: 300, margin: '1.5rem auto 0' }}>
            <div className="progress-fill" style={{ width: '100%' }} />
          </div>
        </div>
      )}

      {/* ── ELI5 Mode ─────────────────────────────────────────────────────── */}
      {result && eli5 && (
        <div className="ai-result animate-slideUp mb-6" style={{
          background: 'linear-gradient(135deg, rgba(249,115,22,0.1), rgba(249,115,22,0.04))',
          borderColor: 'rgba(249,115,22,0.35)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <span style={{ fontSize: '2rem' }}>👶</span>
            <div>
              <h3 style={{ color: 'var(--saffron-500)' }}>{t('explainLikeIm10')}</h3>
              <p className="text-sm text-muted">Simple language, no jargon</p>
            </div>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.6)',
            borderRadius: '0.75rem',
            padding: '1.25rem',
            fontSize: '1.05rem',
            lineHeight: 1.9,
            whiteSpace: 'pre-line',
            color: 'var(--text-primary)',
          }}>
            {result.eli5}
          </div>
        </div>
      )}

      {/* ── Full Analysis Result ───────────────────────────────────────────── */}
      {result && !eli5 && (
        <div className="animate-slideUp">

          {/* Severity Banner */}
          <div style={{
            background: severityConfig[result.severity]?.bg || severityConfig.medium.bg,
            border: `1px solid ${severityConfig[result.severity]?.border || severityConfig.medium.border}`,
            borderRadius: 'var(--radius-xl)',
            padding: 'var(--space-4)',
            marginBottom: 'var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, color: severityConfig[result.severity]?.color, fontSize: '1.05rem' }}>
                {severityConfig[result.severity]?.label}
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t('aiConfidence')}</div>
              <div style={{ fontWeight: 800, fontSize: '1.25rem', color: severityConfig[result.severity]?.color }}>
                {result.confidence}%
              </div>
              {result.predictedBy && (
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.25rem', opacity: 0.8 }}>
                  Predicted by: {result.predictedBy}
                </div>
              )}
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
              <ShieldCheck size={20} color="var(--india-green)" />
              {t('yourLegalRights')}
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {result.rights.map((r, i) => (
                <div key={i} id={`right-${i}`} style={{
                  background: 'var(--bg-overlay)',
                  borderRadius: '0.75rem',
                  overflow: 'hidden',
                  border: '1px solid var(--border-color)',
                }}>
                  <button
                    style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)' }}
                    onClick={() => setExpanded(e => ({ ...e, [i]: !e[i] }))}
                  >
                    <CheckCircle size={18} color="var(--india-green)" style={{ flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>{r.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--saffron-500)', fontWeight: 600 }}>{r.article}</div>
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
                <CheckCircle size={20} color="var(--india-green)" />
                {t('stepByStepPlan')}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {result.steps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start' }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: i === 0
                        ? 'linear-gradient(135deg, var(--saffron-500), var(--saffron-400))'
                        : i % 3 === 1
                        ? 'linear-gradient(135deg, var(--india-white), var(--india-green))'
                        : 'linear-gradient(135deg, var(--india-green), #15803d)',
                      color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 800, fontSize: '0.75rem', flexShrink: 0, marginTop: '0.125rem',
                    }}>{i + 1}</div>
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
                <BookOpen size={20} color="var(--india-navy)" />
                {t('applicableLaws')}
              </h3>
              <div className="tags">
                {result.sections.map(s => (
                  <span key={s} className="tag active">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* What these laws mean — plain-language section explanations (RAG) */}
          {result.sectionDetails?.length > 0 && (
            <div className="card mb-4">
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--india-navy)' }}>
                📖 What these laws mean
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {result.sectionDetails.map(d => (
                  <div key={d.label} style={{ paddingLeft: '0.75rem', borderLeft: '3px solid var(--india-saffron, #FF9933)' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                      {d.label}{d.mapping ? <span style={{ fontWeight: 400, fontStyle: 'italic', color: 'var(--text-secondary)' }}> ({d.mapping})</span> : null}
                    </div>
                    <p style={{ fontSize: '0.9rem', lineHeight: 1.55, margin: '0.25rem 0 0', color: 'var(--text-secondary)' }}>
                      {d.description}
                    </p>
                    <div style={{ fontSize: '0.85rem', marginTop: '0.25rem', color: 'var(--text-primary)' }}>
                      <strong>Punishment:</strong> {d.punishment}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Reasoning Block */}
          {result.reason && (
            <div className="card mb-4" style={{ background: 'var(--bg-overlay)' }}>
              <h3 style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--india-navy)' }}>
                🧠 Why am I seeing this?
              </h3>
              <p style={{ fontSize: '0.95rem', lineHeight: 1.6, margin: 0, color: 'var(--text-secondary)' }}>
                {result.reason}
              </p>
            </div>
          )}

          {/* FIR Template Block */}
          {result.firTemplate && (
            <div className="card mb-4">
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#16a34a' }}>
                📄 Draft FIR Template
              </h3>
              <div style={{
                background: 'var(--bg-code)',
                padding: '1.25rem',
                borderRadius: '0.5rem',
                fontFamily: 'monospace',
                fontSize: '0.85rem',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-light)'
              }}>
                {result.firTemplate}
              </div>
            </div>
          )}

          {/* Disclaimer */}
          <div className="alert alert-info">
            <p style={{ fontSize: '0.8rem', margin: 0 }}>
              ⚖️ <strong>{t('disclaimer')}:</strong> {t('disclaimerText')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
