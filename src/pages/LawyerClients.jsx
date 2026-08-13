import { Users, Search, Phone, Mail, FileText, Plus } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';

// Mock data for lawyer clients
const lawyerClients = [
  {
    id: 'C-001',
    name: 'Amit Sharma',
    phone: '+91 98765 43210',
    email: 'amit.sharma@example.com',
    status: 'Active',
    totalCases: 2,
    activeCases: 1,
    joinDate: '2023-01-15',
    notes: 'Regular client for property matters. Based in South Delhi.'
  },
  {
    id: 'C-002',
    name: 'Priya Rao',
    phone: '+91 99887 76655',
    email: 'priya.rao@example.com',
    status: 'Active',
    totalCases: 1,
    activeCases: 1,
    joinDate: '2023-05-20',
    notes: 'Family court matter (Divorce/Alimony). Prefers weekend meetings.'
  },
  {
    id: 'C-003',
    name: 'Rajesh Kumar',
    phone: '+91 91234 56789',
    email: 'rajesh.k@example.com',
    status: 'Active',
    totalCases: 1,
    activeCases: 1,
    joinDate: '2023-08-05',
    notes: 'Criminal defense - high priority.'
  },
  {
    id: 'C-004',
    name: 'TechCorp India Ltd.',
    phone: '+91 11 2345 6789',
    email: 'legal@techcorp.in',
    status: 'Inactive',
    totalCases: 4,
    activeCases: 0,
    joinDate: '2021-11-10',
    notes: 'Corporate client. Handled labor disputes and vendor contracts.'
  }
];

export default function LawyerClients() {
  const { user } = useAuth();
  const { clients } = useGlobalState();
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());
  const displayClients = isDemo ? lawyerClients : clients;

  const filteredClients = displayClients.filter(c => 
    (c.name || '').toLowerCase().includes(search.toLowerCase()) || 
    (c.email || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || '').includes(search)
  );

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="page-header-icon"><Users size={28} /></div>
          <h1 className="page-title">My Clients</h1>
          <p className="page-subtitle">Manage client directory, contact information, and client histories.</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={18} />
          Add Client
        </button>
      </div>
      
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', padding: '1rem' }}>
        <div className="input-group" style={{ flex: 1, margin: 0 }}>
          <Search className="input-icon" size={18} />
          <input 
            type="text" 
            placeholder="Search by Name, Email, or Phone..." 
            className="input-field" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredClients.length === 0 ? (
            <div className="card text-center" style={{ padding: '2rem' }}>No clients found matching your search.</div>
          ) : (
            filteredClients.map(c => (
              <div key={c.id} className="card" style={{ cursor: 'pointer', borderLeft: selected?.id === c.id ? '4px solid var(--teal-500)' : undefined }} onClick={() => setSelected(selected?.id === c.id ? null : c)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--teal-100)', color: 'var(--teal-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                      {(c.name || 'C').charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>{c.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>ID: {c.id}</div>
                    </div>
                  </div>
                  <span className={`badge ${c.status === 'Active' ? 'badge-primary' : 'badge-secondary'}`} style={{ fontSize: '0.65rem' }}>{c.status || 'Active'}</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Phone size={14} color="var(--text-muted)"/> {c.phone || 'N/A'}</div>
                  <div style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Mail size={14} color="var(--text-muted)"/> {c.email || 'N/A'}</div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {selected ? (
          <div className="card animate-slideLeft" style={{ position: 'sticky', top: '5rem', height: 'fit-content' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--teal-100)', color: 'var(--teal-700)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                {(selected.name || 'C').charAt(0)}
              </div>
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>{selected.name}</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Client since {selected.joinDate || selected.since || 'N/A'}</div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}><Phone size={16}/> Call</button>
              <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}><Mail size={16}/> Email</button>
              <button className="btn btn-primary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}><FileText size={16}/> New Case</button>
            </div>

            <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Client Overview</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem' }}>Total Cases:</span>
                <span style={{ fontWeight: 'bold' }}>{selected.totalCases || selected.cases || 0}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.85rem' }}>Active Cases:</span>
                <span style={{ fontWeight: 'bold', color: 'var(--teal-600)' }}>{selected.activeCases || selected.cases || 0}</span>
              </div>
            </div>

            <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Private Notes</div>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>{selected.notes || 'No notes recorded.'}</p>
          </div>
        ) : (
          <div className="card text-center" style={{ padding: '3rem', opacity: 0.6, height: 'fit-content' }}>
            <Users size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <p>Select a client to view full details</p>
          </div>
        )}
      </div>
    </div>
  );
}
