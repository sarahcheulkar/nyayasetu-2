import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Gavel, Calendar, FileText, BarChart2, List, CheckCircle,
  XCircle, Clock, AlertCircle, Search, Filter, Plus,
  Download, Printer, ChevronRight, Users, TrendingUp, Archive
} from 'lucide-react';
import { courtData } from '../data/dashboard_data';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const TABS = ['Cause List', 'Case Registry', 'Record Order', 'Statistics', 'Scheduling'];

const statusStyle = {
  Present:  { color: '#10b981', bg: 'rgba(16,185,129,0.1)'  },
  Awaited:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)'  },
  Absent:   { color: '#ef4444', bg: 'rgba(239,68,68,0.1)'   },
};

export default function CourtDashboard() {
  const { user } = useAuth();
  const { cases, updateCaseStatus } = useGlobalState();
  const location = useLocation();
  const [tab, setTab] = useState('Cause List');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get('tab');
    if (tabParam && TABS.includes(tabParam)) {
      setTab(tabParam);
    }
  }, [location.search]);
  const [orderForm, setOrderForm] = useState({ caseId: '', orderType: '', orderText: '', nextDate: '', bail: '' });
  const [orderSaved, setOrderSaved] = useState(false);
  const [orders, setOrders] = useState(courtData.recentOrders);
  const [search, setSearch] = useState('');
  const [isSmartScheduling, setIsSmartScheduling] = useState(false);
  const upd = (k, v) => setOrderForm(f => ({ ...f, [k]: v }));
  const d = courtData;

  const todayHearingsList = cases.filter(c => c.nextHearing === new Date().toISOString().split('T')[0]);
  
  const filteredCauseList = cases.filter(c =>
    !search || c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.id?.toLowerCase().includes(search.toLowerCase())
  );

  const saveOrder = async () => {
    if (!orderForm.caseId || !orderForm.orderText) return;
    
    try {
      await updateCaseStatus(orderForm.caseId, {
        stage: orderForm.orderType || 'Order Recorded',
        nextHearing: orderForm.nextDate || 'Not Scheduled',
        status: orderForm.orderType?.includes('Judgment') || orderForm.orderType?.includes('Decree') || orderForm.orderType?.includes('Acquittal') || orderForm.orderType?.includes('Conviction') ? 'Disposed' : 'Active'
      });

      const newOrder = {
        id: orders.length + 1,
        caseNo: orderForm.caseId,
        order: orderForm.orderText,
        date: new Date().toISOString().split('T')[0],
        type: orderForm.orderType || 'Court Order',
      };
      setOrders([newOrder, ...orders]);
      setOrderSaved(true);
      setOrderForm({ caseId: '', orderType: '', orderText: '', nextDate: '', bail: '' });
      setTimeout(() => setOrderSaved(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Failed to record order.');
    }
  };

  const handleSmartSchedule = () => {
    setIsSmartScheduling(true);
    // Simulate AI scheduling logic based on court load and case priority
    setTimeout(() => {
      const nextWeek = new Date();
      nextWeek.setDate(nextWeek.getDate() + Math.floor(Math.random() * 14) + 7);
      document.getElementById('schedule-date').value = nextWeek.toISOString().split('T')[0];
      document.getElementById('schedule-time').value = '10:30';
      alert(`AI Smart Scheduler recommended: ${nextWeek.toISOString().split('T')[0]} at 10:30 AM based on court docket load.`);
      setIsSmartScheduling(false);
    }, 1200);
  };

  const disposalData = {
    labels: ['Disposed', 'Pending'],
    datasets: [{ data: [d.disposed, d.pending], backgroundColor: ['#10b981', '#f59e0b'], borderWidth: 0 }]
  };

  const pendingBarData = {
    labels: d.pendingByType.map(p => p.type.split('—')[0].trim()),
    datasets: [
      { label: 'Total Pending', data: d.pendingByType.map(p => p.count), backgroundColor: '#0d9488', borderRadius: 4 },
      { label: 'Over 3 Years',  data: d.pendingByType.map(p => p.old),   backgroundColor: '#ef4444', borderRadius: 4 },
    ]
  };

  return (
    <div className="page-container animate-fadeIn">
      {/* Court Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '2rem', flexWrap: 'wrap', padding: '1.5rem', background: 'linear-gradient(135deg, rgba(180,83,9,0.1), rgba(13,148,136,0.05))', borderRadius: '1.25rem', border: '1px solid rgba(180,83,9,0.2)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '1rem', background: 'linear-gradient(135deg, #b45309, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', flexShrink: 0 }}>⚖️</div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '1.4rem', margin: 0 }}>{user?.courtName || d.courtName}</h1>
          <div style={{ display: 'flex', gap: '0.625rem', marginTop: '0.375rem', flexWrap: 'wrap' }}>
            <span className="badge badge-warning">{user?.designation || d.judge}</span>
            <span className="badge badge-gray">{user?.courtNo || d.courtNo}</span>
            <span className="badge badge-gray">{user?.district || d.district}, {user?.state || 'Maharashtra'}</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>Employee ID: {user?.employeeId || 'MH-COURTS-SR-2019-0441'}</div>
        </div>
        <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ textAlign: 'center', padding: '0.625rem 1rem', background: 'rgba(180,83,9,0.1)', borderRadius: '0.75rem', border: '1px solid rgba(180,83,9,0.2)' }}>
            <div style={{ fontWeight: 800, fontSize: '1.5rem', color: '#b45309' }}>{todayHearingsList.length > 0 ? todayHearingsList.length : d.todayHearings}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Today's Hearings</div>
          </div>
          <button id="court-print-causelist" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Print Cause List
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid-4 mb-6">
        {[
          { icon: Archive,     label: 'Total Cases',    value: d.totalCases.toLocaleString(), color: '#b45309' },
          { icon: CheckCircle, label: 'Disposed',       value: d.disposed.toLocaleString(),   color: '#10b981' },
          { icon: Clock,       label: 'Pending',        value: d.pending.toLocaleString(),     color: '#ef4444' },
          { icon: TrendingUp,  label: 'Disposal Rate',  value: `${Math.round(d.disposed / d.totalCases * 100)}%`, color: '#0d9488' },
        ].map((s, i) => (
          <div key={i} id={`court-kpi-${i}`} className="stat-card">
            <div className="stat-icon" style={{ background: `${s.color}20` }}><s.icon size={20} color={s.color} /></div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs mb-6" style={{ overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t} id={`court-tab-${t.replace(/ /g, '-')}`} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {/* ═══ CAUSE LIST TAB ═══ */}
      {tab === 'Cause List' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              📅 {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} className="search-icon" />
              <input className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search cause list..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <button id="court-download-causelist" className="btn btn-secondary btn-sm" onClick={() => alert("Feature coming soon")}><Download size={14} /> Download PDF</button>
          </div>

          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '2px solid var(--border-light)' }}>
                  {['Sr.No.', 'Case Number', 'Case Title', 'Type', 'Time', 'Stage', 'Counsel (For / Against)', 'Party Status'].map(h => (
                    <th key={h} style={{ padding: '0.875rem 0.75rem', textAlign: 'left', fontWeight: 700, fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(filteredCauseList.length > 0 ? filteredCauseList : d.causeList).map((item, i) => {
                  const statusVal = item.status || 'Active';
                  const s = statusStyle[statusVal] || statusStyle.Awaited;
                  return (
                    <tr key={item.id || item.srNo} style={{ borderBottom: '1px solid var(--border-light)', background: i % 2 === 0 ? 'transparent' : 'rgba(13,148,136,0.02)' }}>
                      <td style={{ padding: '0.875rem 0.75rem', fontWeight: 700, color: '#b45309' }}>{item.srNo || (i + 1)}</td>
                      <td style={{ padding: '0.875rem 0.75rem', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--teal-600)', fontWeight: 600 }}>{item.id || item.caseNo}</td>
                      <td style={{ padding: '0.875rem 0.75rem', fontWeight: 600, maxWidth: 200 }}>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</div>
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem' }}>
                        <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{item.type}</span>
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem', fontWeight: 700, fontFamily: 'monospace', fontSize: '0.8rem', color: '#b45309' }}>{item.time || '10:30 AM'}</td>
                      <td style={{ padding: '0.875rem 0.75rem' }}>
                        <span style={{ fontSize: '0.72rem', background: 'rgba(13,148,136,0.1)', color: 'var(--teal-600)', padding: '0.15rem 0.5rem', borderRadius: '0.375rem', fontWeight: 600 }}>{item.stage}</span>
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        <div>{item.clientEmail || (item.counsel ? item.counsel[0] : 'Party A')}</div>
                        <div style={{ color: 'var(--color-danger)' }}>vs {item.lawyerId ? 'Lawyer Assigned' : (item.counsel ? item.counsel[1] : 'Party B')}</div>
                      </td>
                      <td style={{ padding: '0.875rem 0.75rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.75rem', color: s.color, background: s.bg, padding: '0.2rem 0.625rem', borderRadius: '1rem' }}>{statusVal}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══ CASE REGISTRY TAB ═══ */}
      {tab === 'Case Registry' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} className="search-icon" />
              <input className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search by case number or title..." />
            </div>
            <select className="form-select" style={{ maxWidth: 160 }}><option>All Types</option><option>Criminal</option><option>Civil</option><option>DV Act</option><option>Bail</option></select>
            <select className="form-select" style={{ maxWidth: 180 }}><option>All Stages</option><option>Evidence Recording</option><option>Arguments</option><option>PE</option><option>Mediation</option></select>
            <button id="court-new-filing" className="btn btn-primary btn-sm" onClick={() => alert("Feature coming soon")}><Plus size={14} /> New Case Filing</button>
          </div>

          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '2px solid var(--border-light)' }}>
                  {['Case Number', 'Title', 'Filing Date', 'Type', 'Current Stage', 'Accused', 'Sections', 'Last Date', 'Next Date'].map(h => (
                    <th key={h} style={{ padding: '0.875rem 0.75rem', textAlign: 'left', fontWeight: 700, fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.caseRegistry.map((c, i) => (
                  <tr key={c.caseNo} style={{ borderBottom: '1px solid var(--border-light)', background: i % 2 === 0 ? 'transparent' : 'rgba(13,148,136,0.02)' }}>
                    <td style={{ padding: '0.875rem 0.75rem', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--teal-600)', fontWeight: 700 }}>{c.caseNo}</td>
                    <td style={{ padding: '0.875rem 0.75rem', fontWeight: 600, maxWidth: 180 }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                    </td>
                    <td style={{ padding: '0.875rem 0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.filed}</td>
                    <td style={{ padding: '0.875rem 0.75rem' }}><span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{c.type}</span></td>
                    <td style={{ padding: '0.875rem 0.75rem' }}><span style={{ fontSize: '0.72rem', background: 'rgba(13,148,136,0.1)', color: 'var(--teal-600)', padding: '0.15rem 0.5rem', borderRadius: '0.375rem', fontWeight: 600 }}>{c.stage}</span></td>
                    <td style={{ padding: '0.875rem 0.75rem', fontSize: '0.8rem' }}>{c.accused}</td>
                    <td style={{ padding: '0.875rem 0.75rem' }}><span className="badge badge-gray" style={{ fontSize: '0.6rem' }}>{c.sections}</span></td>
                    <td style={{ padding: '0.875rem 0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.lastDate}</td>
                    <td style={{ padding: '0.875rem 0.75rem', fontWeight: 700, color: '#b45309', fontFamily: 'monospace', fontSize: '0.8rem' }}>{c.nextDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Filing Intake Form */}
          <div className="card" style={{ marginTop: '1.5rem' }}>
            <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus size={16} color="#b45309" /> New Case Filing Intake
            </h4>
            <div className="grid-3">
              {[
                ['Case Title', 'Enter case title...', 'caseTitle'],
                ['Case Type', 'Criminal / Civil / DV Act', 'caseType'],
                ['Accused Name(s)', 'Full name(s) of accused', 'accusedName'],
                ['Sections', 'BNS 101, 34, etc.', 'sections'],
                ['Complainant', 'Complainant / Petitioner', 'complainant'],
                ['Advocate', 'Advocate for accused', 'advocate'],
              ].map(([label, ph, key]) => (
                <div key={key} className="form-group">
                  <label className="form-label">{label}</label>
                  <input id={`registry-${key}`} className="form-input" placeholder={ph} />
                </div>
              ))}
            </div>
            <button id="court-register-case" className="btn btn-primary mt-4" onClick={() => alert("Feature coming soon")}><Plus size={16} /> Register New Case</button>
          </div>
        </div>
      )}

      {/* ═══ RECORD ORDER TAB ═══ */}
      {tab === 'Record Order' && (
        <div className="animate-fadeIn">
          <div className="grid-2">
            {/* Order Form */}
            <div className="card">
              <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={16} color="#b45309" /> Record Court Order / Judgment
              </h4>
              {orderSaved && (
                <div className="alert alert-success mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <CheckCircle size={16} color="var(--color-success)" />
                  <span>Order recorded successfully!</span>
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Case</label>
                  <select id="order-caseno" className="form-select" value={orderForm.caseId} onChange={e => upd('caseId', e.target.value)}>
                    <option value="">Select a case...</option>
                    {cases.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Order Type</label>
                  <select id="order-type" className="form-select" value={orderForm.orderType} onChange={e => upd('orderType', e.target.value)}>
                    <option value="">Select order type...</option>
                    <option>Bail Order — Granted</option>
                    <option>Bail Order — Rejected</option>
                    <option>Anticipatory Bail — Granted</option>
                    <option>Anticipatory Bail — Rejected</option>
                    <option>Charge Framing Order</option>
                    <option>Conviction Order</option>
                    <option>Acquittal Order</option>
                    <option>Civil Decree — Passed</option>
                    <option>Civil Decree — Dismissed</option>
                    <option>Interim Injunction</option>
                    <option>Adjournment Order</option>
                    <option>Warrant Issued</option>
                    <option>Summons Issued</option>
                    <option>Final Judgment</option>
                    <option>Order on Application</option>
                  </select>
                </div>

                {(orderForm.orderType?.includes('Bail') || orderForm.orderType?.includes('bail')) && (
                  <div className="form-group animate-slideDown">
                    <label className="form-label">Bail Conditions (if granted)</label>
                    <input id="order-bail" className="form-input"
                      placeholder="e.g. ₹50,000 surety, passport surrender, weekly reporting"
                      value={orderForm.bail} onChange={e => upd('bail', e.target.value)} />
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Order Text</label>
                  <textarea id="order-text" className="form-textarea" style={{ minHeight: 150 }}
                    placeholder="Record the complete court order here..."
                    value={orderForm.orderText} onChange={e => upd('orderText', e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Next Date of Hearing</label>
                  <input id="order-nextdate" type="date" className="form-input"
                    value={orderForm.nextDate} onChange={e => upd('nextDate', e.target.value)} />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button id="court-save-order" className="btn btn-primary" onClick={saveOrder}
                    disabled={!orderForm.caseNo || !orderForm.orderText} style={{ flex: 1, justifyContent: 'center' }}>
                    <CheckCircle size={16} /> Save Order
                  </button>
                  <button className="btn btn-secondary" onClick={() => window.print()}><Printer size={16} /></button>
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div>
              <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Archive size={16} color="#b45309" /> Recent Orders / Judgments
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {orders.map(order => (
                  <div key={order.id} id={`court-order-${order.id}`} className="card" style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--teal-600)', fontWeight: 700 }}>{order.caseNo}</span>
                      <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>{order.type}</span>
                      <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{order.date}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.6 }}>{order.order}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══ STATISTICS TAB ═══ */}
      {tab === 'Statistics' && (
        <div className="animate-fadeIn">
          <div className="grid-4 mb-6">
            {[
              { label: 'Avg Disposal Days', value: d.stats.avgDisposalDays, color: '#b45309', unit: 'days' },
              { label: 'Bail Grant Rate',   value: `${d.stats.bailGrantRate}%`, color: '#10b981', unit: '' },
              { label: 'Conviction Rate',   value: `${d.stats.convictionRate}%`, color: '#7c3aed', unit: '' },
              { label: 'Pending > 3 Years', value: d.stats.pendingOver3Years, color: '#ef4444', unit: 'cases' },
            ].map((s, i) => (
              <div key={i} className="stat-card text-center" id={`court-stat-${i}`}>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
                {s.unit && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{s.unit}</div>}
              </div>
            ))}
          </div>
          <div className="grid-2 mb-6">
            <div className="card">
              <h4 className="mb-4" style={{ textAlign: 'center' }}>Case Disposal Status</h4>
              <Doughnut data={disposalData} options={{ plugins: { legend: { position: 'bottom' } }, cutout: '62%' }} />
              <div style={{ textAlign: 'center', marginTop: '0.75rem' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#10b981' }}>{Math.round(d.disposed / d.totalCases * 100)}%</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Disposal Rate</div>
              </div>
            </div>
            <div className="card">
              <h4 className="mb-4">Pending Cases by Category</h4>
              <Bar data={pendingBarData} options={{ responsive: true, plugins: { legend: { position: 'top' } }, scales: { y: { beginAtZero: true } } }} />
            </div>
          </div>
          <div className="card">
            <h4 className="mb-4">Pending Cases Breakdown</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              {d.pendingByType.map((p, i) => (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.375rem' }}>
                    <span>{p.type}</span>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <span style={{ color: '#ef4444', fontSize: '0.78rem' }}>Over 3yr: {p.old}</span>
                      <strong>{p.count} pending</strong>
                    </div>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(p.count / 112) * 100}%` }} />
                    <div style={{ position: 'absolute', height: '100%', background: '#ef4444', width: `${(p.old / 112) * 100}%`, borderRadius: '9999px', opacity: 0.5 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══ SCHEDULING TAB ═══ */}
      {tab === 'Scheduling' && (
        <div className="animate-fadeIn">
          <div className="grid-2">
            <div className="card">
              <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Calendar size={16} color="#b45309" /> Schedule New Hearing
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  ['Case Number', 'text', 'schedule-caseno', 'e.g. Sessions Case 145/2025'],
                  ['Hearing Date', 'date', 'schedule-date', ''],
                  ['Hearing Time', 'time', 'schedule-time', ''],
                ].map(([label, type, id, ph]) => (
                  <div key={id} className="form-group">
                    <label className="form-label">{label}</label>
                    <input id={id} type={type} className="form-input" placeholder={ph} />
                  </div>
                ))}
                <div className="form-group">
                  <label className="form-label">Purpose / Stage</label>
                  <select id="schedule-stage" className="form-select">
                    <option>Evidence Recording</option>
                    <option>Arguments</option>
                    <option>Bail Hearing</option>
                    <option>Charge Framing</option>
                    <option>PE (Preliminary Evidence)</option>
                    <option>Final Judgment</option>
                    <option>Mediation</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Notice to Parties (optional)</label>
                  <select id="schedule-notice" className="form-select">
                    <option>Both parties</option>
                    <option>Accused only</option>
                    <option>Complainant only</option>
                    <option>No notice required</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button id="court-schedule-btn" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => alert("Feature coming soon")}>
                    <Calendar size={16} /> Schedule Hearing
                  </button>
                  <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center', background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: 'white', border: 'none' }} onClick={handleSmartSchedule} disabled={isSmartScheduling}>
                    <Calendar size={16} /> {isSmartScheduling ? 'Calculating...' : 'Smart Schedule (AI)'}
                  </button>
                </div>
              </div>
            </div>
            <div className="card">
              <h4 className="mb-4">Generate Documents</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  ['📋', 'Daily Cause List', 'Auto-generated for today\'s hearings', 'Generate'],
                  ['📜', 'Summons', 'Issue summons to parties/witnesses', 'Issue'],
                  ['⚠️', 'Arrest Warrant', 'Issue warrant of arrest (non-bailable)', 'Issue'],
                  ['📨', 'Bailable Warrant', 'Issue bailable warrant', 'Issue'],
                  ['📄', 'Case Transfer Order', 'Transfer case to another court', 'Draft'],
                  ['🔖', 'Completion Certificate', 'Case disposal certificate', 'Generate'],
                ].map(([em, title, desc, action]) => (
                  <button key={title} id={`court-doc-${title.replace(/\s/g, '-')}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-sans)', textAlign: 'left', transition: 'all 0.2s' }}
                    onClick={() => alert("Feature coming soon")}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-overlay)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-secondary)'}>
                    <span style={{ fontSize: '1.5rem' }}>{em}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{desc}</div>
                    </div>
                    <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{action}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
