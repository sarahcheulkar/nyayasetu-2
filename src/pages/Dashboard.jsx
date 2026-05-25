import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck, Scale, FileText, Lock, Users, Briefcase,
  Rss, Map, ChevronRight, TrendingUp, AlertCircle, Star,
  BookOpen, MapPin, BarChart2, Zap
} from 'lucide-react';
import { mockCases, supremeCourtUpdates } from '../data/courts';
import { legalNewsFeed } from '../utils/aiEngine';
import LawyerDashboard from './LawyerDashboard';
import LawFirmDashboard from './LawFirmDashboard';
import CourtDashboard from './CourtDashboard';

// ──────────────────────────────────────────────
// CITIZEN DASHBOARD
// ──────────────────────────────────────────────
function CitizenDashboard({ user }) {
  const { t, lang } = useLang();
  const scorecard = user?.legalScorecard || { rightsKnowledge: 0, firReadiness: 0, overallScore: 0 };

  const quickActions = [
    { to: '/situation',        label: 'Know My Rights',    icon: '🛡️', color: '#0d9488', desc: 'AI-powered rights check' },
    { to: '/smart-fir',        label: 'File Smart FIR',    icon: '📋', color: '#ef4444', desc: '5-step guided FIR' },
    { to: '/lawyer-connect',   label: 'Find Lawyer',       icon: '⚖️', color: '#7c3aed', desc: 'Pro bono & paid lawyers' },
    { to: '/evidence-locker',  label: 'Evidence Locker',   icon: '🔒', color: '#1d4ed8', desc: 'Secure document storage' },
    { to: '/gov-procedures',   label: 'Govt Procedures',   icon: '🗺️', color: '#0891b2', desc: 'Aadhaar, PAN, Passport' },
    { to: '/cyber-crime',      label: 'Cyber Crime Help',  icon: '💻', color: '#be185d', desc: 'UPI fraud, cyberbullying' },
    { to: '/rti-generator',    label: 'File RTI',          icon: '📨', color: '#b45309', desc: 'Right to Information' },
    { to: '/eli5',             label: 'ELI5 Law Mode',     icon: '👶', color: '#059669', desc: 'Laws in simple language' },
  ];

  return (
    <div className="page-container animate-fadeIn">
      {/* Welcome Banner */}
      <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(13,148,136,0.1), rgba(13,148,136,0.03))', borderRadius: '1.25rem', border: '1px solid rgba(13,148,136,0.2)', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, var(--teal-600), var(--teal-400))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.25rem', flexShrink: 0 }}>
          {user?.avatar || 'U'}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem' }}>
            {lang === 'hi' ? `स्वागत है, ${user?.name?.split(' ')[0] || 'नागरिक'}! 🙏` :
             lang === 'mr' ? `स्वागत आहे, ${user?.name?.split(' ')[0] || 'नागरिक'}! 🙏` :
             `Welcome, ${user?.name?.split(' ')[0] || 'Citizen'}! 🙏`}
          </h2>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {user?.occupation && <span>{user.occupation} • </span>}
            {user?.location && <span>{user.location}</span>}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-primary">{t('citizen')}</span>
            {user?.kycVerified && <span className="badge badge-success">✓ KYC Verified</span>}
            <span className="badge badge-gray">Member since {user?.joinedDate?.slice(0, 7) || '2025'}</span>
          </div>
        </div>
        {/* Legal Scorecard */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[
            { label: lang === 'hi' ? 'अधिकारों का ज्ञान' : lang === 'mr' ? 'अधिकार ज्ञान' : 'Rights Knowledge', value: scorecard.rightsKnowledge, color: '#0d9488' },
            { label: lang === 'hi' ? 'कानूनी तैयारी' : lang === 'mr' ? 'कायदेशीर तयारी' : 'Legal Readiness', value: scorecard.overallScore, color: '#7c3aed' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center', minWidth: 80 }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 900, color: s.color }}>{s.value}%</div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>{s.label}</div>
              <div className="progress-bar" style={{ marginTop: '0.375rem', height: 6 }}>
                <div className="progress-fill" style={{ width: `${s.value}%`, background: s.color, height: 6 }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Strip */}
      <div style={{ padding: '0.875rem 1.25rem', background: 'linear-gradient(90deg, rgba(239,68,68,0.1), rgba(239,68,68,0.05))', borderRadius: '0.875rem', border: '1px solid rgba(239,68,68,0.2)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.875rem', flexWrap: 'wrap' }}>
        <AlertCircle size={20} color="#ef4444" style={{ flexShrink: 0 }} />
        <div style={{ flex: 1 }}>
          <span style={{ fontWeight: 700, color: '#ef4444', fontSize: '0.9rem' }}>
            {lang === 'hi' ? 'आपातकालीन?' : lang === 'mr' ? 'आणीबाणी?' : 'Emergency?'}
          </span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>Call 112 (Police) • 1091 (Women) • 15100 (Free Legal Aid) • 1930 (Cyber Crime)</span>
        </div>
        <Link to="/situation" className="btn btn-sm" style={{ background: '#ef4444', color: 'white', flexShrink: 0 }}><Zap size={13} /> {lang === 'hi' ? 'अभी मेरे अधिकार जानें' : lang === 'mr' ? 'आता माझे अधिकार जाणून घ्या' : 'Know My Rights NOW'}</Link>
      </div>

      {/* Quick Actions Grid */}
      <h3 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Zap size={18} color="var(--teal-600)" /> {t('quickActions')}
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.875rem', marginBottom: '2rem' }}>
        {quickActions.map(a => (
          <Link key={a.to} to={a.to} id={`citizen-action-${a.to.slice(1)}`}
            style={{ textDecoration: 'none', padding: '1.25rem 1rem', borderRadius: '1rem', background: 'var(--bg-card)', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '0.5rem', transition: 'all 0.2s', cursor: 'pointer' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = a.color; e.currentTarget.style.boxShadow = `0 8px 24px ${a.color}20`; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = ''; e.currentTarget.style.boxShadow = ''; }}>
            <div style={{ fontSize: '2rem' }}>{a.icon}</div>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', color: a.color }}>{a.label}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{a.desc}</div>
          </Link>
        ))}
      </div>

      <div className="grid-2">
        {/* My Cases */}
        <div>
          <h3 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Briefcase size={18} color="var(--teal-600)" /> {t('myCases')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {mockCases.slice(0, 3).map(c => (
              <div key={c.id} id={`citizen-case-${c.id}`} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', flex: 1 }}>{c.title}</div>
                  <span className={`badge ${c.status === 'Pending Trial' ? 'badge-warning' : c.status === 'Mediation' ? 'badge-info' : 'badge-success'}`} style={{ fontSize: '0.6rem', flexShrink: 0, marginLeft: '0.5rem' }}>{c.status}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.court}</div>
                <div style={{ fontSize: '0.78rem', marginTop: '0.375rem' }}>
                  Next Hearing: <strong style={{ color: 'var(--teal-600)' }}>{c.nextHearing}</strong>
                </div>
                <div className="timeline" style={{ marginTop: '0.875rem' }}>
                  {c.timeline.slice(0, 3).map((t, i) => (
                    <div key={i} className="timeline-item">
                      <div className={`timeline-dot ${t.status === 'active' ? 'active' : ''}`} />
                      <div className="timeline-date" style={{ fontSize: '0.68rem' }}>{t.date}</div>
                      <div className="timeline-content" style={{ fontSize: '0.78rem', fontWeight: t.status === 'active' ? 700 : 400, color: t.status === 'active' ? 'var(--teal-600)' : t.status === 'pending' ? 'var(--text-muted)' : undefined }}>{t.event}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <Link to="/cases" className="btn btn-secondary" style={{ justifyContent: 'center' }}>{lang === 'hi' ? 'सभी मामले देखें' : lang === 'mr' ? 'सर्व खटले पहा' : 'View All Cases'} <ChevronRight size={16} /></Link>
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Latest SC Updates */}
          <h3 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Rss size={18} color="var(--teal-600)" /> {t('supremeCourtUpdates')}
            <span className="badge badge-danger" style={{ fontSize: '0.6rem' }}>LIVE</span>
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.5rem' }}>
            {supremeCourtUpdates.slice(0, 3).map(u => (
              <div key={u.id} className="card" style={{ padding: '0.875rem' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--teal-600)', fontWeight: 700, marginBottom: '0.25rem' }}>{u.court} • {u.date}</div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.4 }}>{u.title}</div>
                <div className="tags" style={{ marginTop: '0.5rem' }}>
                  {u.tags.slice(0, 2).map(t => <span key={t} className="badge badge-primary" style={{ fontSize: '0.6rem' }}>{t}</span>)}
                </div>
              </div>
            ))}
            <Link to="/court-updates" className="btn btn-secondary btn-sm" style={{ justifyContent: 'center' }}>{lang === 'hi' ? 'सभी अपडेट देखें' : lang === 'mr' ? 'सर्व अपडेट्स पहा' : 'View All Updates'} <ChevronRight size={14} /></Link>
          </div>

          {/* Saved Laws */}
          <h3 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <BookOpen size={18} color="var(--teal-600)" /> {lang === 'hi' ? 'मेरे सहेजे गए अनुभाग' : lang === 'mr' ? 'माझे जतन केलेले कलम' : 'My Saved Sections'}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
            {(user?.savedSections || ['IPC-302', 'BNS-318']).map(s => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
                <span className="badge badge-primary" style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{s}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', flex: 1 }}>Saved section</span>
                <Link to="/ipc-bns" className="btn btn-ghost btn-icon btn-sm"><ChevronRight size={14} /></Link>
              </div>
            ))}
            <Link to="/ipc-bns" className="btn btn-secondary btn-sm" style={{ justifyContent: 'center' }}><BookOpen size={14} /> {lang === 'hi' ? 'सभी अनुभागों का पता लगाएं' : lang === 'mr' ? 'सर्व कलमांचे अन्वेषण करा' : 'Explore All Sections'}</Link>
          </div>

          {/* Legal Score Improvement */}
          <div className="card" style={{ background: 'linear-gradient(135deg, rgba(13,148,136,0.08), rgba(13,148,136,0.02))', borderColor: 'var(--border-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Star size={20} color="var(--teal-600)" />
              <h4 style={{ margin: 0 }}>
                {lang === 'hi' ? 'अपने कानूनी स्कोरकार्ड में सुधार करें' :
                 lang === 'mr' ? 'तुमचे कायदेशीर गुणपत्रक सुधारा' :
                 'Improve Your Legal Scorecard'}
              </h4>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {[
                { action: 'Complete Scenario Simulator', pts: '+15 pts', link: '/scenarios' },
                { action: 'Learn 5 IPC/BNS sections', pts: '+10 pts', link: '/ipc-bns' },
                { action: 'Practice FIR Generation', pts: '+8 pts', link: '/smart-fir' },
              ].map(a => (
                <Link key={a.link} to={a.link} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.625rem', background: 'rgba(255,255,255,0.5)', borderRadius: '0.625rem', textDecoration: 'none' }}>
                  <ChevronRight size={14} color="var(--teal-600)" />
                  <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 500 }}>{a.action}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981' }}>{a.pts}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// ROUTER — Sends each role to the right dashboard
// ──────────────────────────────────────────────
export default function Dashboard() {
  const { user, switchDemoUser } = useAuth();
  const navigate = useNavigate();

  if (!user) return (
    <div className="page-container text-center" style={{ paddingTop: '4rem' }}>
      <Scale size={56} color="var(--text-muted)" style={{ margin: '0 auto 1.5rem' }} />
      <h2>Please Login to Continue</h2>
      <p className="mb-4" style={{ color: 'var(--text-muted)' }}>Access your personalized legal dashboard after logging in.</p>

      {/* Role-specific entry points */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', maxWidth: 700, margin: '0 auto 2rem' }}>
        {[
          { role: 'citizen',       label: 'Citizen Portal',     icon: '🏠', color: '#0d9488', desc: 'Rights, FIR, Cases' },
          { role: 'lawyer',        label: 'Advocate Portal',    icon: '⚖️', color: '#7c3aed', desc: 'Cases, Clients, Fees' },
          { role: 'law_firm',      label: 'Law Firm Portal',    icon: '🏢', color: '#1d4ed8', desc: 'Team, Billing, Analytics' },
          { role: 'court_officer', label: 'Court Portal',       icon: '🏛️', color: '#b45309', desc: 'Cause List, Registry, Orders' },
        ].map(r => (
          <button key={r.role} id={`demo-login-${r.role}`}
            onClick={() => { switchDemoUser(r.role); navigate('/dashboard'); }}
            style={{ padding: '1.25rem', borderRadius: '1rem', border: `1.5px solid ${r.color}30`, background: `${r.color}08`, cursor: 'pointer', fontFamily: 'var(--font-sans)', textAlign: 'center', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.borderColor = r.color; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = `${r.color}30`; }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{r.icon}</div>
            <div style={{ fontWeight: 700, color: r.color, fontSize: '0.9rem' }}>{r.label}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{r.desc}</div>
            <div className="badge badge-primary" style={{ marginTop: '0.625rem', display: 'inline-block', fontSize: '0.6rem' }}>Demo Login</div>
          </button>
        ))}
      </div>
      <Link to="/auth" className="btn btn-primary btn-lg" style={{ margin: '0 0.5rem' }}>Login / Register</Link>
    </div>
  );

  // Route to role-specific dashboard
  if (user.role === 'lawyer')       return <LawyerDashboard />;
  if (user.role === 'law_firm')     return <LawFirmDashboard />;
  if (user.role === 'court_officer') return <CourtDashboard />;
  return <CitizenDashboard user={user} />;
}
