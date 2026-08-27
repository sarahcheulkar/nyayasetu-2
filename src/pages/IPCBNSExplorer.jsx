import { useState, useMemo } from 'react';
import { Search, BookOpen, Filter, X, ArrowLeftRight, Star, Sparkles } from 'lucide-react';
import { ipcSections, bnsSections, categories } from '../data/ipc_bns';
import { alignedMappings } from '../data/aligned_mappings';

export default function IPCBNSExplorer() {
  const [tab, setTab] = useState('ipc'); // ipc | bns | compare
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const itemsPerPage = 50;

  const enrichedIpc = useMemo(() => {
    return ipcSections.map(s => {
      const mapping = alignedMappings.find(m => String(m.ipc_section) === String(s.number));
      return mapping && mapping.ipc_description ? { ...s, description: mapping.ipc_description, title: mapping.ipc_title || s.title, punishment: mapping.ipc_punishment || s.punishment } : s;
    });
  }, []);

  const enrichedBns = useMemo(() => {
    return bnsSections.map(s => {
      const mapping = alignedMappings.find(m => String(m.bns_section) === String(s.number));
      return mapping && mapping.bns_description ? { ...s, description: mapping.bns_description, title: mapping.bns_title || s.title, punishment: mapping.bns_punishment || s.punishment } : s;
    });
  }, []);

  const allSections = tab === 'bns' ? enrichedBns : enrichedIpc;

  const filtered = useMemo(() => {
    return allSections.filter(s => {
      const matchSearch = !search || s.number.includes(search) || (s.title && s.title.toLowerCase().includes(search.toLowerCase())) ||
        (s.description && s.description.toLowerCase().includes(search.toLowerCase())) || (s.tags && s.tags.some(t => t.toLowerCase().includes(search.toLowerCase())));
      const matchCat = category === 'All' || s.category === category;
      return matchSearch && matchCat;
    });
  }, [allSections, search, category]);

  const filteredMappings = useMemo(() => {
    return alignedMappings.filter(m => {
      const matchSearch = !search || 
        (m.bns_section && m.bns_section.includes(search)) || 
        (m.bns_title && m.bns_title.toLowerCase().includes(search.toLowerCase())) ||
        (m.ipc_section && m.ipc_section.includes(search)) ||
        (m.ipc_title && m.ipc_title.toLowerCase().includes(search.toLowerCase())) ||
        (m.search_text && m.search_text.toLowerCase().includes(search.toLowerCase()));
      // Compare tab doesn't have categories (as they are mixed), so we ignore category filter here, or map to BNS category if we could
      return matchSearch;
    });
  }, [search]);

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
          <button key={t} id={`ipc-bns-tab-${t}`} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => { setTab(t); setSelected(null); setPage(1); }}>{label}</button>
        ))}
      </div>

      {/* Search & Filter - NOW VISIBLE ON ALL TABS */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} className="search-icon" />
          <input id="law-search-input" className="form-input" style={{ paddingLeft: '2.5rem' }}
            placeholder={`Search ${tab.toUpperCase()} sections, keywords...`}
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        {tab !== 'compare' && (
          <select id="category-filter" className="form-select" style={{ maxWidth: 220 }}
            value={category} onChange={e => { setCategory(e.target.value); setSelected(null); setPage(1); }}>
            {categories.map(c => <option key={c}>{c}</option>)}
          </select>
        )}
      </div>

      {/* Compare Mode */}
      {tab === 'compare' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge badge-gray">IPC</span> Old Law (Pre-July 2024)
            </h3>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge badge-primary">BNS</span> New Law (July 2024 onwards)
            </h3>
          </div>
          <div className="section-list">
            {filteredMappings.slice(0, page * itemsPerPage).map((m, idx) => (
              <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="law-section-card" style={{ opacity: m.ipc_section ? 1 : 0.6 }}>
                  <div className="section-number">IPC {m.ipc_section || 'N/A'}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{m.ipc_title || 'No equivalent'}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    {m.ipc_description && m.ipc_description.length > 150 ? m.ipc_description.substring(0, 150) + '...' : m.ipc_description || 'Description not available'}
                  </div>
                  {m.ipc_punishment && m.ipc_punishment !== 'Refer to description' && (
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-danger)' }}>
                      ⚖️ {m.ipc_punishment.length > 80 ? m.ipc_punishment.substring(0, 80) + '...' : m.ipc_punishment}
                    </div>
                  )}
                </div>
                <div className="law-section-card" style={{ borderLeft: m.status === 'New' ? '3px solid var(--color-warning)' : '3px solid var(--border-primary)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <div className="section-number">BNS {m.bns_section}</div>
                    {m.status === 'New' && <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>NEW</span>}
                    {m.status === 'Change' && <span className="badge badge-info" style={{ fontSize: '0.6rem' }}>MODIFIED</span>}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.25rem' }}>{m.bns_title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    {m.bns_description && m.bns_description.length > 150 ? m.bns_description.substring(0, 150) + '...' : m.bns_description || 'Description not available'}
                  </div>
                  {m.bns_punishment && m.bns_punishment !== 'Refer to description' && (
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-danger)' }}>
                      ⚖️ {m.bns_punishment.length > 80 ? m.bns_punishment.substring(0, 80) + '...' : m.bns_punishment}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {filteredMappings.length > page * itemsPerPage && (
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <button className="btn btn-secondary" onClick={() => setPage(p => p + 1)}>Load More</button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* IPC / BNS Browse */}
      {tab !== 'compare' && (
        <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
          {/* Section List */}
          <div className="section-list" style={{ maxHeight: 600 }}>
            {filtered.length === 0 && (
              <div className="text-center" style={{ padding: '2rem', color: 'var(--text-muted)' }}>No sections found</div>
            )}
            {filtered.slice(0, page * itemsPerPage).map(section => (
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
            {filtered.length > page * itemsPerPage && (
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <button className="btn btn-secondary" onClick={() => setPage(p => p + 1)}>Load More</button>
              </div>
            )}
          </div>

          {/* Detail Panel */}
          {selected && (
            <div style={{ position: 'sticky', top: '5rem' }}>
              {renderDetail(selected)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
