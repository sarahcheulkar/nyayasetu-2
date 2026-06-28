import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LanguageContext';
import { Link, useNavigate } from 'react-router-dom';
import TranslatedText from '../components/TranslatedText';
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

import { useGlobalState } from '../context/GlobalStateContext';

// ──────────────────────────────────────────────
// CITIZEN DASHBOARD
// ──────────────────────────────────────────────
function CitizenDashboard({ user }) {
  const { t, lang } = useLang();
  const { cases, addCase } = useGlobalState();
  const scorecard = user?.legalScorecard || { rightsKnowledge: 0, firReadiness: 0, overallScore: 0 };
  const [showAddCase, setShowAddCase] = useState(false);
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [analyzingDoc, setAnalyzingDoc] = useState(false);
  const [docSummary, setDocSummary] = useState('');
  const [listening, setListening] = useState(false);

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

  const handleAddCase = (e) => {
    e.preventDefault();
    if (!newCaseTitle.trim()) return;
    addCase({
      title: newCaseTitle,
      status: 'Pending Trial',
      court: 'Awaiting Assignment',
      nextHearing: 'To be scheduled',
      registrationDate: new Date().toISOString(),
      timeline: [{ date: new Date().toISOString().split('T')[0], event: 'Case Registered', status: 'active' }]
    });
    setNewCaseTitle('');
    setShowAddCase(false);
  };

  const handleDocDrop = (e) => {
    e.preventDefault();
    setAnalyzingDoc(true);
    setTimeout(() => {
      setAnalyzingDoc(false);
      setDocSummary("AI Summary: This is a standard 'Notice to Vacate'. The landlord is requesting you to leave the premises within 30 days due to unpaid rent. Action required: Reply within 15 days or pay outstanding dues.");
    }, 2000);
  };

  return (
    <div className="page-container animate-fadeIn">
      {/* Voice Command Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', padding: '0.5rem 1rem', background: 'var(--bg-card)', borderRadius: '2rem', border: '1px solid var(--border-light)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <Zap size={16} color="var(--teal-500)" /> Nyaya Voice Assistant
        </div>
        <button 
          className={`btn btn-sm ${listening ? 'btn-danger' : 'btn-ghost'}`} 
          style={{ borderRadius: '2rem' }}
          onClick={() => setListening(!listening)}
        >
          🎤 {listening ? 'Listening...' : 'Tap to Speak (Hindi/English)'}
        </button>
      </div>

      {/* Welcome Banner */}
      <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, rgba(13,148,136,0.1), rgba(13,148,136,0.03))', borderRadius: '1.25rem', border: '1px solid rgba(13,148,136,0.2)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'linear-gradient(135deg, var(--teal-600), var(--teal-400))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.25rem', flexShrink: 0 }}>
          {user?.avatar || 'U'}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem' }}>
            {t('welcomeUser', { name: user?.name?.split(' ')[0] || t('citizen') })}
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-primary">{t('citizen')}</span>
            {user?.kycVerified && <span className="badge badge-success"><TranslatedText>✓ KYC Verified</TranslatedText></span>}
          </div>
        </div>
        {/* Legal Scorecard */}
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {[
            { label: t('rightsKnowledge'), value: scorecard.rightsKnowledge, color: '#0d9488' },
            { label: t('legalReadiness'), value: scorecard.overallScore, color: '#7c3aed' },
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

      {/* Automated Legal Aid Matcher */}
      {user?.kycVerified && (
        <div style={{ padding: '0.875rem 1.25rem', background: 'linear-gradient(90deg, rgba(16,185,129,0.1), rgba(16,185,129,0.05))', borderRadius: '0.875rem', border: '1px solid rgba(16,185,129,0.2)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.875rem', flexWrap: 'wrap' }}>
          <Scale size={20} color="#10b981" style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <span style={{ fontWeight: 700, color: '#10b981', fontSize: '0.9rem' }}>
              Free Legal Aid Match (NALSA)
            </span>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginLeft: '0.5rem' }}>Based on your KYC income bracket, you qualify for a free government advocate.</span>
          </div>
          <button className="btn btn-sm" style={{ background: '#10b981', color: 'white' }}>Claim Pro-Bono Lawyer</button>
        </div>
      )}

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
            <div style={{ fontWeight: 700, fontSize: '0.875rem', color: a.color }}><TranslatedText>{a.label}</TranslatedText></div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.4 }}><TranslatedText>{a.desc}</TranslatedText></div>
          </Link>
        ))}
      </div>

      <div className="grid-2">
        {/* Left Column */}
        <div>
          {/* Smart Notifications Hub */}
          <h3 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} color="#f59e0b" /> Actionable Alerts
          </h3>
          <div className="card mb-6" style={{ borderLeft: '4px solid #f59e0b' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>E-Signature Required</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Your lawyer uploaded "Vakalatnama" for Case #1024.</div>
              </div>
              <button className="btn btn-sm btn-primary">Sign Now</button>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Briefcase size={18} color="var(--teal-600)" /> {t('myCases')}
            </h3>
            <button className="btn btn-sm btn-primary" onClick={() => setShowAddCase(true)}>+ Add Case</button>
          </div>

          {showAddCase && (
            <form onSubmit={handleAddCase} style={{ padding: '1rem', background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: '0.75rem', marginBottom: '1rem' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>Track a New Case</h4>
              <input type="text" className="form-input mb-2" placeholder="e.g. Property Dispute vs Builder" value={newCaseTitle} onChange={e => setNewCaseTitle(e.target.value)} required />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn btn-sm btn-primary">Save Case</button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowAddCase(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {(!cases || cases.length === 0) ? (
              <div className="card text-center" style={{ padding: '2rem 1rem', background: 'rgba(13,148,136,0.02)', borderStyle: 'dashed' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📁</div>
                <h4 style={{ margin: '0 0 0.5rem 0' }}>No cases yet</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0 0 1rem 0' }}>Track your legal matters securely in one place.</p>
                <button className="btn btn-sm btn-outline mx-auto" onClick={() => setShowAddCase(true)}>Add your first case</button>
              </div>
            ) : cases.slice(0, 3).map(c => (
              <div key={c.id} id={`citizen-case-${c.id}`} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', flex: 1 }}><TranslatedText>{c.title}</TranslatedText></div>
                  <span className={`badge ${c.status === 'Pending Trial' ? 'badge-warning' : c.status === 'Mediation' ? 'badge-info' : 'badge-success'}`} style={{ fontSize: '0.6rem', flexShrink: 0, marginLeft: '0.5rem' }}><TranslatedText>{c.status || 'Active'}</TranslatedText></span>
                </div>
                
                {/* Speedy Trial Tracker */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.5rem', padding: '0.5rem', background: 'rgba(239,68,68,0.05)', borderRadius: '0.5rem', border: '1px solid rgba(239,68,68,0.1)' }}>
                  <Clock size={14} color="#ef4444" />
                  <div style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 600 }}>Speedy Trial Alert: Pending for 180 days (BNSS limit approaching)</div>
                </div>

                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}><TranslatedText>{c.court || 'Court Unassigned'}</TranslatedText></div>
                <div style={{ fontSize: '0.78rem', marginTop: '0.375rem' }}>
                  <TranslatedText>Next Hearing:</TranslatedText> <strong style={{ color: 'var(--teal-600)' }}><TranslatedText>{c.nextHearing || 'TBD'}</TranslatedText></strong>
                </div>
                
                {/* Legal Deadline Timeline */}
                <div className="timeline" style={{ marginTop: '0.875rem', background: 'var(--bg-secondary)', padding: '1rem', borderRadius: '0.75rem' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text-muted)' }}>UPCOMING DEADLINES</div>
                  {(c.timeline || []).slice(0, 3).map((t, i) => (
                    <div key={i} className="timeline-item">
                      <div className={`timeline-dot ${t.status === 'active' ? 'active' : ''}`} />
                      <div className="timeline-date" style={{ fontSize: '0.68rem', color: t.status === 'active' ? 'var(--teal-600)' : 'inherit' }}><TranslatedText>{t.date}</TranslatedText></div>
                      <div className="timeline-content" style={{ fontSize: '0.78rem', fontWeight: t.status === 'active' ? 700 : 400, color: t.status === 'active' ? 'var(--teal-600)' : t.status === 'pending' ? 'var(--text-muted)' : undefined }}><TranslatedText>{t.event}</TranslatedText></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {cases && cases.length > 0 && (
              <Link to="/cases" className="btn btn-secondary" style={{ justifyContent: 'center' }}>{t('viewAllCases')} <ChevronRight size={16} /></Link>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* AI Document Analyzer Widget */}
          <h3 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FileText size={18} color="var(--teal-600)" /> AI Document Analyzer
          </h3>
          <div 
            className="card text-center mb-6" 
            onDragOver={e => e.preventDefault()} 
            onDrop={handleDocDrop}
            style={{ border: '2px dashed var(--teal-300)', padding: '2rem 1rem', cursor: 'pointer', background: 'rgba(13,148,136,0.02)' }}
          >
            {analyzingDoc ? (
              <div>
                <div className="spinner mb-2" style={{ borderColor: 'var(--teal-500)', borderTopColor: 'transparent', width: 32, height: 32, margin: '0 auto', borderRadius: '50%', borderWidth: 3, borderStyle: 'solid', animation: 'spin 1s linear infinite' }} />
                <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--teal-600)' }}>Analyzing legal jargon...</p>
              </div>
            ) : docSummary ? (
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--teal-600)', marginBottom: '0.5rem' }}>✓ ANALYSIS COMPLETE</div>
                <p style={{ fontSize: '0.85rem', lineHeight: 1.5, margin: 0 }}>{docSummary}</p>
                <button className="btn btn-sm btn-ghost mt-3" onClick={() => setDocSummary('')}>Analyze Another</button>
              </div>
            ) : (
              <div>
                <FileText size={32} color="var(--teal-300)" style={{ margin: '0 auto 1rem' }} />
                <h4 style={{ margin: '0 0 0.25rem 0', fontSize: '0.95rem' }}>Drag & Drop Legal Document</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>Get an instant, simple ELI5 summary</p>
              </div>
            )}
          </div>

          {/* Latest SC Updates */}
          <h3 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Rss size={18} color="var(--teal-600)" /> {t('supremeCourtUpdates')}
            <span className="badge badge-danger" style={{ fontSize: '0.6rem' }}>LIVE</span>
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '1.5rem' }}>
            {supremeCourtUpdates.slice(0, 3).map(u => (
              <div key={u.id} className="card" style={{ padding: '0.875rem' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--teal-600)', fontWeight: 700, marginBottom: '0.25rem' }}><TranslatedText>{u.court}</TranslatedText> • <TranslatedText>{u.date}</TranslatedText></div>
                <div style={{ fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.4 }}><TranslatedText>{u.title}</TranslatedText></div>
                <div className="tags" style={{ marginTop: '0.5rem' }}>
                  {u.tags.slice(0, 2).map(t => <span key={t} className="badge badge-primary" style={{ fontSize: '0.6rem' }}><TranslatedText>{t}</TranslatedText></span>)}
                </div>
              </div>
            ))}
            <Link to="/court-updates" className="btn btn-secondary btn-sm" style={{ justifyContent: 'center' }}>{t('viewAllUpdates')} <ChevronRight size={14} /></Link>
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
  const { t } = useLang();
  const navigate = useNavigate();

  if (!user) return (
    <div className="page-container text-center" style={{ paddingTop: '4rem' }}>
      <Scale size={56} color="var(--text-muted)" style={{ margin: '0 auto 1.5rem' }} />
      <h2>{t('pleaseLoginToContinue')}</h2>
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
            <div className="badge badge-primary" style={{ marginTop: '0.625rem', display: 'inline-block', fontSize: '0.6rem' }}>{t('demoLogin')}</div>
          </button>
        ))}
      </div>
      <Link to="/auth" className="btn btn-primary btn-lg" style={{ margin: '0 0.5rem' }}>{t('loginOrRegister')}</Link>
    </div>
  );

  // Route to role-specific dashboard
  if (user.role === 'lawyer')       return <LawyerDashboard />;
  if (user.role === 'law_firm')     return <LawFirmDashboard />;
  if (user.role === 'court_officer') return <CourtDashboard />;
  return <CitizenDashboard user={user} />;
}
