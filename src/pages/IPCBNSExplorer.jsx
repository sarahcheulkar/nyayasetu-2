import { useState, useMemo } from 'react';
import { Search, BookOpen, Filter, X, ArrowLeftRight, Star, Sparkles } from 'lucide-react';
import { ipcSections, bnsSections, categories } from '../data/ipc_bns';
import TranslatedText from '../components/TranslatedText';

import { ipcToBnsMap } from '../data/ipcToBnsMap';

export default function IPCBNSExplorer() {
  const [tab, setTab] = useState('ipc'); // ipc | bns | compare
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const [expandedPairs, setExpandedPairs] = useState({}); // Track expanded descriptions

  const toggleExpand = (id) => {
    setExpandedPairs(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const allSections = tab === 'bns' ? bnsSections : ipcSections;

  const filtered = useMemo(() => {
    return allSections.filter(s => {
      const matchSearch = !search || s.number.includes(search) || s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.description.toLowerCase().includes(search.toLowerCase()) || s.tags.some(t => t.includes(search.toLowerCase()));
      const matchCat = category === 'All' || s.category === category;
      return matchSearch && matchCat;
    });
  }, [allSections, search, category]);

  // Pre-compute reverse mapping for BNS to IPC
  const bnsToIpcMap = useMemo(() => {
    const map = {};
    Object.entries(ipcToBnsMap).forEach(([ipcNum, bnsNum]) => {
      if (bnsNum && bnsNum !== 'N/A') {
        const primaryBns = bnsNum.split(',')[0].trim();
        if (!map[primaryBns]) map[primaryBns] = [];
        map[primaryBns].push(ipcNum);
      }
    });
    return map;
  }, []);

  const renderDetail = (section) => {
    let mappedEquiv = null;
    let reverseEquiv = null;
    if (tab === 'ipc') {
       mappedEquiv = ipcToBnsMap[section.number];
    } else if (tab === 'bns') {
       reverseEquiv = bnsToIpcMap[section.number]?.join(', ');
    }

    return (
    <div className="card animate-slideUp" style={{ border: '2px solid var(--border-primary)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <div className="section-number">{section.act} Section {section.number}</div>
          <h3 style={{ marginTop: '0.5rem' }}><TranslatedText>{section.title}</TranslatedText></h3>
          <span className="badge badge-primary" style={{ marginTop: '0.5rem' }}><TranslatedText>{section.category}</TranslatedText></span>
        </div>
        <button className="btn btn-ghost btn-icon" onClick={() => setSelected(null)}><X size={18} /></button>
      </div>

      <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem' }}>
        <p style={{ margin: 0, lineHeight: 1.8 }}><TranslatedText>{section.description}</TranslatedText></p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
        <div>
          <div className="text-xs text-muted font-semibold mb-1">PUNISHMENT</div>
          <div style={{ fontWeight: 700, color: 'var(--color-danger)', fontSize: '0.9rem' }}><TranslatedText>{section.punishment}</TranslatedText></div>
        </div>
        {tab === 'ipc' && (
          <div>
            <div className="text-xs text-muted font-semibold mb-1">BNS EQUIVALENT</div>
            <div style={{ fontWeight: 700, color: 'var(--teal-600)', fontSize: '0.9rem' }}>
              {mappedEquiv === 'N/A' ? 'N/A' : `BNS ${mappedEquiv}`}
            </div>
          </div>
        )}
        {tab === 'bns' && (
          <div>
            <div className="text-xs text-muted font-semibold mb-1">IPC EQUIVALENT</div>
            <div style={{ fontWeight: 700, color: 'var(--teal-600)', fontSize: '0.9rem' }}>
              {reverseEquiv ? `IPC ${reverseEquiv}` : 'N/A'}
            </div>
          </div>
        )}
        {tab === 'bns' && !reverseEquiv && (
          <div>
            <div className="badge badge-warning">🆕 New in BNS 2024 — Not in IPC</div>
          </div>
        )}
      </div>

      <div className="tags">
        {section.tags.map(t => <span key={t} className="tag"><TranslatedText>{t}</TranslatedText></span>)}
      </div>
    </div>
  )};

  // Generate comparison pairs (IPC -> BNS) + (BNS without IPC -> N/A)
  const comparePairs = useMemo(() => {
    const pairs = [];
    const usedBns = new Set();
    
    // Pass 1: IPC to BNS
    ipcSections.forEach(ipc => {
      const bnsNum = ipcToBnsMap[ipc.number];
      const isNa = !bnsNum || bnsNum === 'N/A';
      const bns = isNa ? null : bnsSections.find(b => bnsNum.split(',')[0].trim() === b.number);
      if (bns) usedBns.add(bns.number);
      
      pairs.push({
        id: `ipc-${ipc.number}`,
        ipcObj: ipc,
        ipcNumber: ipc.number,
        ipcTitle: ipc.title,
        ipcDesc: ipc.description,
        ipcPunish: ipc.punishment,
        bnsObj: bns,
        bnsNumber: isNa ? 'N/A' : bnsNum,
        bnsTitle: isNa ? 'N/A' : (bns ? bns.title : ipc.title),
        bnsDesc: isNa ? 'No direct equivalent in BNS.' : (bns ? bns.description : ipc.description),
        bnsPunish: isNa ? 'N/A' : (bns ? bns.punishment : ipc.punishment)
      });
    });

    // Pass 2: Unmapped BNS to IPC (N/A)
    bnsSections.forEach(bns => {
      if (!usedBns.has(bns.number)) {
        pairs.push({
          id: `bns-${bns.number}`,
          ipcObj: null,
          ipcNumber: 'N/A',
          ipcTitle: 'N/A',
          ipcDesc: 'This is a new provision introduced in Bharatiya Nyaya Sanhita (BNS) 2023. There is no direct equivalent in the Indian Penal Code 1860.',
          ipcPunish: 'N/A',
          bnsObj: bns,
          bnsNumber: bns.number,
          bnsTitle: bns.title,
          bnsDesc: bns.description,
          bnsPunish: bns.punishment
        });
      }
    });
    return pairs;
  }, []);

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
          <h3 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>IPC to BNS Transition Mapping</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '70vh', overflowY: 'auto', paddingRight: '1rem' }}>
            {comparePairs.map(pair => (
                <div key={pair.id} className="card hover-scale-sm" style={{ border: '1px solid var(--border-light)', padding: '1.5rem', cursor: 'pointer', transition: 'all 0.3s ease' }} onClick={() => toggleExpand(pair.id)}>
                  <div style={{ display: 'flex', alignItems: 'stretch', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: '250px', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', borderLeft: '4px solid var(--text-muted)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span className="badge badge-gray">IPC {pair.ipcNumber}</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '1.05rem', color: pair.ipcNumber === 'N/A' ? 'var(--text-muted)' : 'inherit' }}><TranslatedText>{pair.ipcTitle}</TranslatedText></div>
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal-500)', fontWeight: 800 }}>
                      <ArrowLeftRight size={24} />
                    </div>
                    
                    <div style={{ flex: 1, minWidth: '250px', padding: '1rem', background: 'rgba(13,148,136,0.05)', borderRadius: '0.75rem', borderLeft: '4px solid var(--teal-500)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span className="badge badge-primary">{pair.bnsNumber !== 'N/A' ? `BNS ${pair.bnsNumber}` : 'N/A'}</span>
                        {pair.ipcNumber === 'N/A' && <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>🆕 NEW in BNS</span>}
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '1.05rem', color: pair.bnsNumber === 'N/A' ? 'var(--text-muted)' : 'var(--teal-800)' }}><TranslatedText>{pair.bnsTitle}</TranslatedText></div>
                    </div>
                  </div>
                  
                  {expandedPairs[pair.id] ? (
                    <div className="animate-fadeIn" style={{ background: 'var(--bg-secondary)', padding: '1.5rem', borderRadius: '0.75rem', marginBottom: '1rem', fontSize: '0.95rem', lineHeight: 1.7 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        {/* IPC Details */}
                        <div>
                          <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>IPC {pair.ipcNumber} Details</h4>
                          <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            <TranslatedText>{pair.ipcDesc}</TranslatedText>
                          </div>
                          <div style={{ background: 'rgba(239,68,68,0.05)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                            <strong style={{ color: 'var(--color-danger)', display: 'block', marginBottom: '0.25rem' }}>⚖️ IPC Punishment:</strong>
                            <span style={{ color: 'var(--color-danger)' }}><TranslatedText>{pair.ipcPunish}</TranslatedText></span>
                          </div>
                        </div>

                        {/* BNS Details */}
                        <div>
                          <h4 style={{ color: 'var(--teal-700)', marginBottom: '0.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>BNS {pair.bnsNumber !== 'N/A' ? pair.bnsNumber : ''} Details</h4>
                          <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            <TranslatedText>{pair.bnsNumber === 'N/A' ? 'No direct equivalent in BNS.' : pair.bnsDesc}</TranslatedText>
                          </div>
                          <div style={{ background: 'rgba(13,148,136,0.05)', padding: '0.75rem', borderRadius: '0.5rem' }}>
                            <strong style={{ color: 'var(--teal-600)', display: 'block', marginBottom: '0.25rem' }}>⚖️ BNS Punishment:</strong>
                            <span style={{ color: 'var(--teal-600)' }}><TranslatedText>{pair.bnsPunish}</TranslatedText></span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', color: 'var(--teal-600)', fontSize: '0.85rem', fontWeight: 600 }}>
                      Click to expand description and punishments
                    </div>
                  )}
                </div>
            ))}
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
