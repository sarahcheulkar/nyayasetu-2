import { useState } from 'react';
import { BookMarked, Search, Scale, ExternalLink, Calendar } from 'lucide-react';
import { landmarkCases } from '../data/courts';
import TranslatedText from '../components/TranslatedText';

const importanceColors = { 'Ultra Landmark': '#ef4444', 'Landmark': '#f59e0b', 'Significant': '#3b82f6' };

export default function CaseReference() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [cat, setCat] = useState('All');
  const cats = ['All', ...new Set(landmarkCases.map(c => c.category))];
  const filtered = landmarkCases.filter(c => {
    const s = !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.summary.toLowerCase().includes(search.toLowerCase());
    const cc = cat === 'All' || c.category === cat;
    return s && cc;
  });
  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><BookMarked size={28} /></div>
        <h1 className="page-title"><TranslatedText>Landmark Case Reference</TranslatedText></h1>
        <p className="page-subtitle"><TranslatedText>India's most important Supreme Court judgments that shaped fundamental rights, criminal law, and constitutional democracy.</TranslatedText></p>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
          <Search size={16} className="search-icon" />
          <input id="case-ref-search" className="form-input" style={{ paddingLeft: '2.5rem' }} placeholder="Search landmark cases..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>
      <div className="tags mb-4">
        {cats.map(c => <button key={c} id={`case-cat-${c}`} className={`tag ${cat === c ? 'active' : ''}`} onClick={() => { setCat(c); setSelected(null); }}><TranslatedText>{c}</TranslatedText></button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {filtered.map(c => {
            const color = importanceColors[c.importance] || '#6b7280';
            return (
              <button key={c.id} id={`case-${c.id}`} onClick={() => setSelected(c)} style={{ width: '100%', textAlign: 'left', padding: '1.25rem', borderRadius: '1rem', border: `1px solid ${selected?.id === c.id ? 'var(--teal-500)' : 'var(--border-light)'}`, background: selected?.id === c.id ? 'var(--bg-overlay)' : 'var(--bg-card)', cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.625rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color, background: `${color}15`, padding: '0.2rem 0.6rem', borderRadius: '0.375rem' }}><TranslatedText>{c.importance}</TranslatedText></span>
                  <span className="badge badge-gray" style={{ fontSize: '0.65rem' }}><TranslatedText>{c.category}</TranslatedText></span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>📅 {c.year}</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.375rem' }}><TranslatedText>{c.name}</TranslatedText></div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{c.citation}</div>
                <p style={{ fontSize: '0.82rem', lineHeight: 1.6, marginTop: '0.5rem', color: 'var(--text-secondary)' }}><TranslatedText>{c.summary.slice(0, 100) + '...'}</TranslatedText></p>
              </button>
            );
          })}
        </div>
        {selected && (
          <div className="card animate-slideLeft" style={{ position: 'sticky', top: '5rem', height: 'fit-content' }}>
            <div style={{ fontWeight: 700, fontSize: '0.7rem', color: importanceColors[selected.importance] || '#6b7280', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}><TranslatedText>{selected.importance}</TranslatedText></div>
            <h3 style={{ marginBottom: '0.5rem', lineHeight: 1.4 }}><TranslatedText>{selected.name}</TranslatedText></h3>
            <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{selected.citation}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}><TranslatedText>{selected.court}</TranslatedText> • {selected.year}</div>
            <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1rem', fontSize: '0.9rem', lineHeight: 1.8 }}><TranslatedText>{selected.summary}</TranslatedText></div>
            <div style={{ marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.375rem' }}>RELATED ARTICLES / ACTS</div>
              <div className="tags">{selected.relatedArticles.map(a => <span key={a} className="tag active"><TranslatedText>{a}</TranslatedText></span>)}</div>
            </div>
            <span className="badge badge-primary"><TranslatedText>{selected.category}</TranslatedText></span>
          </div>
        )}
      </div>
    </div>
  );
}
