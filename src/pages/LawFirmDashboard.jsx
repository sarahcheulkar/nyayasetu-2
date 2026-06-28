import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2, Users, Briefcase, DollarSign, Calendar, FileText,
  Bell, TrendingUp, TrendingDown, Clock, AlertCircle, Plus,
  ChevronRight, Phone, Mail, Star, CheckCircle, XCircle,
  BarChart2, PieChart, Search, Filter, Download, Send
} from 'lucide-react';
import { lawFirmData } from '../data/dashboard_data';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { useAction } from '../context/ActionContext';

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const statusConfig = {
  Pending: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: 'Pending' },
  Paid: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Paid' },
  Overdue: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: 'Overdue' },
};

const tabs = ['Overview', 'Cases & Hearings', 'Clients', 'Team', 'Billing', 'Documents'];

export default function LawFirmDashboard() {
  const { openModal, showToast } = useAction();
  const [active, setActive] = useState('Overview');
  const d = lawFirmData;
  const revenueGrowth = ((d.revenue.thisMonth - d.revenue.lastMonth) / d.revenue.lastMonth * 100).toFixed(1);

  const barData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Revenue (₹ Lakh)',
      data: [15.2, 16.8, 17.1, 18.4, 16.5, 18.4],
      backgroundColor: '#0d9488',
      borderRadius: 6,
    }]
  };

  const donutData = {
    labels: d.casesByType.map(c => c.type),
    datasets: [{
      data: d.casesByType.map(c => c.count),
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
          <h1 style={{ fontSize: '1.5rem', margin: 0 }}>{d.name}</h1>
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.375rem', flexWrap: 'wrap' }}>
            <span className="badge badge-primary">Law Firm</span>
            <span className="badge badge-gray">Reg: {d.regNo}</span>
            <span className="badge badge-gray">{d.location}</span>
            <span className="badge badge-success">Est. {d.founded}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.625rem' }}>
          <button id="firm-add-case" className="btn btn-primary btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Plus size={14} /> New Case</button>
          <button id="firm-add-client" className="btn btn-secondary btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Plus size={14} /> New Client</button>
        </div>
      </div>

      {/* Notifications */}
      {d.notifications.filter(n => n.type === 'urgent').map(n => (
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
              { icon: Briefcase, label: 'Active Cases', value: d.activeCases, sub: `${d.totalCases} total`, color: '#0d9488' },
              { icon: Users, label: 'Team Members', value: d.totalLawyers, sub: `${d.clients.length} clients`, color: '#7c3aed' },
              { icon: DollarSign, label: 'This Month Revenue', value: `₹${(d.revenue.thisMonth / 100000).toFixed(1)}L`, sub: revenueGrowth > 0 ? `+${revenueGrowth}% vs last month` : `${revenueGrowth}% vs last month`, color: '#10b981', trend: revenueGrowth },
              { icon: AlertCircle, label: 'Revenue Leakage', value: `₹2.4L`, sub: 'Unbilled hours detected', color: '#ef4444' }, // REVENUE LEAKAGE ALERT
            ].map((s, i) => (
              <div key={i} id={`firm-kpi-${i}`} className="stat-card">
                <div className="stat-icon" style={{ background: `${s.color}20` }}><s.icon size={20} color={s.color} /></div>
                <div className="stat-value" style={{ color: s.color === '#ef4444' ? s.color : 'inherit' }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div style={{ fontSize: '0.75rem', color: s.color === '#ef4444' ? s.color : (s.trend > 0 ? '#10b981' : s.trend < 0 ? '#ef4444' : 'var(--text-muted)'), marginTop: '0.25rem' }}>
                  {s.trend > 0 ? '↑' : s.trend < 0 ? '↓' : ''} {s.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Firm Success vs National Average */}
          <div style={{ padding: '1rem', background: 'var(--bg-card)', borderRadius: '1rem', border: '1px solid var(--border-light)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={24} color="#10b981" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>Firm Success vs. National Average</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Your firm's civil case disposal rate is <strong>24% faster</strong> than the national average. Keep it up!</div>
            </div>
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
              <button className="btn btn-ghost btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}>View All <ChevronRight size={14} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {d.upcomingHearings.map(h => (
                <div key={h.id} id={`firm-hearing-${h.id}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', flexWrap: 'wrap' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'linear-gradient(135deg, #0d9488, #14b8a6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.7rem', fontWeight: 800, textAlign: 'center', lineHeight: 1.2, flexShrink: 0 }}>
                    {new Date(h.date).getDate()}<br />{new Date(h.date).toLocaleString('en', { month: 'short' })}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{h.case}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{h.court} • {h.time}</div>
                  </div>
                  <span className="badge badge-primary" style={{ fontSize: '0.65rem', flexShrink: 0 }}>{h.type}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--teal-600)', fontWeight: 600, flexShrink: 0 }}>{h.lawyer.split('.').pop().trim().split(' ')[0]}</span>
                </div>
              ))}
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
            <select className="form-select" style={{ maxWidth: 160 }}><option>All Lawyers</option>{d.team.map(t => <option key={t.id}>{t.name}</option>)}</select>
            <button className="btn btn-secondary btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Download size={14} /> Export</button>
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
                {d.upcomingHearings.map((h, i) => (
                  <tr key={h.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '0.875rem' }}>
                      <div style={{ fontWeight: 600 }}>{h.case}</div>
                    </td>
                    <td style={{ padding: '0.875rem', color: 'var(--text-muted)' }}>{d.clients[i % d.clients.length]?.name || '—'}</td>
                    <td style={{ padding: '0.875rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{h.court}</td>
                    <td style={{ padding: '0.875rem' }}><span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{h.type}</span></td>
                    <td style={{ padding: '0.875rem', color: 'var(--teal-600)', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.8rem' }}>{h.date}</td>
                    <td style={{ padding: '0.875rem', fontSize: '0.8rem' }}>{h.lawyer.split('.').pop().trim()}</td>
                    <td style={{ padding: '0.875rem' }}>
                      <span className={`badge ${i < 2 ? 'badge-danger' : i < 4 ? 'badge-warning' : 'badge-gray'}`} style={{ fontSize: '0.65rem' }}>{i < 2 ? '🔴 High' : i < 4 ? '🟡 Med' : '🟢 Low'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ═══ CLIENTS TAB ═══ */}
      {active === 'Clients' && (
        <div className="animate-fadeIn">
          <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {d.clients.map(client => (
              <div key={client.id} id={`firm-client-${client.id}`} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '50%', background: client.type === 'Corporate' ? 'linear-gradient(135deg, #1d4ed8, #3b82f6)' : client.type === 'Government' ? 'linear-gradient(135deg, #0d9488, #14b8a6)' : 'linear-gradient(135deg, #7c3aed, #a78bfa)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', flexShrink: 0 }}>
                    {client.name.split(' ').map(w => w[0]).slice(0, 2).join('')}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{client.name}</div>
                    <span className={`badge ${client.type === 'Corporate' ? 'badge-info' : client.type === 'Government' ? 'badge-success' : 'badge-gray'}`} style={{ fontSize: '0.6rem' }}>{client.type}</span>
                  </div>
                  <span className={`badge ${client.status === 'Active' ? 'badge-success' : 'badge-gray'}`} style={{ fontSize: '0.6rem' }}>{client.status}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center' }}>
                    <div style={{ fontWeight: 800, color: '#0d9488', fontSize: '1.25rem' }}>{client.cases}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Cases</div>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.625rem', textAlign: 'center' }}>
                    <div style={{ fontWeight: 800, color: client.outstanding > 0 ? '#ef4444' : '#10b981', fontSize: '1rem' }}>₹{(client.outstanding / 1000).toFixed(0)}K</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Outstanding</div>
                  </div>
                </div>

                {/* AI Predictors */}
                <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {client.outstanding > 0 ? (
                    <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '0.5rem', fontWeight: 600 }}>
                      ⚠ Churn Risk: High (Due to delayed comms & outstanding dues)
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '0.5rem', fontWeight: 600 }}>
                      ✓ Churn Risk: Low (Healthy relationship)
                    </div>
                  )}
                  {client.type === 'Corporate' && (
                    <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(124,58,237,0.1)', color: '#7c3aed', borderRadius: '0.5rem', fontWeight: 600 }}>
                      💡 Cross-Sell Opportunity: IP Registration for new subsidiary
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>Client since: <strong>{client.since}</strong></div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => openModal('Action Required', 'GENERIC')}><Mail size={12} /> Contact</button>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => openModal('Action Required', 'GENERIC')}><FileText size={12} /> New Invoice</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ TEAM TAB ═══ */}
      {active === 'Team' && (
        <div className="animate-fadeIn">
          <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
            {d.team.map(member => (
              <div key={member.id} id={`firm-member-${member.id}`} className="card">
                <div style={{ display: 'flex', gaps: '1rem', alignItems: 'flex-start', marginBottom: '1rem', gap: '0.875rem' }}>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #0d9488, #14b8a6)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', flexShrink: 0 }}>
                    {member.name.split(' ').slice(1).map(w => w[0]).join('').slice(0, 2)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700 }}>{member.name}</div>
                    <span className="badge badge-primary" style={{ fontSize: '0.6rem', marginTop: '0.25rem' }}>{member.role}</span>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>{member.specialization}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
                  {[['Active Cases', member.cases, '#0d9488'], ['Experience', `${member.experience}yr`, '#7c3aed'], ['Rating', member.rating, '#f59e0b']].map(([label, val, color]) => (
                    <div key={label} style={{ textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.5rem' }}>
                      <div style={{ fontWeight: 800, color, fontSize: '1rem' }}>{val}</div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Bandwidth Heatmap / Tracker */}
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', marginBottom: '0.25rem', fontWeight: 600 }}>
                    <span>Bandwidth</span>
                    <span style={{ color: member.cases > 12 ? '#ef4444' : '#10b981' }}>
                      {member.cases > 12 ? 'Overloaded' : 'Has Capacity'}
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 6 }}>
                    <div className="progress-fill" style={{ width: `${Math.min((member.cases / 15) * 100, 100)}%`, background: member.cases > 12 ? '#ef4444' : '#10b981' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => openModal('Action Required', 'GENERIC')}><Briefcase size={12} /> Cases</button>
                  <button className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => openModal('Action Required', 'GENERIC')}><Send size={12} /> Message</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ BILLING TAB ═══ */}
      {active === 'Billing' && (
        <div className="animate-fadeIn">
          <div className="grid-3 mb-6">
            {[
              { label: 'This Month', value: `₹${(d.revenue.thisMonth / 100000).toFixed(2)}L`, color: '#0d9488', sub: 'Billed' },
              { label: 'Outstanding', value: `₹${(d.clients.reduce((a, c) => a + c.outstanding, 0) / 100000).toFixed(2)}L`, color: '#f59e0b', sub: 'Pending payment' },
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
              <button id="firm-new-invoice" className="btn btn-primary btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Plus size={14} /> Create Invoice</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              {d.invoices.map(inv => {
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
                      <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Download size={14} /></button>
                      {inv.status !== 'Paid' && <button className="btn btn-primary btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Send size={12} /> Send</button>}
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
            <button id="firm-upload-doc" className="btn btn-primary btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Plus size={14} /> Upload Template</button>
          </div>
          <div className="grid-auto" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
            {d.documents.map(doc => (
              <div key={doc.id} id={`firm-doc-${doc.id}`} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1rem' }}>
                <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={20} color="#3b82f6" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.name}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{doc.category} • Used {doc.lastUsed}</div>
                </div>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Download size={14} /></button>
              </div>
            ))}
            {/* Add more template placeholders */}
            {['Bail Application Format', 'Written Arguments Template', 'Interim Injunction Petition', 'Plaint Format (CPC Order VII)', 'Reply to Legal Notice'].map(tmpl => (
              <div key={tmpl} className="card" style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1rem', opacity: 0.6, border: '1px dashed var(--border-light)' }}>
                <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <FileText size={20} color="var(--text-muted)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{tmpl}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Template</div>
                </div>
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openModal('Action Required', 'GENERIC')}><Download size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
