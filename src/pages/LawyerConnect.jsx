import { useState, useMemo, useEffect } from 'react';
import { Search, Star, Phone, Mail, MessageCircle, Filter, MapPin, Scale, CheckCircle, UserCheck, Loader2 } from 'lucide-react';
import { specializations, locations } from '../data/lawyers';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function LawyerConnect() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('All');
  const [loc, setLoc] = useState('All');
  const [proBono, setProBono] = useState(false);

  useEffect(() => {
    if (!db) {
      setLoading(false);
      return;
    }
    const q = query(collection(db, 'lawyers'), orderBy('rating', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLawyers(fetched);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching lawyers:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filtered = useMemo(() => {
    return lawyers.filter(l => {
      const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.specialization.toLowerCase().includes(search.toLowerCase());
      const matchSpec = spec === 'All' || l.specialization === spec;
      const matchLoc = loc === 'All' || l.location === loc;
      const matchBono = !proBono || l.proBono;
      return matchSearch && matchSpec && matchLoc && matchBono;
    });
  }, [search, spec, loc, proBono, lawyers]);

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Scale size={28} /></div>
        <h1 className="page-title">Lawyer & Pro Bono Connect</h1>
        <p className="page-subtitle">Find verified advocates across India. Filter by specialization, location, and pro bono availability. NALSA provides completely FREE legal aid.</p>
      </div>

      <div className="alert alert-success mb-6" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <CheckCircle size={20} color="var(--color-success)" />
        <p style={{ margin: 0, fontSize: '0.875rem' }}>
          <strong>Free Legal Aid:</strong> If you cannot afford a lawyer, NALSA provides 100% FREE legal assistance.
          Call <strong style={{ fontFamily: 'monospace' }}>15100</strong> anytime. Women, children, SC/ST, disabled, and income &lt; ₹3 Lakh/year are eligible.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="card mb-6">
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
            <Search size={16} className="search-icon" />
            <input id="lawyer-search" className="form-input" style={{ paddingLeft: '2.5rem' }}
              placeholder="Search by name, specialization..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select id="lawyer-spec-filter" className="form-select" style={{ maxWidth: 240 }} value={spec} onChange={e => setSpec(e.target.value)}>
            {specializations.map(s => <option key={s}>{s}</option>)}
          </select>
          <select id="lawyer-loc-filter" className="form-select" style={{ maxWidth: 180 }} value={loc} onChange={e => setLoc(e.target.value)}>
            {locations.map(l => <option key={l}>{l}</option>)}
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap' }}>
            <input id="probono-filter" type="checkbox" checked={proBono} onChange={e => setProBono(e.target.checked)}
              style={{ accentColor: 'var(--teal-600)', width: 16, height: 16 }} />
            Pro Bono / Free Only
          </label>
        </div>
        <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          Showing <strong>{filtered.length}</strong> advocates
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <Loader2 size={40} className="spin mx-auto text-teal-600 mb-4" />
          <p>Loading advocates...</p>
        </div>
      ) : (
        <div className="grid-auto">
          {filtered.map(lawyer => (
            <div key={lawyer.id} id={`lawyer-card-${lawyer.id}`} className="lawyer-card">
              <div style={{ display: 'flex', gap: '0.875rem', marginBottom: '0.875rem' }}>
                <div className="lawyer-avatar">{lawyer.avatar || '👩‍⚖️'}</div>
                <div className="lawyer-meta" style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <div className="lawyer-name truncate">{lawyer.name}</div>
                    {lawyer.verified && <UserCheck size={14} color="#0d9488" title="Verified" />}
                  </div>
                  <div className="lawyer-spec">{lawyer.specialization}</div>
                  <div className="rating">
                    <Star size={12} fill="#f59e0b" color="#f59e0b" />
                    <span>{lawyer.rating}</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({lawyer.reviews})</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.375rem', marginBottom: '0.875rem' }}>
                <span className="badge badge-primary">{lawyer.experience}y exp</span>
                <span className={`badge ${lawyer.proBono ? 'badge-success' : 'badge-gray'}`}>
                  {lawyer.proBono ? '✅ Pro Bono' : 'Paid'}
                </span>
                {lawyer.highCourt && <span className="badge badge-info">HC Practitioner</span>}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', marginBottom: '0.875rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <MapPin size={13} /> {lawyer.location}
              </div>

              <div style={{ marginBottom: '0.875rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {lawyer.courts?.join(' • ') || ''}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <div style={{ fontWeight: 800, color: lawyer.proBono ? 'var(--color-success)' : 'var(--text-primary)', fontSize: '0.9rem' }}>
                  {lawyer.fee}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lawyer.cases} cases</div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <a id={`lawyer-call-${lawyer.id}`} href={`tel:${lawyer.phone}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }} title="Call">
                  <Phone size={14} /> Call
                </a>
                <a id={`lawyer-whatsapp-${lawyer.id}`} href={`https://wa.me/${lawyer.phone?.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm" title="WhatsApp" style={{ flex: 1, justifyContent: 'center' }}>
                  <MessageCircle size={14} /> WhatsApp
                </a>
                <a id={`lawyer-email-${lawyer.id}`} href={`mailto:${lawyer.email}`} className="btn btn-ghost btn-icon btn-sm" title="Email">
                  <Mail size={14} />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center card" style={{ padding: 'var(--space-12)' }}>
          <Scale size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3>No advocates found</h3>
          <p>Try adjusting your filters or search terms</p>
        </div>
      )}
    </div>
  );
}
