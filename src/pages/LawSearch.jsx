import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, BookOpen } from 'lucide-react';
import { ipcSections, bnsSections } from '../data/ipc_bns';

const allSections = [...ipcSections, ...bnsSections];

export default function LawSearch() {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState(null);

  const search = (overrideQuery) => {
    const activeQuery = typeof overrideQuery === 'string' ? overrideQuery : query;
    if (!activeQuery.trim()) return;
    const q = activeQuery.toLowerCase();
    const res = allSections.filter(s =>
      s.number.includes(q) || s.title.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) || s.tags.some(t => t.includes(q)) ||
      s.category.toLowerCase().includes(q)
    ).slice(0, 20);
    setResults(res);
    setSearched(true);
  };

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const q = params.get('q');
    if (q) {
      setQuery(q);
      search(q);
    }
  }, [location.search]);

  const popular = ['murder', 'rape', 'fraud', 'theft', 'domestic violence', 'bail', 'privacy', 'defamation', 'organised crime', 'new BNS'];

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Search size={28} /></div>
        <h1 className="page-title">Law Search Engine</h1>
        <p className="page-subtitle">Full-text search across IPC, BNS (2024), CrPC/BNSS, and special acts. Search by section number, keyword, or describe a situation.</p>
      </div>
      <div className="card mb-6">
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <div className="search-input-wrapper" style={{ flex: 1 }}>
            <Search size={16} className="search-icon" />
            <input id="law-search-main" className="form-input" style={{ paddingLeft: '2.5rem', fontSize: '1.05rem' }}
              placeholder='Search: "420", "murder", "domestic violence", "copyright"...'
              value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()} />
          </div>
          <button id="law-search-btn" className="btn btn-primary btn-lg" onClick={search}>Search</button>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <p className="text-xs text-muted mb-2">Popular searches:</p>
          <div className="tags">
            {popular.map(p => <button key={p} className="tag" onClick={() => { setQuery(p); setTimeout(search, 50); }}>{p}</button>)}
          </div>
        </div>
      </div>
      {searched && (
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: '1.5rem' }} className="animate-fadeIn">
          <div>
            <p className="text-sm text-muted mb-3">{results.length} result{results.length !== 1 ? 's' : ''} for "{query}"</p>
            <div className="section-list" style={{ maxHeight: 600 }}>
              {results.length === 0 && <div className="card text-center" style={{ padding: '3rem' }}><p>No sections found. Try different keywords.</p></div>}
              {results.map(s => (
                <button key={s.id} id={`search-result-${s.id}`} className="law-section-card" style={{ width: '100%', textAlign: 'left', background: selected?.id === s.id ? 'var(--bg-overlay)' : undefined }} onClick={() => setSelected(s)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.375rem', flexWrap: 'wrap' }}>
                    <div className="section-number">{s.act} {s.number}</div>
                    <span className="badge badge-gray" style={{ fontSize: '0.65rem' }}>{s.category}</span>
                    {s.newProvision && <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>🆕 NEW</span>}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{s.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--color-danger)' }}>{s.punishment}</div>
                </button>
              ))}
            </div>
          </div>
          {selected && (
            <div className="card animate-fadeIn" style={{ height: 'fit-content', position: 'sticky', top: '5rem' }}>
              <div className="section-number" style={{ marginBottom: '0.5rem' }}>{selected.act} Section {selected.number}</div>
              <h3 style={{ marginBottom: '0.75rem' }}>{selected.title}</h3>
              <span className="badge badge-primary" style={{ marginBottom: '1rem', display: 'inline-block' }}>{selected.category}</span>
              <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem', fontSize: '0.875rem', lineHeight: 1.8 }}>{selected.description}</div>
              <div style={{ fontWeight: 700, color: 'var(--color-danger)', marginBottom: '1rem' }}>⚖️ Punishment: {selected.punishment}</div>
              {selected.bnsEquivalent && <div style={{ fontSize: '0.85rem', color: 'var(--teal-600)', marginBottom: '0.75rem' }}>BNS Equivalent: <strong>{selected.bnsEquivalent}</strong></div>}
              {selected.ipcEquivalent && <div style={{ fontSize: '0.85rem', color: 'var(--teal-600)', marginBottom: '0.75rem' }}>IPC Equivalent: <strong>{selected.ipcEquivalent || 'No equivalent — NEW section'}</strong></div>}
              <div className="tags">{selected.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
