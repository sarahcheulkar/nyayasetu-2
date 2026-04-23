import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ShieldCheck, Search, BookOpen, Brain, FileText, Lock,
  Users, Gavel, Newspaper, Map, Scale, Zap, Star,
  AlertTriangle, Globe, TrendingUp, ChevronRight, Play,
  ArrowRight, CheckCircle, PhoneCall
} from 'lucide-react';

const stats = [
  { value: '5,400+', label: 'IPC / BNS Sections', color: '#0d9488' },
  { value: '1.2Cr+', label: 'Cases Tracked', color: '#7c3aed' },
  { value: '15,000+', label: 'Verified Lawyers', color: '#d97706' },
  { value: '28', label: 'States Covered', color: '#1d4ed8' },
];

const features = [
  { icon: ShieldCheck, title: 'Situation Analyzer', desc: 'Describe your situation in plain language. AI instantly identifies your rights, applicable laws, and next steps.', link: '/situation', color: '#0d9488', gradient: 'linear-gradient(135deg, #0d9488, #14b8a6)' },
  { icon: Brain, title: 'Case Outcome Predictor', desc: 'ML-powered prediction of case outcomes based on evidence strength, legal representation, and historical data.', link: '/outcome-predictor', color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
  { icon: FileText, title: 'Smart FIR Generator', desc: 'Step-by-step FIR drafting with automatic IPC/BNS section suggestion. Print-ready legal document.', link: '/smart-fir', color: '#d97706', gradient: 'linear-gradient(135deg, #d97706, #f59e0b)' },
  { icon: Gavel, title: 'Judge Decision Analyzer', desc: 'Analytics on judicial decisions — conviction rates, bail grant patterns, case duration by judge.', link: '/judge-analyzer', color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #f87171)' },
  { icon: BookOpen, title: 'IPC / BNS Explorer', desc: 'Complete IPC & BNS sections with side-by-side comparison. Know exactly what changed in the 2024 reform.', link: '/ipc-bns', color: '#1d4ed8', gradient: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' },
  { icon: Users, title: 'Lawyer & Pro Bono Connect', desc: 'Connect with verified advocates. Filter by location, specialization, and free (pro bono) availability.', link: '/lawyer-connect', color: '#059669', gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { icon: Lock, title: 'Evidence Locker', desc: 'Secure, encrypted local storage for your case evidence — photos, documents, audio, video. AES-256 protected.', link: '/evidence-locker', color: '#4f46e5', gradient: 'linear-gradient(135deg, #4f46e5, #818cf8)' },
  { icon: Map, title: 'Government Procedures Hub', desc: 'Step-by-step guides for Aadhaar, PAN, Passport, Visa, Land Records, Voter ID — all in one place.', link: '/gov-procedures', color: '#0891b2', gradient: 'linear-gradient(135deg, #0891b2, #06b6d4)' },
  { icon: Newspaper, title: 'Real-Time Court Updates', desc: 'Supreme Court and High Court judgment summaries. Cases that affect your life — explained simply.', link: '/court-updates', color: '#dc2626', gradient: 'linear-gradient(135deg, #dc2626, #f87171)' },
  { icon: Star, title: 'ELI5 Law Mode', desc: '"Explain Like I\'m 10" — Any law, any section, explained in simple Hindi/English. No jargon.', link: '/eli5', color: '#b45309', gradient: 'linear-gradient(135deg, #b45309, #f59e0b)' },
  { icon: Play, title: 'Legal Scenario Simulator', desc: 'Interactive real-life legal scenarios with right/wrong choices. Learn law by making decisions.', link: '/scenarios', color: '#7c3aed', gradient: 'linear-gradient(135deg, #7c3aed, #c026d3)' },
  { icon: AlertTriangle, title: 'Cyber Crime Assistant', desc: 'Guidance for UPI fraud, cyberbullying, data breach, digital harassment. Step-by-step reporting.', link: '/cyber-crime', color: '#be185d', gradient: 'linear-gradient(135deg, #be185d, #ec4899)' },
];

const steps = [
  { num: '01', title: 'Describe Your Situation', desc: 'In plain language or voice — tell us what\'s happening' },
  { num: '02', title: 'AI Analyzes & Explains', desc: 'Our NLP engine identifies your rights and applicable laws instantly' },
  { num: '03', title: 'Get a Clear Action Plan', desc: 'Step-by-step guidance on exactly what to do next' },
  { num: '04', title: 'Connect to Justice', desc: 'File FIR, connect with a lawyer, or track your case online' },
];

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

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
              India's First AI-Powered Legal Super-Platform
            </div>
            <h1>
              <span className="hero-devanagari">न्यायसेतु</span>
              Bridge the Gap to <span>Justice</span>
            </h1>
            <p>
              Empowering every Indian citizen with instant legal knowledge, AI-powered rights analysis,
              smart FIR generation, court case tracking, and direct access to verified lawyers —
              eliminating middlemen and delays in the judicial process.
            </p>
            <div className="hero-cta">
              <Link to={user ? '/dashboard' : '/auth'} className="btn btn-primary btn-lg" id="hero-cta-primary">
                {user ? 'Go to Dashboard' : 'Get Started Free'}
                <ArrowRight size={18} />
              </Link>
              <Link to="/situation" className="btn btn-ghost btn-lg" id="hero-cta-analyzer"
                style={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)', backdropFilter: 'blur(10px)' }}>
                <ShieldCheck size={18} />
                Know Your Rights Now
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
            <div className="badge badge-primary mb-3" style={{ fontSize: '0.8rem' }}>How It Works</div>
            <h2>From Confusion to Clarity in Minutes</h2>
            <p style={{ maxWidth: 500, margin: '1rem auto 0' }}>No legal degree needed. No jargon. Just describe your situation and let NyayaSetu guide you.</p>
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
            <div className="badge badge-primary mb-3">Comprehensive Platform</div>
            <h2>Everything You Need for Legal Empowerment</h2>
            <p style={{ maxWidth: 600, margin: '1rem auto 0' }}>25+ AI-powered features covering every aspect of India's legal system — from filing FIRs to tracking Supreme Court judgments.</p>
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
                  Explore <ChevronRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* MULTILINGUAL BANNER */}
      <section style={{ padding: 'var(--space-16) var(--space-8)', background: 'linear-gradient(135deg, var(--teal-900), var(--teal-700))' }}>
        <div className="page-container text-center">
          <Globe size={40} color="var(--teal-300)" style={{ marginBottom: '1rem' }} />
          <h2 style={{ color: 'white', marginBottom: '1rem' }}>Available in English • हिंदी • मराठी</h2>
          <p style={{ color: 'rgba(255,255,255,0.8)', maxWidth: 500, margin: '0 auto 2rem', fontSize: '1rem' }}>
            All features, legal guides, and AI responses available in English, Hindi and Marathi.
            More languages coming soon — because justice speaks every language.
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
            <h2>Built for Every Indian</h2>
            <p>From farmers to founders, students to seniors — NyayaSetu serves all.</p>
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
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{t.role}</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.7, fontStyle: 'italic' }}>"{t.quote}"</p>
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
          <div className="card" style={{ maxWidth: 700, margin: '0 auto', padding: 'var(--space-12)', background: 'linear-gradient(135deg, var(--teal-600), var(--teal-800))' }}>
            <Scale size={48} color="white" style={{ marginBottom: '1rem' }} />
            <h2 style={{ color: 'white', marginBottom: '1rem' }}>Start Your Journey to Justice</h2>
            <p style={{ color: 'rgba(255,255,255,0.85)', marginBottom: '2rem', fontSize: '1rem' }}>
              Free. Secure. Available 24/7. No need for a lawyer to understand your basic rights.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/auth" className="btn btn-primary btn-lg" id="landing-final-cta"
                style={{ background: 'white', color: 'var(--teal-700)' }}>
                Create Free Account <ArrowRight size={18} />
              </Link>
              <Link to="/situation" className="btn btn-ghost btn-lg" id="landing-analyzer-cta"
                style={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)' }}>
                <ShieldCheck size={18} /> Analyze Situation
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
              <p style={{ fontSize: '0.875rem', lineHeight: 1.7 }}>Bridge to Justice — AI-powered legal platform connecting citizens, lawyers and courts across India.</p>
            </div>
            <div>
              <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.875rem' }}>Quick Access</h4>
              {[['Know My Rights', '/situation'], ['File Smart FIR', '/smart-fir'], ['Find a Lawyer', '/lawyer-connect'], ['Court Updates', '/court-updates']].map(([label, link]) => (
                <Link key={link} to={link} style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)' }}>{label}</Link>
              ))}
            </div>
            <div>
              <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.875rem' }}>Legal Resources</h4>
              {[['IPC / BNS Explorer', '/ipc-bns'], ['Landmark Cases', '/case-reference'], ['Gov Procedures', '/gov-procedures'], ['RTI Generator', '/rti-generator']].map(([label, link]) => (
                <Link key={link} to={link} style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)' }}>{label}</Link>
              ))}
            </div>
            <div>
              <h4 style={{ color: 'white', marginBottom: '1rem', fontSize: '0.875rem' }}>Emergency Numbers</h4>
              {[['Emergency: 112', ''], ['Women Helpline: 1091', ''], ['Legal Aid: 15100', ''], ['Cyber Crime: 1930', '']].map(([num], i) => (
                <div key={i} style={{ marginBottom: '0.5rem', fontSize: '0.875rem', fontFamily: 'monospace', color: 'var(--teal-300)' }}>{num}</div>
              ))}
            </div>
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', fontSize: '0.8rem' }}>
            <span>© 2026 NyayaSetu. Empowering India's 140 Crore Citizens.</span>
            <span>Disclaimer: For informational purposes. Consult a qualified advocate for legal advice.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
