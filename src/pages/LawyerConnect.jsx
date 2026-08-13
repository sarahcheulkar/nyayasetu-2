import { useState, useMemo, useEffect } from 'react';
import { Search, Star, Phone, Mail, MessageCircle, Filter, MapPin, Scale, CheckCircle, UserCheck, Loader2 } from 'lucide-react';
import { specializations, locations } from '../data/lawyers';
import { collection, onSnapshot, query, orderBy, addDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

export default function LawyerConnect() {
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [spec, setSpec] = useState('All');
  const [loc, setLoc] = useState('All');
  const [proBono, setProBono] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLawyer, setNewLawyer] = useState({ name: '', specialization: 'Criminal Law', location: 'Delhi', phone: '', email: '', fee: '₹0 / hearing', proBono: false, experience: 5, rating: 5.0, reviews: 0 });

  const handleAddLawyer = async (e) => {
    e.preventDefault();
    if (!db) return;
    try {
      await addDoc(collection(db, 'lawyers'), { ...newLawyer, cases: 0, verified: true, courts: ['High Court'] });
      setShowAddModal(false);
      setNewLawyer({ name: '', specialization: 'Criminal Law', location: 'Delhi', phone: '', email: '', fee: '₹0 / hearing', proBono: false, experience: 5, rating: 5.0, reviews: 0 });
    } catch (err) {
      console.error(err);
    }
  };

  const seedFamousLawyers = async () => {
    if (!db) return;
    const famous = [
      { name: 'Harish Salve', specialization: 'Constitutional Law', location: 'Delhi', phone: '+91 98111 22233', email: 'office@hsalve.in', fee: '₹5L+ / hearing', proBono: false, experience: 45, rating: 4.9, reviews: 1520, verified: true, courts: ['Supreme Court', 'International Court of Justice'], cases: 5400 },
      { name: 'Mukul Rohatgi', specialization: 'Corporate Law', location: 'Delhi', phone: '+91 98111 33344', email: 'contact@mrohatgi.com', fee: '₹4L+ / hearing', proBono: false, experience: 40, rating: 4.8, reviews: 1200, verified: true, courts: ['Supreme Court', 'Delhi High Court'], cases: 4800 },
      { name: 'Abhishek Manu Singhvi', specialization: 'Constitutional Law', location: 'Delhi', phone: '+91 98111 44455', email: 'ams@singhvichambers.in', fee: '₹3.5L+ / hearing', proBono: false, experience: 38, rating: 4.8, reviews: 980, verified: true, courts: ['Supreme Court'], cases: 4200 },
      { name: 'Indira Jaising', specialization: 'Human Rights Law', location: 'Mumbai', phone: '+91 98222 55566', email: 'office@lawyerscollective.org', fee: 'Pro Bono Available', proBono: true, experience: 45, rating: 4.9, reviews: 2100, verified: true, courts: ['Supreme Court', 'Bombay High Court'], cases: 6100 }
    ];
    for (let l of famous) {
      await addDoc(collection(db, 'lawyers'), l);
    }
  };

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
    let result = lawyers.filter(l => {
      const matchSearch = !search || l.name.toLowerCase().includes(search.toLowerCase()) ||
        l.specialization.toLowerCase().includes(search.toLowerCase());
      const matchSpec = spec === 'All' || l.specialization === spec;
      const matchLoc = loc === 'All' || l.location === loc;
      
      // Pro-Bono Matchmaking Algorithm:
      // If citizen is indigent, match with explicitly pro-bono lawyers OR junior lawyers (<5 yrs exp) who need case experience
      const matchBono = !proBono || l.proBono || l.experience <= 5;
      
      return matchSearch && matchSpec && matchLoc && matchBono;
    });

    if (proBono) {
      // Prioritize junior lawyers needing experience, then established pro-bono
      result.sort((a, b) => a.experience - b.experience);
    }
    
    return result;
  }, [search, spec, loc, proBono, lawyers]);

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Scale size={28} /></div>
        <h1 className="page-title">Lawyer & Pro Bono Connect</h1>
        <p className="page-subtitle">Find verified advocates across India. Filter by specialization, location, and pro bono availability. NALSA provides completely FREE legal aid.</p>
      </div>

      <div className="alert alert-success mb-6" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CheckCircle size={20} color="var(--color-success)" />
          <p style={{ margin: 0, fontSize: '0.875rem' }}>
            <strong>Free Legal Aid:</strong> If you cannot afford a lawyer, NALSA provides 100% FREE legal assistance.
            Call <strong style={{ fontFamily: 'monospace' }}>15100</strong> anytime.
          </p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn btn-primary btn-sm" style={{ whiteSpace: 'nowrap' }}>+ Add Lawyer</button>
      </div>

      {/* Add Lawyer Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="modal-content card" onClick={e => e.stopPropagation()} style={{ padding: '2rem', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ marginTop: 0, marginBottom: '1.5rem' }}>Add Personal Lawyer</h2>
            <form onSubmit={handleAddLawyer} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div><label>Name</label><input required className="form-input" value={newLawyer.name} onChange={e => setNewLawyer({...newLawyer, name: e.target.value})} placeholder="Advocate Name" /></div>
              <div><label>Phone</label><input required className="form-input" value={newLawyer.phone} onChange={e => setNewLawyer({...newLawyer, phone: e.target.value})} placeholder="+91..." /></div>
              <div><label>Email</label><input required type="email" className="form-input" value={newLawyer.email} onChange={e => setNewLawyer({...newLawyer, email: e.target.value})} placeholder="lawyer@example.com" /></div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}><label>Specialization</label><select className="form-select" value={newLawyer.specialization} onChange={e => setNewLawyer({...newLawyer, specialization: e.target.value})}>{specializations.map(s => <option key={s}>{s}</option>)}</select></div>
                <div style={{ flex: 1 }}><label>Location</label><select className="form-select" value={newLawyer.location} onChange={e => setNewLawyer({...newLawyer, location: e.target.value})}>{locations.map(l => <option key={l}>{l}</option>)}</select></div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Lawyer</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
              </div>
              <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem', textAlign: 'center' }}>
                <button type="button" onClick={seedFamousLawyers} className="btn btn-ghost btn-sm" style={{ color: 'var(--teal-600)' }}>Seed Famous Lawyers (Demo)</button>
              </div>
            </form>
          </div>
        </div>
      )}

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
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.875rem', whiteSpace: 'nowrap' }} title="Smart Matchmaking: Connects you with free legal aid or junior lawyers gaining experience">
            <input id="probono-filter" type="checkbox" checked={proBono} onChange={e => setProBono(e.target.checked)}
              style={{ accentColor: 'var(--teal-600)', width: 16, height: 16 }} />
            Indigent / Low Income Citizen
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
