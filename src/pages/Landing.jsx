import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import TranslatedText from '../components/TranslatedText';
import {
  ShieldCheck, Search, BookOpen, Brain, FileText, Lock,
  Users, Gavel, Newspaper, Map, Scale, Zap, Star,
  AlertTriangle, Globe, TrendingUp, ChevronRight, Play,
  ArrowRight, CheckCircle, PhoneCall
} from 'lucide-react';

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t, lang } = useLang();

  const stats = [
    { value: '5,400+', label: t('heroStat0Label'), color: '#FF9933' },
    { value: '1.2Cr+', label: t('heroStat1Label'), color: '#7c3aed' },
    { value: '15,000+', label: t('heroStat2Label'), color: '#d97706' },
    { value: '28',     label: t('heroStat3Label'), color: '#000080' },
  ];

  const features = [
    { icon: ShieldCheck,   title: t('feature0Title'),  desc: t('feature0Desc'),  link: '/situation',       color: '#FF9933', gradient: 'linear-gradient(135deg, #FF9933, #ffa033)' },
    { icon: Brain,         title: t('feature1Title'),  desc: t('feature1Desc'),  link: '/outcome-predictor',color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
    { icon: FileText,      title: t('feature2Title'),  desc: t('feature2Desc'),  link: '/smart-fir',       color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #f59e0b)' },
    { icon: Gavel,         title: t('feature3Title'),  desc: t('feature3Desc'),  link: '/judge-analyzer',  color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #f87171)' },
    { icon: BookOpen,      title: t('feature4Title'),  desc: t('feature4Desc'),  link: '/ipc-bns',         color: '#000080', gradient: 'linear-gradient(135deg, #000080, #3b82f6)' },
    { icon: Users,         title: t('feature5Title'),  desc: t('feature5Desc'),  link: '/lawyer-connect',  color: '#138808', gradient: 'linear-gradient(135deg, #138808, #10b981)' },
    { icon: Lock,          title: t('feature6Title'),  desc: t('feature6Desc'),  link: '/evidence-locker', color: '#4f46e5', gradient: 'linear-gradient(135deg, #4f46e5, #818cf8)' },
    { icon: Map,           title: t('feature7Title'),  desc: t('feature7Desc'),  link: '/gov-procedures',  color: '#0891b2', gradient: 'linear-gradient(135deg, #0891b2, #06b6d4)' },
    { icon: Newspaper,     title: t('feature8Title'),  desc: t('feature8Desc'),  link: '/court-updates',   color: '#dc2626', gradient: 'linear-gradient(135deg, #dc2626, #f87171)' },
    { icon: Star,          title: t('feature9Title'),  desc: t('feature9Desc'),  link: '/eli5',            color: '#b45309', gradient: 'linear-gradient(135deg, #b45309, #f59e0b)' },
    { icon: Play,          title: t('feature10Title'), desc: t('feature10Desc'), link: '/scenarios',       color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed, #c026d3)' },
    { icon: AlertTriangle, title: t('feature11Title'), desc: t('feature11Desc'), link: '/cyber-crime',     color: '#be185d', gradient: 'linear-gradient(135deg, #be185d, #ec4899)' },
  ];

  const steps = [
    { num: '01', title: t('step1Title'), desc: t('step1Desc') },
    { num: '02', title: t('step2Title'), desc: t('step2Desc') },
    { num: '03', title: t('step3Title'), desc: t('step3Desc') },
    { num: '04', title: t('step4Title'), desc: t('step4Desc') },
  ];

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* HERO */}
      <section className="hero" id="hero-section">
        <div className="hero-particles" />
        <div className="hero-grid" />
        <div className="hero-content">
          <div className="hero-inner animate-slideUp">
            <div className="hero-eyebrow">
              <Scale size={14} />
              {t('heroEyebrow')}
            </div>
            <h1>
              <span className="hero-devanagari">न्यायसेतु</span>
              <TranslatedText>Bridge the Gap to </TranslatedText> <span><TranslatedText>Justice</TranslatedText></span>
            </h1>
            <p>
              <TranslatedText>Empowering every Indian citizen with instant legal knowledge, AI-powered rights analysis, smart FIR generation, court case tracking, and direct access to verified lawyers — eliminating middlemen and delays in the judicial process.</TranslatedText>
            </p>
            <div className="hero-cta">
              <Link to={user ? '/dashboard' : '/auth'} className="btn btn-primary btn-lg" id="hero-cta-primary">
                {user ? t('myDashboard') : t('getStartedFree')}
                <ArrowRight size={18} />
              </Link>
              <Link to="/situation" className="btn btn-ghost btn-lg" id="hero-cta-analyzer"
                style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(10px)' }}>
                <ShieldCheck size={18} />
                {t('knowYourRights')}
              </Link>
            </div>
            <div className="hero-stats">
              {stats.map((s, i) => (
                <div key={i} id={`hero-stat-${i}`}>
                  <div className="hero-stat-value">{s.value}</div>
                  <div className="hero-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: 'var(--space-20) var(--space-8)', background: 'var(--bg-secondary)' }}>
        <div className="page-container">
          <div className="text-center mb-8">
            <div className="badge badge-primary mb-3" style={{ fontSize: '0.8rem' }}>{t('howItWorksTitle')}</div>
            <h2>{t('howItWorksTitle')}</h2>
            <p style={{ maxWidth: 500, margin: '1rem auto 0' }}>{t('howItWorksSubtitle')}</p>
          </div>
          <div className="process-steps" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
            {steps.map((s, i) => (
              <div key={i} className="process-step text-center animate-fadeIn" id={`process-step-${i}`}>
                <div className="process-step-num">{s.num}</div>
                <h4 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>{s.title}</h4>
                <p style={{ fontSize: '0.875rem' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="feature-section">
        <div className="page-container">
          <div className="text-center mb-8">
            <div className="badge badge-primary mb-3">{t('comprehensivePlatform')}</div>
            <h2>{t('featureSectionTitle')}</h2>
            <p style={{ maxWidth: 600, margin: '1rem auto 0' }}>{t('featureSectionSubtitle')}</p>
          </div>
          <div className="grid-auto">
            {features.map((f, i) => (
              <Link to={f.link} key={i} className="feature-card animate-fadeIn" id={`feature-card-${i}`} style={{ textDecoration: 'none' }}>
                <div className="feature-icon" style={{ background: f.gradient }}>
                  <f.icon size={22} color="white" />
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem', color: f.color, fontSize: '0.875rem', fontWeight: 600 }}>
                  {t('explore')} <ChevronRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MULTILINGUAL BANNER */}
      <section style={{ padding: 'var(--space-16) var(--space-8)', background: 'linear-gradient(135deg, var(--india-navy), #1a237e)' }}>
        <div className="page-container text-center">
          <Globe size={40} color="var(--teal-300)" style={{ marginBottom: '1rem' }} />
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>{t('allLanguages')} — English • हिंदी • मराठी</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: 500, margin: '0 auto 2rem', fontSize: '1rem' }}>
            <TranslatedText>All features, legal guides, and AI responses available in English, Hindi and Marathi. More languages coming soon — because justice speaks every language.</TranslatedText>
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {['English', 'हिंदी', 'मराठी'].map((l, i) => (
              <div key={i} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '2rem', padding: '0.5rem 1.5rem', color: 'white', fontFamily: 'var(--font-devanagari)', fontSize: '1.1rem', fontWeight: 600 }}>
                {l}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS / TRUST */}
      <section style={{ padding: 'var(--space-20) var(--space-8)', background: 'var(--bg-primary)' }}>
        <div className="page-container">
          <div className="text-center mb-8">
            <h2>{t('builtForEveryIndian')}</h2>
            <p>{t('builtForEveryIndianSubtitle')}</p>
          </div>
          <div className="grid-3">
            {[
              { role: 'Farmer, Vidarbha', quote: 'मुझे नहीं पता था कि जमीन के लिए क्या कानून है। NyayaSetu ने सब समझाया!', name: 'Ramesh Pawar', avatar: 'RP' },
              { role: 'Startup Founder, Bengaluru', quote: 'The Contract Analyzer saved us from a terrible vendor agreement. Identified 7 clauses that were unfair!', name: 'Neha K.', avatar: 'NK' },
              { role: 'Domestic Violence Survivor, Mumbai', quote: 'I was scared and alone. NyayaSetu showed me my rights and connected me with a free lawyer in 10 minutes.', name: 'Priti S.', avatar: 'PS' },
            ].map((t, i) => (
              <div key={i} className="card" id={`testimonial-${i}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, var(--teal-600), var(--teal-400))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}><TranslatedText>{t.name}</TranslatedText></div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}><TranslatedText>{t.role}</TranslatedText></div>
                  </div>
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.7, fontStyle: 'italic' }}>"<TranslatedText>{t.quote}</TranslatedText>"</p>
                <div style={{ display: 'flex', marginTop: '0.75rem' }}>
                  {[...Array(5)].map((_, j) => <Star key={j} size={14} fill="#f59e0b" color="#f59e0b" />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section style={{ padding: 'var(--space-16) var(--space-8)', background: 'var(--bg-secondary)' }}>
        <div className="page-container text-center">
          <div className="card" style={{ maxWidth: 700, margin: '0 auto', padding: 'var(--space-12)', background: 'linear-gradient(135deg, var(--saffron-500), var(--india-green))' }}>
            <Scale size={48} color="white" style={{ marginBottom: '1rem' }} />
            <h2 style={{ color: 'white', marginBottom: '1rem' }}>{t('startJourney')}</h2>
            <p style={{ color: 'rgba(255,255,255,0.85)', marginBottom: '2rem', fontSize: '1rem' }}>
              {t('startJourneySubtitle')}
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/auth" className="btn btn-primary btn-lg" id="landing-final-cta"
                style={{ background: 'white', color: 'var(--saffron-600)' }}>
                {t('getStarted')} <ArrowRight size={18} />
              </Link>
              <Link to="/situation" className="btn btn-ghost btn-lg" id="landing-analyzer-cta"
                style={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}>
                <ShieldCheck size={18} /> {t('situationAnalyzer')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: 'var(--teal-950)', color: 'rgba(255,255,255,0.7)', padding: 'var(--space-12) var(--space-8) var(--space-8)' }}>
        <div className="page-container">
          <div className="grid-4" style={{ marginBottom: 'var(--space-8)' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg, var(--teal-500), var(--teal-300))', borderRadius: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>⚖️</div>
                <div><div style={{ color: 'white', fontWeight: 800 }}>NyayaSetu</div><div style={{ fontSize: '0.7rem' }}>न्यायसेतु</div></div>
              </div>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.7 }}><TranslatedText>Bridge to Justice — AI-powered legal platform connecting citizens, lawyers and courts across India.</TranslatedText></p>
            </div>
            <div>
              <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.875rem' }}><TranslatedText>Quick Access</TranslatedText></h4>
              {[['Know My Rights', '/situation'], ['File Smart FIR', '/smart-fir'], ['Find a Lawyer', '/lawyer-connect'], ['Court Updates', '/court-updates']].map(([label, link]) => (
                <Link key={link} to={link} style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)' }}><TranslatedText>{label}</TranslatedText></Link>
              ))}
            </div>
            <div>
              <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.875rem' }}><TranslatedText>Legal Resources</TranslatedText></h4>
              {[['IPC / BNS Explorer', '/ipc-bns'], ['Landmark Cases', '/case-reference'], ['Gov Procedures', '/gov-procedures'], ['RTI Generator', '/rti-generator']].map(([label, link]) => (
                <Link key={link} to={link} style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)' }}><TranslatedText>{label}</TranslatedText></Link>
              ))}
            </div>
            <div>
              <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.875rem' }}><TranslatedText>Emergency Numbers</TranslatedText></h4>
              {[['Emergency: 112', ''], ['Women Helpline: 1091', ''], ['Legal Aid: 15100', ''], ['Cyber Crime: 1930', '']].map(([num], i) => (
                <div key={i} style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontFamily: 'monospace', color: 'var(--teal-300)' }}><TranslatedText>{num}</TranslatedText></div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', fontSize: '0.8rem' }}>
            <span>© 2026 NyayaSetu. {t('for140CroreIndians')}.</span>
            <span>{t('disclaimer')}: {t('disclaimerText')}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
