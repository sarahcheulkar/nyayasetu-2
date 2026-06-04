import { Star, Search } from 'lucide-react';
import { ipcSections } from '../data/ipc_bns';
import { useState, useMemo } from 'react';

const eli5Translations = {
  'IPC-302': { emoji: '⚔️', simple: 'Killing someone on purpose is the WORST crime. The judge can give the biggest punishment — either you spend your whole life in jail 🏚️ OR the judge can give the death penalty. It\'s called MURDER.', example: 'Like in movies — if someone plans to kill another person and does it, that\'s IPC 302.' },
  'IPC-420': { emoji: '💰', simple: 'If someone TRICKS you and takes your money or stuff through lies — that\'s called CHEATING. The trickster can go to jail for up to 7 years! Think of fake lottery SMS messages or fake job offers.', example: 'Someone says "Pay ₹500 and win ₹50,000" — takes your money and runs. That\'s IPC 420!' },
  'IPC-498A': { emoji: '🏠', simple: 'If a husband or his family is MEAN, CRUEL or tortures the wife — for any reason, even demanding dowry — they can go to jail for up to 3 years! The wife can complain to the police.', example: 'Mother-in-law beats the wife, or husband constantly mentally torments her for dowry. That\'s 498A.' },
  'IPC-376': { emoji: '⚠️', simple: 'This is about protecting women from sexual violence. The punishment is VERY SERIOUS — at least 10 years in jail, sometimes lifetime jail. The law stands strongly with the victim.', example: 'This is one of the most serious crimes. Courts and law take this extremely seriously in India.' },
  'IPC-354': { emoji: '🚫', simple: 'If someone touches a woman in a bad/uncomfortable way without her permission to make her feel bad — they can go to jail for 1 to 5 years. Women\'s dignity is protected by law!', example: 'Someone on the bus/street molests or gropes a woman — that\'s IPC 354.' },
};

export default function ELI5Mode() {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return ipcSections;
    const lower = search.toLowerCase();
    return ipcSections.filter(s => 
      s.number.includes(lower) || 
      s.title.toLowerCase().includes(lower) ||
      (eli5Translations[s.id]?.simple || s.description).toLowerCase().includes(lower)
    );
  }, [search]);

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Star size={28} /></div>
        <h1 className="page-title">ELI5 Law Mode 👶</h1>
        <p className="page-subtitle">"Explain Like I'm 10" — Complex Indian laws explained in the simplest language possible. No legal jargon. Just plain, clear explanations.</p>
      </div>
      <div className="alert alert-info mb-6">
        <p style={{ margin: 0 }}>🎓 This mode is perfect for students, first-time users, or anyone who finds legal language confusing. All explanations are simplified but legally accurate.</p>
      </div>
      
      <div className="card mb-6" style={{ padding: '1rem' }}>
        <div className="input-group" style={{ margin: 0 }}>
          <Search className="input-icon" size={18} />
          <input 
            type="text" 
            placeholder="Search any IPC section to explain it simply..." 
            className="input-field" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-2">
        <div style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '0.5rem' }}>
          {filtered.map(s => {
            const e = eli5Translations[s.id];
            return (
              <button key={s.id} id={`eli5-section-${s.id}`}
                onClick={() => setSelected({ ...s, eli5: e })}
                style={{ width: '100%', textAlign: 'left', padding: '1rem', borderRadius: '0.75rem', border: `1px solid ${selected?.id === s.id ? 'var(--teal-500)' : 'var(--border-light)'}`, background: selected?.id === s.id ? 'var(--bg-overlay)' : 'var(--bg-card)', marginBottom: '0.5rem', cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.2s', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{e?.emoji || '⚖️'}</span>
                <div>
                  <div className="section-number" style={{ marginBottom: '0.25rem' }}>{s.act} {s.number}</div>
                  <div style={{ fontWeight: 700 }}>{s.title}</div>
                </div>
              </button>
            );
          })}
        </div>
        {selected ? (
          <div className="card animate-scaleIn" style={{ height: 'fit-content', position: 'sticky', top: '5rem' }}>
            <div style={{ fontSize: '3rem', textAlign: 'center', marginBottom: '1rem' }}>{selected.eli5?.emoji || '⚖️'}</div>
            <h3 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>{selected.title}</h3>
            <div style={{ background: 'linear-gradient(135deg, var(--teal-50), var(--cream-50))', borderRadius: '1rem', padding: '1.5rem', marginBottom: '1rem', fontSize: '1.05rem', lineHeight: 1.9, color: 'var(--text-primary)' }}>
              {selected.eli5?.simple || selected.description}
            </div>
            {selected.eli5?.example && (
              <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: '0.75rem', padding: '1rem', fontSize: '0.9rem', lineHeight: 1.7 }}>
                <strong>💡 Real Example:</strong> {selected.eli5.example}
              </div>
            )}
            <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>OFFICIAL PUNISHMENT</div>
              <div style={{ fontWeight: 700, color: 'var(--color-danger)' }}>{selected.punishment}</div>
            </div>
          </div>
        ) : (
          <div className="card text-center" style={{ padding: '3rem', opacity: 0.6 }}>
            <Star size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <p>Select a law section to see it explained simply</p>
          </div>
        )}
      </div>
    </div>
  );
}
