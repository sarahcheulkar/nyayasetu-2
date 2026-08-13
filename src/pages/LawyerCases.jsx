import { Briefcase, Search, Filter } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';

// Mock data for lawyer cases
const lawyerCases = [
  {
    id: 'CR-2023-4589',
    title: 'State vs. Rajesh Kumar',
    court: 'District Court, Saket',
    status: 'Pending Trial',
    nextHearing: '2023-11-15',
    type: 'Criminal Defense',
    client: 'Rajesh Kumar',
    sections: ['IPC 420', 'IPC 406'],
    caseStage: 'Evidence Presentation',
    timeline: [
      { date: '2023-08-10', event: 'FIR Registered', status: 'completed' },
      { date: '2023-08-15', event: 'Bail Granted', status: 'completed' },
      { date: '2023-09-01', event: 'Chargesheet Filed', status: 'completed' },
      { date: '2023-10-05', event: 'Charges Framed', status: 'completed' },
      { date: '2023-11-15', event: 'Witness Examination', status: 'active' },
      { date: 'TBD', event: 'Final Arguments', status: 'pending' },
    ]
  },
  {
    id: 'CV-2023-1102',
    title: 'Sharma vs. Gupta Builders',
    court: 'High Court of Delhi',
    status: 'Adjourned',
    nextHearing: '2023-12-05',
    type: 'Property Dispute',
    client: 'Amit Sharma',
    sections: ['Specific Relief Act'],
    caseStage: 'Cross Examination',
    timeline: [
      { date: '2023-02-14', event: 'Plaint Filed', status: 'completed' },
      { date: '2023-03-20', event: 'Written Statement', status: 'completed' },
      { date: '2023-05-10', event: 'Issues Framed', status: 'completed' },
      { date: '2023-12-05', event: 'Plaintiff Evidence', status: 'active' },
    ]
  },
  {
    id: 'FM-2023-0088',
    title: 'Rao vs. Rao',
    court: 'Family Court, Bandra',
    status: 'Mediation',
    nextHearing: '2023-10-28',
    type: 'Divorce',
    client: 'Priya Rao',
    sections: ['HMA Sec 13'],
    caseStage: 'Mediation Center',
    timeline: [
      { date: '2023-06-01', event: 'Petition Filed', status: 'completed' },
      { date: '2023-07-15', event: 'First Motion', status: 'completed' },
      { date: '2023-10-28', event: 'Mediation Session', status: 'active' },
    ]
  }
];

export default function LawyerCases() {
  const { user } = useAuth();
  const { cases } = useGlobalState();
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());
  const displayCases = isDemo ? lawyerCases : cases;

  const filteredCases = displayCases.filter(c => 
    (c.title || '').toLowerCase().includes(search.toLowerCase()) || 
    (c.id || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.client || c.clientEmail || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Briefcase size={28} /></div>
        <h1 className="page-title">My Cases</h1>
        <p className="page-subtitle">Manage your active case portfolio, hearing schedules, and case timelines.</p>
      </div>
      
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', padding: '1rem' }}>
        <div className="input-group" style={{ flex: 1, margin: 0 }}>
          <Search className="input-icon" size={18} />
          <input 
            type="text" 
            placeholder="Search by Case Title, ID, or Client..." 
            className="input-field" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="btn btn-secondary">
          <Filter size={18} />
          Filter
        </button>
      </div>

      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filteredCases.length === 0 ? (
            <div className="card text-center" style={{ padding: '2rem' }}>No cases found matching your search.</div>
          ) : (
            filteredCases.map(c => {
              const statusVal = c.status || c.stage || 'Active';
              return (
                <div key={c.id} className="card" style={{ cursor: 'pointer', borderLeft: selected?.id === c.id ? '4px solid var(--teal-500)' : undefined }} onClick={() => setSelected(selected?.id === c.id ? null : c)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem' }}>{c.title}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.id}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{c.court}</div>
                    </div>
                    <span className={`badge ${statusVal === 'Pending Trial' || statusVal === 'Mediation' || statusVal === 'Evidence Recording' || statusVal === 'Arguments' ? 'badge-warning' : 'badge-info'}`} style={{ fontSize: '0.65rem' }}>{statusVal}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ fontSize: '0.8rem' }}>📅 Next: <strong style={{ color: 'var(--teal-600)' }}>{c.nextHearing || 'Not Scheduled'}</strong></div>
                    <div style={{ fontSize: '0.8rem' }}>⚖️ {c.type || 'Legal Matter'}</div>
                    <div style={{ fontSize: '0.8rem' }}>👤 Client: {c.client || c.clientEmail || 'N/A'}</div>
                  </div>
                  <div className="tags" style={{ marginTop: '0.625rem' }}>
                    {(c.sections || []).map(s => <span key={s} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{s}</span>)}
                  </div>
                </div>
              );
            })
          )}
        </div>
        
        {selected ? (
          <div className="card animate-slideLeft" style={{ position: 'sticky', top: '5rem', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '0.25rem' }}>{selected.title}</h3>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>Case No: {selected.id}</div>
            
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <button className="btn btn-primary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}>Upload Document</button>
              <button className="btn btn-secondary" style={{ flex: 1, padding: '0.5rem', fontSize: '0.85rem' }}>Update Status</button>
            </div>

            <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '1rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Case Timeline</div>
            <div className="timeline">
              {(selected.timeline || []).map((t, i) => (
                <div key={i} className="timeline-item">
                  <div className={`timeline-dot ${t.status === 'active' ? 'active' : ''}`} />
                  <div className="timeline-date">{t.date}</div>
                  <div className="timeline-content" style={{ fontWeight: t.status === 'active' ? 700 : 400, color: t.status === 'active' ? 'var(--teal-600)' : t.status === 'pending' ? 'var(--text-muted)' : undefined }}>
                    {t.event}
                    {t.status === 'active' && <span className="badge badge-primary" style={{ fontSize: '0.6rem', marginLeft: '0.5rem' }}>CURRENT</span>}
                    {t.status === 'pending' && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>• Pending</span>}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>CURRENT STAGE</div>
              <div style={{ fontWeight: 700, color: 'var(--teal-600)' }}>{selected.caseStage || selected.stage || 'Hearing'}</div>
            </div>
          </div>
        ) : (
          <div className="card text-center" style={{ padding: '3rem', opacity: 0.6, height: 'fit-content' }}>
            <Briefcase size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <p>Select a case to view details and manage timelines</p>
          </div>
        )}
      </div>
    </div>
  );
}
