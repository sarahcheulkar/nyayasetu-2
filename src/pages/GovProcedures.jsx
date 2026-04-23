import { useState } from 'react';
import { Map, Search, ExternalLink, ChevronDown, ChevronUp, Phone, Clock, DollarSign, CheckCircle } from 'lucide-react';
import { govProcedures, docCategories } from '../data/gov_procedures';

export default function GovProcedures() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [expanded, setExpanded] = useState(null);

  const filtered = govProcedures.filter(p => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.subtitle.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || p.category === category;
    return matchSearch && matchCat;
  });

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Map size={28} /></div>
        <h1 className="page-title">Government Procedures Hub</h1>
        <p className="page-subtitle">Your single stop for all Indian government document procedures — Aadhaar, PAN, Passport, Voter ID, Driving Licence, Land Records, GST, RTI and more. No more confusion between different websites.</p>
      </div>

      {/* Search & Filter */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} className="search-icon" />
          <input id="gov-search" className="form-input" style={{ paddingLeft: '2.5rem' }}
            placeholder="Search Aadhaar, PAN, Passport, Voter ID..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="tags">
          {docCategories.map(c => (
            <button key={c} id={`gov-cat-${c}`} className={`tag ${category === c ? 'active' : ''}`} onClick={() => setCategory(c)}>{c}</button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filtered.map(proc => (
          <div key={proc.id} id={`gov-proc-${proc.id}`} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Header */}
            <button
              style={{ width: '100%', padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font-sans)' }}
              onClick={() => setExpanded(expanded === proc.id ? null : proc.id)}>
              <div style={{ width: 52, height: 52, borderRadius: '1rem', background: `${proc.color}15`, border: `1px solid ${proc.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>
                {proc.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{proc.title}</h3>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{proc.category}</span>
                  {proc.onlineProcess && <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>🌐 Online Available</span>}
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>{proc.subtitle}</p>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.375rem', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>⏱ {proc.timeframe}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>💰 {proc.fees}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>📞 {proc.helpline}</span>
                </div>
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                {expanded === proc.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </div>
            </button>

            {/* Expanded Content */}
            {expanded === proc.id && (
              <div className="animate-slideDown" style={{ padding: '0 1.5rem 1.5rem', borderTop: '1px solid var(--border-light)' }}>
                <div className="grid-2" style={{ marginTop: '1.25rem', gap: '1.5rem' }}>
                  {/* Steps */}
                  <div>
                    <h4 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95rem' }}>
                      <CheckCircle size={16} color={proc.color} /> Step-by-Step Process
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                      {proc.steps.map(s => (
                        <div key={s.step} style={{ display: 'flex', gap: '0.875rem' }}>
                          <div style={{ width: 28, height: 28, borderRadius: '50%', background: proc.color, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.775rem', flexShrink: 0 }}>
                            {s.step}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.2rem' }}>{s.title}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{s.desc}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Info Panel */}
                  <div>
                    {/* Documents Required */}
                    <h4 style={{ marginBottom: '0.75rem', fontSize: '0.95rem' }}>📄 Documents Required</h4>
                    <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
                      {proc.documents.map((d, i) => (
                        <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.5rem', fontSize: '0.82rem' }}>
                          <span style={{ color: proc.color, marginTop: '0.125rem' }}>✓</span>
                          <span>{d}</span>
                        </div>
                      ))}
                    </div>

                    {/* Pro Tips */}
                    {proc.tips && (
                      <>
                        <h4 style={{ marginBottom: '0.75rem', fontSize: '0.95rem' }}>💡 Pro Tips</h4>
                        <div style={{ background: `${proc.color}08`, border: `1px solid ${proc.color}20`, borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
                          {proc.tips.map((tip, i) => (
                            <div key={i} style={{ fontSize: '0.82rem', marginBottom: '0.5rem', paddingLeft: '1rem', position: 'relative' }}>
                              <span style={{ position: 'absolute', left: 0, color: proc.color }}>→</span>
                              {tip}
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Official Link */}
                    <a id={`gov-official-${proc.id}`} href={proc.officialUrl} target="_blank" rel="noopener noreferrer"
                      className="btn btn-primary w-full" style={{ justifyContent: 'center', background: `linear-gradient(135deg, ${proc.color}, ${proc.color}cc)` }}>
                      <ExternalLink size={16} /> Visit Official Website
                    </a>
                    <div style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      📞 Helpline: <strong style={{ fontFamily: 'monospace' }}>{proc.helpline}</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
