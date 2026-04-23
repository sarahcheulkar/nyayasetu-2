import { useState } from 'react';
import { Newspaper, Clock, BookOpen, TrendingUp, Scale, ExternalLink } from 'lucide-react';
import { supremeCourtUpdates } from '../data/courts';

const importanceConfig = {
  landmark: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', label: '🏛️ LANDMARK' },
  significant: { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', label: '⭐ SIGNIFICANT' },
  regular: { color: '#6b7280', bg: 'rgba(107,114,128,0.08)', label: 'REGULAR' },
};

export default function CourtUpdates() {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const filtered = filter === 'All' ? supremeCourtUpdates : supremeCourtUpdates.filter(u => u.importance === filter.toLowerCase());

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Newspaper size={28} /></div>
        <h1 className="page-title">Real-Time Court Updates</h1>
        <p className="page-subtitle">Latest Supreme Court and High Court judgments, orders, and important legal developments — explained in plain language.</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.08)', borderRadius: '0.75rem', border: '1px solid rgba(239,68,68,0.2)' }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444', animation: 'pulse-red 2s infinite' }} />
        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#ef4444' }}>LIVE — Updated {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
      </div>
      <div className="tabs mb-4">
        {['All', 'Landmark', 'Significant', 'Regular'].map(f => (
          <button key={f} id={`court-filter-${f}`} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => { setFilter(f); setSelected(null); }}>{f}</button>
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {filtered.map(update => {
            const { color, bg, label } = importanceConfig[update.importance] || importanceConfig.regular;
            return (
              <button key={update.id} id={`court-update-${update.id}`}
                onClick={() => setSelected(update)}
                style={{ width: '100%', textAlign: 'left', background: selected?.id === update.id ? 'var(--bg-overlay)' : 'var(--bg-card)', border: `1px solid ${selected?.id === update.id ? 'var(--teal-500)' : 'var(--border-light)'}`, borderRadius: '1rem', padding: '1.25rem', cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.625rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color, background: bg, padding: '0.2rem 0.6rem', borderRadius: '0.375rem' }}>{label}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{update.court}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}><Clock size={11} style={{ display: 'inline', marginRight: 4 }} />{update.date}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.375rem', lineHeight: 1.4 }}>{update.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Case No: {update.caseNo} • {update.type}</div>
                <div style={{ display: 'flex', gap: '0.375rem', marginTop: '0.625rem', flexWrap: 'wrap' }}>
                  {update.tags.map(t => <span key={t} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{t}</span>)}
                </div>
              </button>
            );
          })}
        </div>
        {selected && (
          <div className="card animate-slideLeft" style={{ position: 'sticky', top: '5rem', height: 'fit-content' }}>
            <div style={{ ...importanceConfig[selected.importance], padding: '0.5rem 1rem', borderRadius: '0.5rem', marginBottom: '1rem', display: 'inline-block', fontSize: '0.75rem', fontWeight: 700, color: importanceConfig[selected.importance].color }}>
              {importanceConfig[selected.importance].label}
            </div>
            <h3 style={{ marginBottom: '0.5rem', lineHeight: 1.4 }}>{selected.title}</h3>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              <div>{selected.court}</div>
              <div>Bench: {selected.bench}</div>
              <div>Case No: {selected.caseNo}</div>
              <div>Date: {selected.date} • Status: <strong style={{ color: 'var(--teal-600)' }}>{selected.status}</strong></div>
            </div>
            <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem', fontSize: '0.9rem', lineHeight: 1.8 }}>
              {selected.summary}
            </div>
            <div className="tags">
              {selected.tags.map(t => <span key={t} className="tag">{t}</span>)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
