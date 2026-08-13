import { Users, Search, Mail, Phone, MoreVertical, Briefcase } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const teamMembers = [
  { id: 1, name: 'Adv. Sanjay Patil', role: 'Senior Partner', specialization: 'Criminal Law', cases: 14, phone: '+91 98765 43210', email: 'sanjay.p@firm.com' },
  { id: 2, name: 'Adv. Sunita Rao', role: 'Partner', specialization: 'Family Law', cases: 9, phone: '+91 99887 76655', email: 'sunita.r@firm.com' },
  { id: 3, name: 'Adv. Rohan Desai', role: 'Associate', specialization: 'Corporate Law', cases: 21, phone: '+91 91234 56789', email: 'rohan.d@firm.com' },
  { id: 4, name: 'Priya Sharma', role: 'Paralegal', specialization: 'Research & Drafting', cases: 0, phone: '+91 98765 11223', email: 'priya.s@firm.com' },
];

export default function FirmTeam() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());
  const displayTeam = isDemo ? teamMembers : [];

  const filteredTeam = displayTeam.filter(m => 
    (m.name || '').toLowerCase().includes(search.toLowerCase()) || 
    (m.specialization || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.role || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-header-icon"><Users size={28} /></div>
          <h1 className="page-title">Firm Team & Staff</h1>
          <p className="page-subtitle">Manage your law firm's associates, partners, and paralegals.</p>
        </div>
        <button className="btn btn-primary">
          <Users size={18} />
          Add Member
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
        <div className="input-group" style={{ margin: 0 }}>
          <Search className="input-icon" size={18} />
          <input 
            type="text" 
            placeholder="Search by name, role, or specialization..." 
            className="input-field" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-3">
        {filteredTeam.length === 0 ? (
          <div className="card text-center" style={{ padding: '2rem', gridColumn: 'span 3', color: 'var(--text-muted)' }}>
            No team members registered.
          </div>
        ) : (
          filteredTeam.map(member => (
            <div key={member.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--teal-100)', color: 'var(--teal-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 'bold' }}>
                    {(member.name || 'U').charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{member.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--teal-600)', fontWeight: 600 }}>{member.role}</div>
                  </div>
                </div>
                <button className="btn btn-ghost btn-icon btn-sm"><MoreVertical size={16}/></button>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Briefcase size={14} color="var(--text-muted)"/> <span>{member.specialization}</span>
                </div>
                {member.cases > 0 && (
                  <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ display: 'inline-block', width: 14, textAlign: 'center' }}>⚖️</span> 
                    <span><strong style={{ color: 'var(--text-main)' }}>{member.cases}</strong> Active Cases</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}><Phone size={14}/> Call</button>
                <button className="btn btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.8rem' }}><Mail size={14}/> Email</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
