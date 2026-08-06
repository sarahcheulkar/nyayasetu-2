import { Briefcase, Scale } from 'lucide-react';
import { mockCases } from '../data/courts';
import { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';

export default function CaseDashboard() {
  const [selected, setSelected] = useState(null);
  const { cases } = useGlobalState();

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Briefcase size={28} /></div>
        <h1 className="page-title">Case Tracker</h1>
        <p className="page-subtitle">Track all your active cases, hearing dates, timelines, and case documents in one place.</p>
      </div>
      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {cases.length === 0 ? (
            <div className="card text-center" style={{ padding: '3rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <Scale size={40} color="var(--text-muted)" />
              <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>No active cases found.</p>
            </div>
          ) : (
            cases.map(c => (
              <div key={c.id} id={`case-track-${c.id}`} className="card" style={{ cursor: 'pointer', borderLeft: selected?.id === c.id ? '4px solid var(--teal-500)' : undefined }} onClick={() => setSelected(selected?.id === c.id ? null : c)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{c.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.id}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{c.court}</div>
                  </div>
                  <span className={`badge ${c.status === 'Pending Trial' ? 'badge-warning' : c.status === 'Mediation' ? 'badge-info' : 'badge-success'}`} style={{ fontSize: '0.65rem' }}>{c.status}</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '0.8rem' }}>📅 Next: <strong style={{ color: 'var(--teal-600)' }}>{c.nextHearing}</strong></div>
                  <div style={{ fontSize: '0.8rem' }}>⚖️ {c.type}</div>
                  <div style={{ fontSize: '0.8rem' }}>👤 {c.lawyer}</div>
                </div>
                {c.sections && c.sections.length > 0 && (
                  <div className="tags" style={{ marginTop: '0.625rem' }}>
                    {c.sections.map(s => <span key={s} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{s}</span>)}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
        {selected ? (
          <div className="card animate-slideLeft" style={{ position: 'sticky', top: '5rem', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '0.25rem' }}>{selected.title}</h3>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>Case No: {selected.id}</div>
            <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Case Timeline</div>
            {selected.timeline && selected.timeline.length > 0 ? (
              <div className="timeline">
                {selected.timeline.map((t, i) => (
                  <div key={i} className="timeline-item">
                    <div className={`timeline-dot ${t.status === 'active' ? 'active' : ''}`} />
                    <div className="timeline-date">{t.date}</div>
                    <div className="timeline-content" style={{ fontWeight: t.status === 'active' ? 700 : 400, color: t.status === 'active' ? 'var(--teal-600)' : t.status === 'pending' ? 'var(--text-muted)' : undefined }}>
                      {t.event}
                      {t.status === 'active' && <span className="badge badge-primary" style={{ fontSize: '0.6rem', marginLeft: '0.5rem' }}>CURRENT</span>}
                      {t.status === 'pending' && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>• Pending</span>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No timeline events recorded.</p>
            )}
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>CURRENT STAGE</div>
              <div style={{ fontWeight: 700, color: 'var(--teal-600)' }}>{selected.caseStage}</div>
            </div>
          </div>
        ) : (
          <div className="card text-center" style={{ padding: '3rem', opacity: 0.6, height: 'fit-content' }}>
            <Briefcase size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <p>Click a case to see its timeline</p>
          </div>
        )}
      </div>
    </div>
  );
}
