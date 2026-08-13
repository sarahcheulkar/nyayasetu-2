import { useState, useEffect } from 'react';
import {
  Scale, Briefcase, Users, DollarSign, Clock, CheckSquare,
  Calendar, FileText, BookOpen, TrendingUp, Star, Phone,
  AlertCircle, CheckCircle, Circle, PlayCircle, Timer, Plus,
  Building2, Send, LogOut, Search, Download, ChevronRight, Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { myLawyerData } from '../data/dashboard_data';
import { Link } from 'react-router-dom';
import { useGlobalState } from '../context/GlobalStateContext';
import NewCaseModal from '../components/NewCaseModal';
import LogTimeModal from '../components/LogTimeModal';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  submitFirmRequest,
  onLawyerRequestStatus,
  disconnectFirm
} from '../firebase/collections';
import {
  Chart, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement
} from 'chart.js';

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const TABS = ['My Dashboard', 'Cases', 'Clients', 'Calendar', 'Time & Fees', 'Research'];

const priorityConfig = {
  high:   { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   dot: '🔴' },
  medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)',  dot: '🟡' },
  low:    { color: '#10b981', bg: 'rgba(16,185,129,0.1)',  dot: '🟢' },
};

const stageColors = {
  'Arguments':         '#7c3aed',
  'Evidence Recording':'#0d9488',
  'Bail Hearing':      '#ef4444',
  'Mediation':         '#3b82f6',
  'Hearing':           '#f59e0b',
};

export default function LawyerDashboard() {
  const { user, isFirebase } = useAuth();
  const { cases, clients, timeLogs, tasks } = useGlobalState();
  const [tab, setTab] = useState('My Dashboard');
  const [tasksDone, setTasksDone] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  
  const [requestStatus, setRequestStatus] = useState(null);
  const [firmInput, setFirmInput] = useState('');
  const [reqLoading, setReqLoading] = useState(false);
  const [reqError, setReqError] = useState('');
  const [reqSuccess, setReqSuccess] = useState('');

  // Real-time listener for connection status
  useEffect(() => {
    if (!isFirebase || !user?.id) return;
    
    let unsub;
    try {
      unsub = onLawyerRequestStatus(user.id, (statusDoc) => {
        setRequestStatus(statusDoc);
      });
    } catch (e) {
      console.warn('onLawyerRequestStatus listener failed', e);
    }
    
    return () => {
      if (unsub) {
        try {
          unsub();
        } catch {}
      }
    };
  }, [user?.id, isFirebase]);

  const handleSendConnectionRequest = async () => {
    if (!firmInput.trim()) return;
    setReqLoading(true);
    setReqError('');
    setReqSuccess('');
    try {
      const firm = await submitFirmRequest(user.id, user.name || 'Advocate', user.email, firmInput);
      setReqSuccess(`Request submitted successfully to ${firm.name || 'Firm'}!`);
      setFirmInput('');
    } catch (err) {
      setReqError(err.message || 'Failed to submit request.');
    } finally {
      setReqLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Are you sure you want to disconnect from this Law Firm?')) return;
    setReqLoading(true);
    setReqError('');
    setReqSuccess('');
    try {
      await disconnectFirm(user.id, requestStatus?.firmName || 'the Law Firm');
      setReqSuccess('Successfully disconnected from firm.');
    } catch (err) {
      setReqError(err.message || 'Failed to disconnect.');
    } finally {
      setReqLoading(false);
    }
  };
  const [showNewCaseModal, setShowNewCaseModal] = useState(false);
  const [showLogTimeModal, setShowLogTimeModal] = useState(false);
  const d = myLawyerData;

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());

  const activeCasesCount = isDemo ? d.activeCases : cases.filter(c => c.status !== 'Disposed').length;
  const totalCasesCount = isDemo ? d.totalCases : cases.length;
  const wonCount = isDemo ? d.wonCases : cases.filter(c => c.status === 'Disposed' && c.verdict === 'Won').length;
  const lostCount = isDemo ? d.lostCases : cases.filter(c => c.status === 'Disposed' && c.verdict === 'Lost').length;
  const totalDisposed = wonCount + lostCount;
  const winRatePercent = totalDisposed > 0 ? `${Math.round((wonCount / totalDisposed) * 100)}%` : '0%';
  const pendingCount = isDemo ? d.pendingCases : cases.filter(c => c.status !== 'Disposed').length;
  const earningsThisMonth = isDemo ? d.monthlyEarnings : timeLogs.reduce((a, t) => a + t.billing, 0);
  
  const totalFees = cases.reduce((a, c) => a + (c.fee || 0), 0);
  const paidFees = cases.reduce((a, c) => a + (c.paid || 0), 0);
  const unpaidFees = totalFees - paidFees;
  const unpaidFeesCount = isDemo ? (totalFees - paidFees) : unpaidFees;

  const billableHours = isDemo 
    ? (timeLogs?.length > 0 ? timeLogs : d.timeLog).reduce((a, t) => a + t.hours, 0)
    : timeLogs.reduce((a, t) => a + t.hours, 0);

  const upcomingHearings = isDemo ? (cases.length > 0 ? cases : d.cases) : cases.filter(c => c.nextHearing && c.nextHearing !== 'Not Scheduled');
  const upcomingTasks = isDemo ? d.upcomingTasks : tasks;
  const clientList = isDemo ? d.clients : clients;
  const timeLogEntries = isDemo ? (timeLogs?.length > 0 ? timeLogs : d.timeLog) : timeLogs;
  const feeStatusCases = isDemo ? d.cases : cases;

  const toggleTask = (id) =>
    setTasksDone(t => t.includes(id) ? t.filter(x => x !== id) : [...t, id]);

  const verdictData = {
    labels: ['Won', 'Lost', 'Pending'],
    datasets: [{
      data: [wonCount, lostCount, pendingCount],
      backgroundColor: ['#10b981', '#ef4444', '#f59e0b'],
      borderWidth: 0,
    }]
  };

  const feeData = {
    labels: timeLogEntries.map(t => String(t.date || '').slice(5)),
    datasets: [{
      label: 'Billing (₹)',
      data: timeLogEntries.map(t => t.billing),
      backgroundColor: '#0d9488',
      borderRadius: 6,
    }]
  };
  return (
    <div className="page-container animate-fadeIn">
      {/* Lawyer Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(13,148,136,0.05))', borderRadius: '1.25rem', border: '1px solid rgba(124,58,237,0.15)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 900, fontSize: '1.25rem', flexShrink: 0 }}>
          {user?.avatar || d.name.slice(5, 7).toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '1.4rem', margin: 0 }}>{isDemo ? d.name : (user?.name || 'Advocate')}</h1>
          <div style={{ display: 'flex', gap: '0.625rem', marginTop: '0.375rem', flexWrap: 'wrap' }}>
            <span className="badge badge-primary">{isDemo ? d.specialization : (user?.specialization || 'Advocate & Legal Counsel')}</span>
            <span className="badge badge-gray">{isDemo ? d.barId : (user?.barCouncilId || 'N/A')}</span>
            <span className="badge badge-gray">{isDemo ? d.court : (user?.location || 'India')}</span>
            <span className="badge badge-success">⭐ {isDemo ? d.rating : '5.0'}</span>
            {(isDemo ? d.proBono : user?.proBono) && <span className="badge badge-success">✅ Pro Bono</span>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
          <Link to="/smart-fir" className="btn btn-ghost btn-sm"><FileText size={14} /> New FIR Draft</Link>
          <button id="lawyer-new-case" className="btn btn-primary btn-sm" onClick={() => setShowNewCaseModal(true)}><Plus size={14} /> New Case</button>
        </div>
      </div>

      <NewCaseModal 
        isOpen={showNewCaseModal} 
        onClose={() => setShowNewCaseModal(false)} 
        onSuccess={() => alert('Case registered successfully!')} 
      />

      {/* Tabs */}
      <div className="tabs mb-6" style={{ overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t} id={`lawyer-tab-${t.replace(/ /g, '-')}`} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {/* ═══ MY DASHBOARD ═══ */}
      {tab === 'My Dashboard' && (
        <div className="animate-fadeIn">
          {/* KPIs */}
          <div className="grid-4 mb-6">
            {[
              { icon: Briefcase, label: 'Active Cases', value: activeCasesCount, sub: `${totalCasesCount} total`, color: '#7c3aed' },
              { icon: TrendingUp, label: 'Win Rate',     value: winRatePercent, sub: `${wonCount}W / ${lostCount}L`, color: '#10b981' },
              { icon: DollarSign, label: 'This Month',   value: `₹${(earningsThisMonth / 1000).toFixed(0)}K`, sub: `₹${(unpaidFeesCount / 1000).toFixed(0)}K pending`, color: '#0d9488' },
              { icon: Clock, label: 'Hours (this week)', value: `${billableHours}h`, sub: 'Billable hours', color: '#f59e0b' },
            ].map((s, i) => (
              <div key={i} id={`lawyer-kpi-${i}`} className="stat-card">
                <div className="stat-icon" style={{ background: `${s.color}20` }}><s.icon size={20} color={s.color} /></div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{s.sub}</div>
              </div>
            ))}
          </div>

          <div className="grid-3 mb-6">
            {/* Upcoming Hearings */}
            <div className="card" style={{ gridColumn: 'span 2' }}>
              <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={16} color="#7c3aed" /> Upcoming Hearings
              </h4>
              {upcomingHearings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
                  No upcoming hearings scheduled.
                </div>
              ) : (
                upcomingHearings.slice(0, 4).map(c => (
                  <div key={c.id} id={`lawyer-hearing-${c.id}`} style={{ display: 'flex', gap: '0.875rem', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', marginBottom: '0.625rem' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: priorityConfig[c.priority || 'medium'].color, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.court}</div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#7c3aed', fontFamily: 'monospace' }}>{c.nextHearing}</div>
                      <span style={{ fontSize: '0.65rem', background: `${stageColors[c.stage] || '#6b7280'}20`, color: stageColors[c.stage] || '#6b7280', padding: '0.1rem 0.4rem', borderRadius: '0.375rem', fontWeight: 600 }}>{c.stage}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Column 3: Stats & Connection */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Verdict Chart */}
              <div className="card" style={{ margin: 0 }}>
                <h4 style={{ marginBottom: '1rem', textAlign: 'center' }}>Case Outcomes</h4>
                <Doughnut data={verdictData} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '62%' }} />
                <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.5rem', color: '#10b981' }}>
                    {winRatePercent}
                  </span>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Win Rate</div>
                </div>
              </div>

              {/* Law Firm Connection */}
              <div className="card" style={{ margin: 0 }}>
                <h4 style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1rem' }}>
                  <Building2 size={16} color="#7c3aed" /> Law Firm Connection
                </h4>
                
                {requestStatus?.status === 'accepted' ? (
                  <div>
                    <div style={{ fontSize: '0.85rem', marginBottom: '0.375rem', color: 'var(--text-muted)' }}>Connected to:</div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{requestStatus.firmName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>{requestStatus.firmEmail}</div>
                    <button className="btn btn-secondary btn-sm w-full" style={{ justifyContent: 'center' }} onClick={handleDisconnect} disabled={reqLoading}>
                      <LogOut size={14} style={{ marginRight: '0.25rem' }} /> Disconnect from Firm
                    </button>
                  </div>
                ) : requestStatus?.status === 'pending' ? (
                  <div>
                    <div style={{ fontSize: '0.85rem', marginBottom: '0.375rem', color: 'var(--text-muted)' }}>Request pending with:</div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{requestStatus.firmName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{requestStatus.firmEmail}</div>
                    <span className="badge badge-warning w-full" style={{ display: 'block', textAlign: 'center', padding: '0.375rem 0' }}>⌛ Pending Approval</span>
                  </div>
                ) : (
                  <div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.75rem', lineHeight: 1.4 }}>
                      Enter your Law Firm's unique ID or registered Email to join the firm and receive cases.
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <input 
                        type="text" 
                        placeholder="Firm ID or Email..." 
                        className="form-input" 
                        style={{ flex: 1, padding: '0.375rem 0.625rem', fontSize: '0.8rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)' }} 
                        value={firmInput} 
                        onChange={e => setFirmInput(e.target.value)} 
                        disabled={reqLoading}
                      />
                      <button className="btn btn-primary btn-sm" onClick={handleSendConnectionRequest} disabled={reqLoading || !firmInput.trim()}>
                        <Send size={12} />
                      </button>
                    </div>
                  </div>
                )}
                
                {reqError && <div style={{ color: 'var(--danger-color)', fontSize: '0.75rem', marginTop: '0.5rem' }}>⚠️ {reqError}</div>}
                {reqSuccess && <div style={{ color: 'var(--primary-color)', fontSize: '0.75rem', marginTop: '0.5rem' }}>✅ {reqSuccess}</div>}
              </div>
            </div>
          </div>

          {/* Today's Tasks */}
          <div className="card mb-6">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckSquare size={16} color="#7c3aed" /> Pending Tasks ({upcomingTasks.filter(t => !tasksDone.includes(t.id)).length})
              </h4>
              <button className="btn btn-primary btn-sm" id="lawyer-add-task" onClick={() => alert("Feature coming soon")}><Plus size={14} /> Add Task</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {upcomingTasks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
                  No pending tasks.
                </div>
              ) : (
                upcomingTasks.map(task => {
                  const done = tasksDone.includes(task.id);
                  const { color, bg, dot } = priorityConfig[task.priority || 'medium'];
                  return (
                    <div key={task.id} id={`task-${task.id}`}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem', background: done ? 'rgba(16,185,129,0.05)' : bg, borderRadius: '0.75rem', border: `1px solid ${done ? '#10b981' : color}20`, opacity: done ? 0.6 : 1 }}>
                      <button onClick={() => toggleTask(task.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', flexShrink: 0 }}>
                        {done ? <CheckCircle size={20} color="#10b981" /> : <Circle size={20} color={color} />}
                      </button>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', textDecoration: done ? 'line-through' : 'none', color: done ? 'var(--text-muted)' : 'var(--text-primary)' }}>{task.task || task.text}</div>
                        {task.case && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>#{task.case}</div>}
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: '0.72rem', color: color, fontWeight: 600 }}>Due: {task.deadline || task.due}</div>
                        <span style={{ fontSize: '0.65rem', background: bg, color, padding: '0.1rem 0.4rem', borderRadius: '0.375rem' }}>{dot} {task.priority}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Fee Overview */}
          <div className="card">
            <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <DollarSign size={16} color="#0d9488" /> Fee Recovery Status
            </h4>
            <div style={{ marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.375rem' }}>
                <span>Total Billed</span>
                <strong>₹{(totalFees / 1000).toFixed(0)}K</strong>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${totalFees > 0 ? (paidFees / totalFees) * 100 : 0}%` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: '0.375rem' }}>
                <span style={{ color: '#10b981' }}>✓ Received: ₹{(paidFees / 1000).toFixed(0)}K</span>
                <span style={{ color: '#ef4444' }}>⚠ Pending: ₹{(unpaidFees / 1000).toFixed(0)}K</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ CASES TAB ═══ */}
      {tab === 'Cases' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} className="search-icon" />
              <input className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search cases..." />
            </div>
            <select id="lawyer-case-filter" className="form-select" style={{ maxWidth: 160 }}>
              <option>All Stages</option><option>Evidence Recording</option><option>Arguments</option><option>Bail Hearing</option><option>Mediation</option>
            </select>
            <button className="btn btn-primary btn-sm" id="lawyer-new-case-btn" onClick={() => alert("Feature coming soon")}><Plus size={14} /> Add Case</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selectedCase ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {cases.length === 0 ? (
                <div className="card text-center" style={{ padding: '2rem', gridColumn: 'span 2' }}>
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>No cases registered.</p>
                </div>
              ) : (
                cases.map(c => {
                  const { color, bg, dot } = priorityConfig[c.priority || 'medium'];
                  return (
                    <button key={c.id} id={`lawyer-case-${c.id}`}
                      onClick={() => setSelectedCase(selectedCase?.id === c.id ? null : c)}
                      style={{ width: '100%', textAlign: 'left', padding: '1.25rem', borderRadius: '1rem', border: `1.5px solid ${selectedCase?.id === c.id ? '#7c3aed' : 'var(--border-light)'}`, background: selectedCase?.id === c.id ? 'rgba(124,58,237,0.05)' : 'var(--bg-card)', cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className="badge badge-primary" style={{ fontFamily: 'monospace', fontSize: '0.65rem' }}>{c.id}</span>
                        <span style={{ fontSize: '0.7rem', background: bg, color, padding: '0.1rem 0.5rem', borderRadius: '1rem', fontWeight: 700 }}>{dot} {c.priority} priority</span>
                        <span style={{ marginLeft: 'auto', fontSize: '0.72rem', background: `${stageColors[c.stage] || '#6b7280'}20`, color: stageColors[c.stage] || '#6b7280', padding: '0.1rem 0.5rem', borderRadius: '0.375rem', fontWeight: 600 }}>{c.stage}</span>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.375rem' }}>{c.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{c.court}</div>
                      <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.78rem' }}>
                        <span>👤 Client: <strong>{c.client || c.clientEmail}</strong></span>
                        <span>📅 Next: <strong style={{ color: '#7c3aed' }}>{c.nextHearing}</strong></span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.75rem', padding: '0.625rem', background: 'var(--bg-secondary)', borderRadius: '0.625rem' }}>
                        <span style={{ fontSize: '0.78rem' }}>Fee: <strong>₹{(c.fee / 1000).toFixed(0)}K</strong></span>
                        <span style={{ fontSize: '0.78rem', color: c.paid === c.fee ? '#10b981' : '#f59e0b' }}>
                          {c.paid === c.fee ? '✓ Fully Paid' : `Paid: ₹${(c.paid / 1000).toFixed(0)}K`}
                        </span>
                      </div>
                      <div className="tags" style={{ marginTop: '0.625rem' }}>
                        {c.sections && c.sections.map(s => <span key={s} className="badge badge-primary" style={{ fontSize: '0.6rem' }}>{s}</span>)}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {selectedCase && (
              <div className="card animate-slideLeft" style={{ position: 'sticky', top: '5rem', height: 'fit-content' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <h4 style={{ margin: 0, lineHeight: 1.4 }}>{selectedCase.title}</h4>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setSelectedCase(null)}>✕</button>
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--teal-600)', marginBottom: '0.875rem' }}>{selectedCase.id}</div>

                {[
                  ['Court', selectedCase.court],
                  ['Client', selectedCase.client],
                  ['Current Stage', selectedCase.stage],
                  ['Next Hearing', selectedCase.nextHearing],
                  ['Total Fee', `₹${(selectedCase.fee / 1000).toFixed(0)}K`],
                  ['Amount Received', `₹${(selectedCase.paid / 1000).toFixed(0)}K`],
                  ['Outstanding', `₹${((selectedCase.fee - selectedCase.paid) / 1000).toFixed(0)}K`],
                ].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-light)', fontSize: '0.85rem' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}

                <div className="tags" style={{ marginTop: '1rem' }}>
                  {selectedCase.sections.map(s => <span key={s} className="tag active">{s}</span>)}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.25rem' }}>
                  <Link to="/smart-fir" className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}><FileText size={13} /> Draft FIR</Link>
                  <Link to="/outcome-predictor" className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>🧠 Predict</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ CLIENTS TAB ═══ */}
      {tab === 'Clients' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} className="search-icon" />
              <input className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search clients..." />
            </div>
            <button id="lawyer-new-client" className="btn btn-primary btn-sm" onClick={() => alert("Feature coming soon")}><Plus size={14} /> New Client</button>
          </div>
          <div className="grid-auto">
            {clientList.length === 0 ? (
              <div className="card text-center" style={{ padding: '2rem', gridColumn: 'span 3', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={32} color="var(--text-muted)" />
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>No clients registered.</p>
              </div>
            ) : (
              clientList.map(client => (
                <div key={client.id} id={`lawyer-client-${client.id}`} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1rem' }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', flexShrink: 0 }}>
                      {(client.name || '').split(' ').map(w => w[0]).join('').slice(0, 2)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{client.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{client.type}</div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem', marginBottom: '1rem' }}>
                    {[
                      ['Cases', client.cases || 0, '#7c3aed'],
                      ['Outstanding', (client.outstanding || 0) > 0 ? `₹${(client.outstanding / 1000).toFixed(0)}K` : '✓ Clear', (client.outstanding || 0) > 0 ? '#ef4444' : '#10b981'],
                    ].map(([label, val, color]) => (
                      <div key={label} style={{ background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center' }}>
                        <div style={{ fontWeight: 800, color, fontSize: '1rem' }}>{val}</div>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href={`tel:${client.phone}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}><Phone size={12} /> Call</a>
                    <a href={`mailto:${client.email}`} className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}><Mail size={12} /> Email</a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ═══ CALENDAR TAB ═══ */}
      {tab === 'Calendar' && (
        <div className="animate-fadeIn">
          <div className="card mb-4">
            <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={16} color="#7c3aed" /> April 2026 — Hearing Schedule
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {upcomingHearings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
                  No upcoming hearings scheduled.
                </div>
              ) : (
                upcomingHearings.map(c => (
                  <div key={c.id} id={`cal-entry-${c.id}`} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', borderLeft: `4px solid ${priorityConfig[c.priority || 'medium'].color}` }}>
                    <div style={{ width: 52, height: 52, borderRadius: '0.75rem', background: `${priorityConfig[c.priority || 'medium'].color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: '0.8rem', fontWeight: 800, color: priorityConfig[c.priority || 'medium'].color, lineHeight: 1.3, flexShrink: 0 }}>
                      {(c.nextHearing || '').split('-').slice(1).reverse().map((v, i) => (
                        <span key={i} style={{ display: 'block', fontSize: i === 0 ? '1.1rem' : '0.65rem' }}>{v}</span>
                      ))}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{c.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.court}</div>
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.375rem', flexWrap: 'wrap' }}>
                        <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{c.stage}</span>
                        <span className="badge badge-gray" style={{ fontSize: '0.65rem' }}>Client: {c.client || c.clientEmail || 'N/A'}</span>
                      </div>
                    </div>
                    <div style={{ flexShrink: 0, display: 'flex', gap: '0.375rem' }}>
                      <button className="btn btn-ghost btn-icon btn-sm" title="Set reminder" onClick={() => alert("Feature coming soon")}><Timer size={14} /></button>
                      <button className="btn btn-ghost btn-icon btn-sm" title="View case" onClick={() => alert("Feature coming soon")}><ChevronRight size={14} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ TIME & FEES TAB ═══ */}
      {tab === 'Time & Fees' && (
        <div className="animate-fadeIn">
          <div className="grid-3 mb-6">
            {[
              { label: 'Total Billed', value: `₹${(totalFees / 1000).toFixed(0)}K`, color: '#0d9488' },
              { label: 'Received',     value: `₹${(paidFees / 1000).toFixed(0)}K`,  color: '#10b981' },
              { label: 'Outstanding',  value: `₹${(unpaidFees / 1000).toFixed(0)}K`, color: '#ef4444' },
            ].map((s, i) => (
              <div key={i} className="stat-card text-center">
                <div style={{ fontSize: '2rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="grid-2 mb-6">
            <div className="card">
              <h4 className="mb-4">Daily Billing — This Week</h4>
              <Bar data={feeData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: v => `₹${v / 1000}K` } } } }} />
            </div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h4 style={{ margin: 0 }}>Time Log</h4>
                <button id="lawyer-log-time" className="btn btn-primary btn-sm" onClick={() => setShowLogTimeModal(true)}><Plus size={14} /> Log Time</button>
              </div>
              {timeLogEntries.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No time logs recorded.
                </div>
              ) : (
                timeLogEntries.map((entry, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', marginBottom: '0.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong style={{ fontSize: '0.875rem', fontFamily: 'monospace' }}>{entry.case}</strong>
                      <span style={{ fontWeight: 700, color: '#0d9488', fontSize: '0.875rem' }}>₹{(entry.billing / 1000).toFixed(1)}K</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{entry.task}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{entry.date} • {entry.hours}h</div>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h4 style={{ margin: 0 }}>Fee Status per Case</h4>
              <button className="btn btn-secondary btn-sm" onClick={() => alert("Feature coming soon")}><Download size={14} /> Export</button>
            </div>
            {feeStatusCases.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                No case fee statuses found.
              </div>
            ) : (
              feeStatusCases.map(c => (
                <div key={c.id} style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.375rem' }}>
                    <span style={{ fontWeight: 600 }}>{(c.title || '').split('(')[0].trim()}</span>
                    <span style={{ color: c.paid === c.fee ? '#10b981' : '#f59e0b', fontWeight: 700 }}>₹{(c.paid / 1000).toFixed(0)}K / ₹{(c.fee / 1000).toFixed(0)}K</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${c.fee > 0 ? (c.paid / c.fee) * 100 : 0}%`, background: c.paid === c.fee ? '#10b981' : '#f59e0b' }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ═══ RESEARCH TAB ═══ */}
      {tab === 'Research' && (
        <div className="animate-fadeIn">
          {/* Quick Search Bar */}
          <div className="card mb-6" style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                id="research-search-input"
                type="text" 
                className="form-input" 
                placeholder="Search IPC, BNS, or Landmark Cases..." 
                style={{ width: '100%', paddingLeft: '3rem', height: '3rem', fontSize: '1rem', borderRadius: '999px' }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && e.target.value.trim()) {
                    window.location.href = '/law-search?q=' + encodeURIComponent(e.target.value);
                  }
                }}
              />
            </div>
            <button 
              className="btn btn-primary" 
              style={{ height: '3rem', padding: '0 2rem', borderRadius: '999px' }}
              onClick={() => {
                const val = document.getElementById('research-search-input').value;
                if (val.trim()) {
                  window.location.href = '/law-search?q=' + encodeURIComponent(val);
                } else {
                  window.location.href = '/law-search';
                }
              }}
            >
              Search DB
            </button>
          </div>

          <div className="grid-2 mb-6">
            <div className="card">
              <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BookOpen size={16} color="#7c3aed" /> Saved Research
              </h4>
              {!isDemo || d.legalResearch.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No saved research found.
                </div>
              ) : (
                d.legalResearch.map((r, i) => (
                  <div key={i} style={{ padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', marginBottom: '0.625rem' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{r.topic}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{r.section}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.date}</span>
                    </div>
                  </div>
                ))
              )}
              <Link to="/law-search" className="btn btn-primary btn-sm w-full" style={{ justifyContent: 'center', marginTop: '0.75rem' }}>
                <Search size={14} /> Search Law Database
              </Link>
            </div>
            <div className="card">
              <h4 className="mb-4">Quick Legal Tools</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { label: 'IPC / BNS Section Explorer', link: '/ipc-bns', icon: '📜', desc: 'Browse all IPC and BNS sections' },
                  { label: 'AI Decision Support System', link: '/outcome-predictor', icon: '🧠', desc: 'ML prediction for your cases' },
                  { label: 'Contract Analyzer', link: '/contract-analyzer', icon: '📝', desc: 'Analyze contracts for risky clauses' },
                  { label: 'Landmark Case Reference', link: '/case-reference', icon: '🏛️', desc: '8 major SC landmark judgments' },
                  { label: 'Judge Decision Analyzer', link: '/judge-analyzer', icon: '⚖️', desc: 'Judge stats, bail rates, verdicts' },
                ].map(t => (
                  <Link key={t.link} to={t.link} style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', textDecoration: 'none' }}>
                    <span style={{ fontSize: '1.25rem' }}>{t.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{t.label}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{t.desc}</div>
                    </div>
                    <ChevronRight size={16} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <LogTimeModal 
        isOpen={showLogTimeModal} 
        onClose={() => setShowLogTimeModal(false)} 
        onSuccess={() => alert('Time logged successfully!')} 
      />
    </div>
  );
}
