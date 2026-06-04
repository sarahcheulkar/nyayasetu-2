import { useState } from 'react';
import { Rss, Clock, TrendingUp, Bookmark, Share2, ExternalLink } from 'lucide-react';
import { legalNewsFeed } from '../utils/aiEngine';

const categoryColors = { 'Constitutional': '#7c3aed', 'Criminal Law': '#ef4444', 'Labour Rights': '#f59e0b', 'Judiciary': '#0d9488', 'Banking': '#3b82f6', 'Technology Law': '#06b6d4', 'Evidence Law': '#6b7280', 'Child Rights': '#ec4899' };

export default function LegalFeed() {
  const [bookmarked, setBookmarked] = useState([]);
  const toggleBookmark = (id) => setBookmarked(b => b.includes(id) ? b.filter(x => x !== id) : [...b, id]);
  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Rss size={28} /></div>
        <h1 className="page-title">AI-Powered Legal Feed</h1>
        <p className="page-subtitle">Personalized legal news and updates relevant to you — Supreme Court judgments, new laws, rights updates and more.</p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {legalNewsFeed.map(item => {
          const color = categoryColors[item.category] || '#0d9488';
          return (
            <div key={item.id} id={`news-${item.id}`} className="card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.625rem', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color, background: `${color}15`, padding: '0.2rem 0.6rem', borderRadius: '0.375rem' }}>{item.category}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.source}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 'auto' }}><Clock size={11} style={{ display: 'inline', marginRight: 3 }} />{item.time}</span>
                  </div>
                  <h4 style={{ marginBottom: '0.5rem', lineHeight: 1.4, fontSize: '0.975rem' }}>{item.title}</h4>
                  <p style={{ fontSize: '0.85rem', lineHeight: 1.7, margin: '0 0 0.75rem' }}>{item.summary}</p>
                  <div className="tags">
                    {item.tags.map(t => <span key={t} className="tag" style={{ fontSize: '0.7rem' }}>{t}</span>)}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: color }}>{item.relevance}%</div>
                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Relevant</div>
                  </div>
                  <button id={`bookmark-${item.id}`} className="btn btn-ghost btn-icon btn-sm" onClick={() => toggleBookmark(item.id)}
                    style={{ color: bookmarked.includes(item.id) ? 'var(--teal-600)' : undefined }}>
                    <Bookmark size={16} fill={bookmarked.includes(item.id) ? 'currentColor' : 'none'} />
                  </button>
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => alert("Feature coming soon")}><Share2 size={16} /></button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
