import { useState, useMemo } from 'react';
import { Search, BookOpen, Filter, X, ArrowLeftRight, Star, Sparkles } from 'lucide-react';
import { ipcSections, bnsSections, categories } from '../data/ipc_bns';

export default function IPCBNSExplorer() {
  const [tab, setTab] = useState('ipc'); // ipc | bns | compare
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);

  const allSections = tab === 'bns' ? bnsSections : ipcSections;

  const filtered = useMemo(() => {
    return allSections.filter(s => {
      const matchSearch = !search || s.number.includes(search) || s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()) || s.tags.some(t => t.includes(search.toLowerCase()));
      const matchCat = category === 'All' || s.category === category;
      return matchSearch && matchCat;
    });
  }, [allSections, search, category]);

  const renderDetail = (section) => (
    <div className="card animate-slideUp" style={{ border: '2px solid var(--border-primary)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <div className="section-number">{section.act} Section {section.number}</div>
          <h3 style={{ marginTop: '0.5rem' }}>{section.title}</h3>
          <span className="badge badge-primary" style={{ marginTop: '0.5rem' }}>{section.category}</span>
        </div>
        <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}><X size={18} /></button>
      </div>

      <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
        <p style={{ margin: 0, lineHeight: 1.8 }}>{section.description}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <div className="text-xs text-muted font-semibold mb-1">PUNISHMENT</div>
          <div style={{ fontWeight: 700, color: 'var(--color-danger)', fontSize: '0.9rem' }}>{section.punishment}</div>
        </div>
        {section.bnsEquivalent && (
          <div>
            <div className="text-xs text-muted font-semibold mb-1">BNS EQUIVALENT</div>
            <div style={{ fontWeight: 700, color: 'var(--teal-600)', fontSize: '0.9rem' }}>{section.bnsEquivalent}</div>
          </div>
        )}
        {section.ipcEquivalent && (
          <div>
            <div className="text-xs text-muted font-semibold mb-1">IPC EQUIVALENT</div>
            <div style={{ fontWeight: 700, color: 'var(--teal-600)', fontSize: '0.9rem' }}>{section.ipcEquivalent || 'NEW — No IPC equivalent'}</div>
          </div>
        )}
        {section.newProvision && (
          <div>
            <div className="badge badge-warning">🆕 New in BNS 2024 — Not in IPC</div>
          </div>
        )}
      </div>

      <div className="tags">
        {section.tags.map(t => <span key={t} className="tag">{t}</span>)}
      </div>
    </div>
  );

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><BookOpen size={28} /></div>
        <h1 className="page-title">IPC / BNS Section Explorer</h1>
        <p className="page-subtitle">Complete Indian Penal Code (IPC) and Bharatiya Nyaya Sanhita (BNS, 2023) database. BNS replaced IPC on 1 July 2024.</p>
      </div>

      {/* BNS notice */}
      <div className="alert alert-warning mb-6" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Star size={18} color="var(--color-warning)" />
        <p style={{ margin: 0, fontSize: '0.875rem' }}>
          <strong>Law Update:</strong> The Bharatiya Nyaya Sanhita (BNS) replaced IPC from <strong>1st July 2024</strong>.
          New cases are filed under BNS. Old cases continue under IPC reference. Use Compare mode to see changes!
        </p>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[['ipc', '📜 IPC (1860)', 'Indian Penal Code'], ['bns', '🆕 BNS (2024)', 'Bharatiya Nyaya Sanhita'], ['compare', '⚖️ Compare', 'Side-by-Side']].map(([t, label]) => (
          <button key={t} id={`ipc-bns-tab-${t}`} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => { setTab(t); setSelected(null); }}>{label}</button>
        ))}
      </div>

      {/* Compare Mode */}
      {tab === 'compare' && (
        <div className="animate-fadeIn">
          <div className="grid-2">
            <div>
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge badge-gray">IPC</span> Old Law (Pre-July 2024)
              </h3>
              <div className="section-list">
                {ipcSections.slice(0, 10).map(s => (
                  <div key={s.id} className="law-section-card">
                    <div className="section-number">IPC {s.number}</div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{s.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.punishment}</div>
                    {s.bnsEquivalent && <div className="text-xs" style={{ color: 'var(--teal-600)', marginTop: '0.25rem' }}>→ Now: {s.bnsEquivalent}</div>}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge badge-primary">BNS</span> New Law (July 2024 onwards)
              </h3>
              <div className="section-list">
                {bnsSections.map(s => (
                  <div key={s.id} className="law-section-card" style={{ borderLeft: s.newProvision ? '3px solid var(--color-warning)' : undefined }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <div className="section-number">BNS {s.number}</div>
                      {s.newProvision && <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>NEW</span>}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{s.title}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{s.punishment}</div>
                    {!s.ipcEquivalent && <div className="text-xs" style={{ color: 'var(--color-warning)', marginTop: '0.25rem' }}>✨ No IPC equivalent — brand new!</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IPC / BNS Browse */}
      {tab !== 'compare' && (
        <>
          {/* Search & Filter */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
            <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
              <Search size={16} className="search-icon" />
              <input id="law-search-input" className="form-input" style={{ paddingLeft: '2.5rem' }}
                placeholder={`Search ${tab.toUpperCase()} sections, keywords...`}
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select id="category-filter" className="form-select" style={{ maxWidth: 220 }}
              value={category} onChange={e => { setCategory(e.target.value); setSelected(null); }}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
            {/* Section List */}
            <div className="section-list" style={{ maxHeight: 600 }}>
              {filtered.length === 0 && (
                <div className="text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>No sections found</div>
              )}
              {filtered.map(section => (
                <button key={section.id} id={`section-${section.id}`} className="law-section-card"
                  style={{ width: '100%', textAlign: 'left', cursor: 'pointer', background: selected?.id === section.id ? 'var(--bg-overlay)' : undefined }}
                  onClick={() => setSelected(section)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'space-between' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem' }}>
                        <div className="section-number">{section.act} {section.number}</div>
                        {tab === 'bns' && section.newProvision && <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>🆕 NEW</span>}
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{section.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{section.punishment}</div>
                    </div>
                    <div style={{ color: 'var(--teal-600)', fontSize: '1.25rem' }}>›</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Detail Panel */}
            {selected && (
              <div style={{ position: 'sticky', top: '5rem' }}>
                {renderDetail(selected)}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
