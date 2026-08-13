import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Users, Briefcase, DollarSign, Calendar, FileText,
  Bell, TrendingUp, TrendingDown, Clock, AlertCircle, Plus,
  ChevronRight, Phone, Mail, Star, CheckCircle, XCircle,
  BarChart2, PieChart, Search, Filter, Download, Send, ArrowLeft
} from 'lucide-react';
import { lawFirmData } from '../data/dashboard_data';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import {
  onFirmRequests,
  acceptFirmRequest,
  denyFirmRequest,
  onFirmMembers,
  assignCaseToLawyer,
  onTasks,
  onTimeLogs,
  onLawyerCases
} from '../firebase/collections';

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const statusConfig = {
  Pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Pending' },
  Paid: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Paid' },
  Overdue: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: 'Overdue' },
};

const tabs = ['Overview', 'Cases & Hearings', 'Clients', 'Team', 'Billing', 'Documents'];

export default function LawFirmDashboard() {
  const { user } = useAuth();
  const { cases, timeLogs, clients, notifications } = useGlobalState();
  const [active, setActive] = useState('Overview');
  const d = lawFirmData;

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());

  const [pendingRequests, setPendingRequests] = useState([]);
  const [firmMembers, setFirmMembers] = useState(isDemo ? d.team : []);
  const [selectedMember, setSelectedMember] = useState(null);
  
  const [selectedMemberCases, setSelectedMemberCases] = useState([]);
  const [selectedMemberTasks, setSelectedMemberTasks] = useState([]);
  const [selectedMemberTimeLogs, setSelectedMemberTimeLogs] = useState([]);
  const [assigningCaseId, setAssigningCaseId] = useState('');

  // 1. Listen to pendingRequests
  useEffect(() => {
    if (isDemo || !user?.id) return;
    const unsub = onFirmRequests(user.id, (reqs) => {
      setPendingRequests(reqs || []);
    });
    return () => {
      if (unsub) unsub();
    };
  }, [user?.id, isDemo]);

  // 2. Listen to firmMembers
  useEffect(() => {
    if (isDemo || !user?.id) {
      setFirmMembers(d.team || []);
      return;
    }
    const unsub = onFirmMembers(user.id, (mbs) => {
      setFirmMembers(mbs || []);
    });
    return () => {
      if (unsub) unsub();
    };
  }, [user?.id, isDemo]);

  // 3. Listen to selected member's activities
  useEffect(() => {
    if (!selectedMember || isDemo) {
      setSelectedMemberCases([]);
      setSelectedMemberTasks([]);
      setSelectedMemberTimeLogs([]);
      return;
    }

    const unsubCases = onLawyerCases(selectedMember.id, (c) => setSelectedMemberCases(c || []));
    const unsubTasks = onTasks(selectedMember.id, (t) => setSelectedMemberTasks(t || []));
    const unsubLogs = onTimeLogs(selectedMember.id, (l) => setSelectedMemberTimeLogs(l || []));

    return () => {
      if (unsubCases) unsubCases();
      if (unsubTasks) unsubTasks();
      if (unsubLogs) unsubLogs();
    };
  }, [selectedMember, isDemo]);

  const handleAcceptRequest = async (req) => {
    try {
      await acceptFirmRequest(req.id, req.lawyerId, user.id, user.name || 'Law Firm', req.lawyerName);
      alert('Request accepted successfully.');
    } catch (e) {
      alert(`Error accepting request: ${e.message}`);
    }
  };

  const handleDenyRequest = async (req) => {
    try {
      await denyFirmRequest(req.id, req.lawyerId, user.name || 'Law Firm');
      alert('Request declined.');
    } catch (e) {
      alert(`Error denying request: ${e.message}`);
    }
  };

  const handleAssignCase = async () => {
    if (!assigningCaseId || !selectedMember) return;
    const caseObj = cases.find(c => c.id === assigningCaseId);
    if (!caseObj) return;

    try {
      await assignCaseToLawyer(caseObj.citizenId, caseObj.id, selectedMember.id, selectedMember.name, user.name);
      alert(`Case successfully assigned to ${selectedMember.name}!`);
      setAssigningCaseId('');
    } catch (e) {
      alert(`Error assigning case: ${e.message}`);
    }
  };

  const totalRevenue = isDemo ? d.revenue.thisMonth : (timeLogs.reduce((acc, log) => acc + log.billing, 0) || 0);
  const activeCasesCount = isDemo ? d.activeCases : cases.length;
  const upcomingHearingsList = cases.filter(c => c.nextHearing && c.nextHearing !== 'Not Scheduled');

  const hearings = isDemo ? d.upcomingHearings : upcomingHearingsList;
  const firmCases = isDemo ? d.upcomingHearings : cases;
  const firmClients = isDemo ? d.clients : clients;
  const teamList = firmMembers;
  const invoicesList = isDemo ? d.invoices : [];
  const documentsList = isDemo ? d.documents : [];
  const notificationsList = isDemo ? d.notifications : notifications;
  
  const revenueGrowth = isDemo ? ((d.revenue.thisMonth - d.revenue.lastMonth) / d.revenue.lastMonth * 100).toFixed(1) : '0';

  const barData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Revenue (₹ Lakh)',
      data: isDemo ? [15.2, 16.8, 17.1, 18.4, 16.5, 18.4] : [0, 0, 0, 0, 0, 0],
      backgroundColor: '#0d9488',
      borderRadius: 6,
    }]
  };

  const donutData = {
    labels: isDemo ? d.casesByType.map(c => c.type) : ['Civil', 'Criminal', 'Corporate', 'Family'],
    datasets: [{
      data: isDemo ? d.casesByType.map(c => c.count) : [
        cases.filter(c => c.type === 'Civil').length,
        cases.filter(c => c.type === 'Criminal').length,
        cases.filter(c => c.type === 'Corporate').length,
        cases.filter(c => c.type === 'Family').length,
      ],
      backgroundColor: ['#0d9488', '#7c3aed', '#f59e0b', '#ef4444'],
      borderWidth: 0,
    }]
  };

  return (
    <div className="page-container animate-fadeIn">
      {/* Firm Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <div style={{ width: 64, height: 64, borderRadius: '1rem', background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', flexShrink: 0 }}>
          ⚖️
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>{isDemo ? d.name : (user?.name || 'My Law Firm')}</h1>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.375rem', flexWrap: 'wrap' }}>
            <span className="badge badge-primary">Law Firm</span>
            <span className="badge badge-gray">Reg: {isDemo ? d.regNo : (user?.firmRegNumber || 'N/A')}</span>
            <span className="badge badge-gray">{isDemo ? d.location : (user?.location || 'India')}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.625rem' }}>
          <button id="firm-add-case" className="btn btn-primary btn-sm" onClick={() => alert("Feature coming soon")}><Plus size={14} /> New Case</button>
          <button id="firm-add-client" className="btn btn-secondary btn-sm" onClick={() => alert("Feature coming soon")}><Plus size={14} /> New Client</button>
        </div>
      </div>

      {/* Notifications */}
      {notificationsList.filter(n => n.type === 'urgent').map(n => (
        <div key={n.id} className="alert alert-danger mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <AlertCircle size={18} color="var(--color-danger)" style={{ flexShrink: 0 }} />
          <p style={{ margin: 0, flex: 1, fontSize: '0.875rem' }}>{n.message}</p>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>{n.time}</span>
        </div>
      ))}

      {/* Tabs */}
      <div className="tabs mb-6">
        {tabs.map(t => (
          <button key={t} id={`firm-tab-${t.replace(/ /g, '-')}`} className={`tab ${active === t ? 'active' : ''}`} onClick={() => setActive(t)}>{t}</button>
        ))}
      </div>

      {/* ═══ OVERVIEW TAB ═══ */}
      {active === 'Overview' && (
        <div className="animate-fadeIn">
          {/* KPI Cards */}
          <div className="grid-4 mb-6">
            {[
              { icon: Briefcase, label: 'Active Cases', value: activeCasesCount, sub: `${cases.length} total`, color: '#0d9488' },
              { icon: Users, label: 'Team Members', value: teamList.length, sub: `${firmClients.length} clients`, color: '#7c3aed' },
              { icon: DollarSign, label: 'Total Revenue', value: `₹${(totalRevenue / 1000).toFixed(1)}K`, sub: 'From Time Logs', color: '#10b981', trend: 1 },
              { icon: Clock, label: 'Upcoming Hearings', value: upcomingHearingsList.length, sub: 'Scheduled', color: '#f59e0b' },
            ].map((s, i) => (
              <div key={i} id={`firm-kpi-${i}`} className="stat-card">
                <div className="stat-icon" style={{ background: `${s.color}20` }}><s.icon size={20} color={s.color} /></div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div style={{ fontSize: '0.75rem', color: s.trend > 0 ? '#10b981' : s.trend < 0 ? '#ef4444' : 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {s.trend > 0 ? '↑' : s.trend < 0 ? '↓' : ''} {s.sub}
                </div>
              </div>
            ))}
          </div>

          <div className="grid-3 mb-6">
            {/* Revenue Chart */}
            <div className="card" style={{ gridColumn: 'span 2' }}>
              <h4 style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BarChart2 size={16} color="#0d9488" /> Monthly Revenue Trend — FY 2026
              </h4>
              <Bar data={barData} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { callback: v => `₹${v}L` } } } }} />
            </div>
            {/* Case Distribution */}
            <div className="card">
              <h4 style={{ marginBottom: '1.25rem', textAlign: 'center' }}>Cases by Type</h4>
              <Doughnut data={donutData} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '60%' }} />
            </div>
          </div>

          {/* Today's Hearings */}
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h4 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={16} color="#0d9488" /> Upcoming Hearings
              </h4>
              <button className="btn btn-ghost btn-sm" onClick={() => alert("Feature coming soon")}>View All <ChevronRight size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {hearings.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No upcoming hearings scheduled.
                </div>
              ) : (
                hearings.map(h => (
                  <div key={h.id || h.srNo} id={`firm-hearing-${h.id || h.srNo}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'linear-gradient(135deg, #0d9488, #14b8a6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.7rem', fontWeight: 800, textAlign: 'center', lineHeight: 1.2, flexShrink: 0 }}>
                      {h.date || h.nextHearing ? new Date(h.date || h.nextHearing).getDate() : 'TBD'}<br />{h.date || h.nextHearing ? new Date(h.date || h.nextHearing).toLocaleString('en', { month: 'short' }) : '...'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.case || h.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{h.court} • {h.time || '10:30 AM'}</div>
                    </div>
                    <span className="badge badge-primary" style={{ fontSize: '0.65rem', flexShrink: 0 }}>{h.type}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--teal-600)', fontWeight: 600, flexShrink: 0 }}>{h.lawyerId || h.lawyer ? 'Lawyer Assigned' : 'Unassigned'}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ═══ CASES & HEARINGS TAB ═══ */}
      {active === 'Cases & Hearings' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} className="search-icon" />
              <input className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search cases..." />
            </div>
            <select className="form-select" style={{ maxWidth: 160 }}><option>All Types</option><option>Civil</option><option>Criminal</option><option>Corporate</option></select>
            <select className="form-select" style={{ maxWidth: 160 }}><option>All Lawyers</option>{teamList.map(t => <option key={t.id}>{t.name}</option>)}</select>
            <button className="btn btn-secondary btn-sm" onClick={() => alert("Feature coming soon")}><Download size={14} /> Export</button>
          </div>
          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-light)' }}>
                  {['Case', 'Client', 'Court', 'Stage', 'Next Hearing', 'Lawyer', 'Priority'].map(h => (
                    <th key={h} style={{ padding: '0.75rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {firmCases.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                      No active cases found.
                    </td>
                  </tr>
                ) : (
                  firmCases.map((h, i) => (
                    <tr key={h.id || h.srNo} style={{ borderBottom: '1px solid var(--border-light)' }}>
                      <td style={{ padding: '0.875rem' }}>
                        <div style={{ fontWeight: 600 }}>{h.title || h.case}</div>
                      </td>
                      <td style={{ padding: '0.875rem', color: 'var(--text-muted)' }}>{h.clientEmail || (firmClients[i % (firmClients.length || 1)]?.name) || '—'}</td>
                      <td style={{ padding: '0.875rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{h.court}</td>
                      <td style={{ padding: '0.875rem' }}><span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{h.type}</span></td>
                      <td style={{ padding: '0.875rem', color: 'var(--teal-600)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.8rem' }}>{h.nextHearing || h.date || 'Not Scheduled'}</td>
                      <td style={{ padding: '0.875rem', fontSize: '0.8rem' }}>{h.lawyerId ? 'Lawyer Assigned' : (h.lawyer ? h.lawyer.split('.').pop().trim() : 'Unassigned')}</td>
                      <td style={{ padding: '0.875rem' }}>
                        <span className={`badge ${h.priority === 'high' || i < 2 ? 'badge-danger' : h.priority === 'medium' || i < 4 ? 'badge-warning' : 'badge-gray'}`} style={{ fontSize: '0.65rem' }}>
                          {h.priority === 'high' || i < 2 ? '🔴 High' : h.priority === 'medium' || i < 4 ? '🟡 Med' : '🟢 Low'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══ CLIENTS TAB ═══ */}
      {active === 'Clients' && (
        <div className="animate-fadeIn">
          <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {firmClients.length === 0 ? (
              <div className="card text-center" style={{ padding: '2rem', gridColumn: 'span 3', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                <Users size={32} color="var(--text-muted)" />
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.85rem' }}>No clients registered.</p>
              </div>
            ) : (
              firmClients.map(client => (
                <div key={client.id} id={`firm-client-${client.id}`} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1rem' }}>
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: client.type === 'Corporate' ? 'linear-gradient(135deg, #1d4ed8, #3b82f6)' : client.type === 'Government' ? 'linear-gradient(135deg, #0d9488, #14b8a6)' : 'linear-gradient(135deg, #7c3aed, #a78bfa)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', flexShrink: 0 }}>
                      {(client.name || '').split(' ').map(w => w[0]).slice(0, 2).join('')}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{client.name}</div>
                      <span className={`badge ${client.type === 'Corporate' ? 'badge-info' : client.type === 'Government' ? 'badge-success' : 'badge-gray'}`} style={{ fontSize: '0.6rem' }}>{client.type}</span>
                    </div>
                    <span className={`badge ${client.status === 'Active' ? 'badge-success' : 'badge-gray'}`} style={{ fontSize: '0.6rem' }}>{client.status}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 800, color: '#0d9488', fontSize: '1.25rem' }}>{client.cases || 0}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Cases</div>
                    </div>
                    <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 800, color: (client.outstanding || 0) > 0 ? '#ef4444' : '#10b981', fontSize: '1rem' }}>₹{((client.outstanding || 0) / 1000).toFixed(0)}K</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Outstanding</div>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>Client since: <strong>{client.since || '2025'}</strong></div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => alert("Feature coming soon")}><Mail size={12} /> Contact</button>
                    <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => alert("Feature coming soon")}><FileText size={12} /> New Invoice</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ═══ TEAM TAB ═══ */}
      {active === 'Team' && (
        <div className="animate-fadeIn">
          {selectedMember ? (
            <div className="animate-fadeIn">
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => setSelectedMember(null)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ArrowLeft size={16} /> Back to Team
                </button>
                <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Activities & Progress for {selectedMember.name}</h3>
              </div>

              <div className="grid-3 mb-6">
                <div className="card text-center">
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary-color)' }}>{selectedMemberCases.length}</div>
                  <div className="stat-label">Assigned Cases</div>
                </div>
                <div className="card text-center">
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: '#f59e0b' }}>{selectedMemberTasks.filter(t => !t.completed).length}</div>
                  <div className="stat-label">Pending Tasks</div>
                </div>
                <div className="card text-center">
                  <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10b981' }}>{selectedMemberTimeLogs.reduce((a, t) => a + (t.hours || 0), 0)}h</div>
                  <div className="stat-label">Total Logged Hours</div>
                </div>
              </div>

              {/* Case Assignment Panel */}
              <div className="card mb-6">
                <h4 className="mb-4">Assign Case to {selectedMember.name}</h4>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <select 
                    className="form-select" 
                    style={{ flex: 1, minWidth: 250 }} 
                    value={assigningCaseId} 
                    onChange={e => setAssigningCaseId(e.target.value)}
                  >
                    <option value="">-- Select a Case to Assign --</option>
                    {cases.filter(c => c.lawyerId !== selectedMember.id).map(c => (
                      <option key={c.id} value={c.id}>{c.title || c.case} ({c.id})</option>
                    ))}
                  </select>
                  <button 
                    className="btn btn-primary" 
                    onClick={handleAssignCase} 
                    disabled={!assigningCaseId}
                  >
                    Assign Case
                  </button>
                </div>
              </div>

              <div className="grid-2">
                {/* Active Cases */}
                <div className="card">
                  <h4 className="mb-4">Cases</h4>
                  {selectedMemberCases.length === 0 ? (
                    <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>No cases assigned.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {selectedMemberCases.map(c => (
                        <div key={c.id} style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.title || c.case}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Court: {c.court} • Stage: {c.stage}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Recent Time Logs */}
                <div className="card">
                  <h4 className="mb-4">Recent Time Logs</h4>
                  {selectedMemberTimeLogs.length === 0 ? (
                    <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>No time logs recorded.</div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {selectedMemberTimeLogs.slice(0, 5).map(l => (
                        <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem' }}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{l.task || 'Legal Work'}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.case} • {l.date}</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>₹{l.billing?.toLocaleString()}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.hours}h</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div>
              {/* Connection Requests */}
              {pendingRequests.length > 0 && (
                <div className="card mb-6" style={{ borderLeft: '4px solid var(--primary-color)' }}>
                  <h4 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    🔔 Pending Connection Requests ({pendingRequests.length})
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {pendingRequests.map(req => (
                      <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{req.lawyerName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.lawyerEmail}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-primary btn-sm" onClick={() => handleAcceptRequest(req)}>Accept</button>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleDenyRequest(req)}>Deny</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {teamList.length === 0 ? (
                <div className="card text-center" style={{ padding: '2.5rem', color: 'var(--text-muted)' }}>
                  <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                  <h3>No Active Team Members Connected</h3>
                  <p style={{ maxWidth: 450, margin: '0.5rem auto 1.5rem', fontSize: '0.85rem', lineHeight: 1.5 }}>
                    Share your unique Law Firm ID or email with your advocates. They can request to connect with you from their advocate console.
                  </p>
                  <div style={{ maxWidth: 400, margin: '0 auto', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left' }}>
                    <div style={{ fontSize: '0.8rem' }}>Your Firm ID (Copy & Share):</div>
                    <div style={{ background: 'var(--bg-overlay)', padding: '0.5rem', borderRadius: '0.375rem', fontFamily: 'monospace', fontSize: '0.85rem', userSelect: 'all', textAlign: 'center', fontWeight: 700 }}>
                      {user?.id}
                    </div>
                    <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Your Registered Email:</div>
                    <div style={{ background: 'var(--bg-overlay)', padding: '0.5rem', borderRadius: '0.375rem', fontFamily: 'monospace', fontSize: '0.85rem', textAlign: 'center', fontWeight: 700 }}>
                      {user?.email}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                  {teamList.map(member => (
                    <div key={member.id} id={`firm-member-${member.id}`} className="card hover-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => setSelectedMember(member)}>
                      <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #0d9488, #14b8a6)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', flexShrink: 0 }}>
                          {(member.name || 'L').split(' ').slice(-1).map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700 }}>{member.name}</div>
                          <span className="badge badge-primary" style={{ fontSize: '0.6rem', marginTop: '0.25rem' }}>{member.role || 'Associate'}</span>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>{member.specialization || 'Advocate & Legal Counsel'}</div>
                        </div>
                      </div>
                      {(member.experience || member.rating) && (
                        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${[member.experience, member.rating].filter(Boolean).length}, 1fr)`, gap: '0.5rem', marginBottom: '1rem' }}>
                          {member.experience && (
                            <div style={{ textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.5rem' }}>
                              <div style={{ fontWeight: 800, color: '#7c3aed', fontSize: '1rem' }}>{member.experience}yr</div>
                              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Experience</div>
                            </div>
                          )}
                          {member.rating && (
                            <div style={{ textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.5rem' }}>
                              <div style={{ fontWeight: 800, color: '#f59e0b', fontSize: '1rem' }}>{member.rating}</div>
                              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Rating</div>
                            </div>
                          )}
                        </div>
                      )}
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-ghost btn-sm w-full" style={{ justifyContent: 'center' }}>Review Activities</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ═══ BILLING TAB ═══ */}
      {active === 'Billing' && (
        <div className="animate-fadeIn">
          <div className="grid-3 mb-6">
            {[
              { label: 'Total Billed', value: `₹${(totalRevenue / 1000).toFixed(1)}K`, color: '#0d9488', sub: 'From all lawyers' },
              { label: 'Outstanding', value: `₹${(firmClients.reduce((a, c) => a + (c.outstanding || 0), 0) / 100000).toFixed(2)}L`, color: '#f59e0b', sub: 'Pending payment' },
              { label: 'Overdue', value: '₹95K', color: '#ef4444', sub: 'Immediate action needed' },
            ].map((s, i) => (
              <div key={i} className="stat-card text-center">
                <div style={{ fontSize: '2rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.sub}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h4 style={{ margin: 0 }}>Invoices</h4>
              <button id="firm-new-invoice" className="btn btn-primary btn-sm" onClick={() => alert("Feature coming soon")}><Plus size={14} /> Create Invoice</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {invoicesList.map(inv => {
                const cfg = statusConfig[inv.status];
                return (
                  <div key={inv.id} id={`invoice-${inv.id}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 150 }}>
                      <div style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.875rem' }}>{inv.id}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{inv.client}</div>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>₹{(inv.amount / 1000).toFixed(0)}K</div>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Due: {inv.due}</div>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '0.75rem', color: cfg?.color, background: cfg?.bg, padding: '0.25rem 0.75rem', borderRadius: '1rem' }}>{inv.status}</span>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => alert("Feature coming soon")}><Download size={14} /></button>
                      {inv.status !== 'Paid' && <button className="btn btn-primary btn-sm" onClick={() => alert("Feature coming soon")}><Send size={12} /> Send</button>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══ DOCUMENTS TAB ═══ */}
      {active === 'Documents' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} className="search-icon" />
              <input className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search document templates..." />
            </div>
            <button id="firm-upload-doc" className="btn btn-primary btn-sm" onClick={() => alert("Feature coming soon")}><Plus size={14} /> Upload Template</button>
          </div>
          <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
            {documentsList.map(doc => (
              <div key={doc.id} id={`firm-doc-${doc.id}`} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1rem' }}>
                <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={20} color="#3b82f6" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{doc.category} • Used {doc.lastUsed}</div>
                </div>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => alert("Feature coming soon")}><Download size={14} /></button>
              </div>
            ))}
            {/* Add more template placeholders */}
            {(isDemo ? ['Bail Application Format', 'Written Arguments Template', 'Interim Injunction Petition', 'Plaint Format (CPC Order VII)', 'Reply to Legal Notice'] : []).map(tmpl => (
              <div key={tmpl} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1rem', opacity: 0.6, border: '1px dashed var(--border-light)' }}>
                <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={20} color="var(--text-muted)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{tmpl}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Template</div>
                </div>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => alert("Feature coming soon")}><Download size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
