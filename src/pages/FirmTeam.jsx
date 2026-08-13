import { Users, Search, Mail, Phone, MoreVertical, Briefcase, ArrowLeft } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';
import {
  onFirmRequests,
  acceptFirmRequest,
  denyFirmRequest,
  onFirmMembers,
  assignCaseToLawyer,
  onTasks,
  onTimeLogs,
  onLawyerCases
} from '../firebase/collections';

const teamMembers = [
  { id: 1, name: 'Adv. Sanjay Patil', role: 'Senior Partner', specialization: 'Criminal Law', cases: 14, phone: '+91 98765 43210', email: 'sanjay.p@firm.com' },
  { id: 2, name: 'Adv. Sunita Rao', role: 'Partner', specialization: 'Family Law', cases: 9, phone: '+91 99887 76655', email: 'sunita.r@firm.com' },
  { id: 3, name: 'Adv. Rohan Desai', role: 'Associate', specialization: 'Corporate Law', cases: 21, phone: '+91 91234 56789', email: 'rohan.d@firm.com' },
  { id: 4, name: 'Priya Sharma', role: 'Paralegal', specialization: 'Research & Drafting', cases: 0, phone: '+91 98765 11223', email: 'priya.s@firm.com' },
];

export default function FirmTeam() {
  const { user } = useAuth();
  const { cases } = useGlobalState();
  const [search, setSearch] = useState('');

  const isDemo = ['arjun.sharma@gmail.com', 'rahul.k@lawyersdelhi.com', 'admin@mehtaassociates.in', 'registrar.pune@maharashtra.gov.in'].includes(user?.email?.toLowerCase());

  const [pendingRequests, setPendingRequests] = useState([]);
  const [firmMembers, setFirmMembers] = useState(isDemo ? teamMembers : []);
  const [selectedMember, setSelectedMember] = useState(null);
  
  const [selectedMemberCases, setSelectedMemberCases] = useState([]);
  const [selectedMemberTasks, setSelectedMemberTasks] = useState([]);
  const [selectedMemberTimeLogs, setSelectedMemberTimeLogs] = useState([]);
  const [assigningCaseId, setAssigningCaseId] = useState('');

  // 1. Listen to pendingRequests
  useEffect(() => {
    if (isDemo || !user?.id) return;
    const unsub = onFirmRequests(user.id, (reqs) => {
      setPendingRequests(reqs || []);
    });
    return () => {
      if (unsub) unsub();
    };
  }, [user?.id, isDemo]);

  // 2. Listen to firmMembers
  useEffect(() => {
    if (isDemo || !user?.id) {
      setFirmMembers(teamMembers);
      return;
    }
    const unsub = onFirmMembers(user.id, (mbs) => {
      setFirmMembers(mbs || []);
    });
    return () => {
      if (unsub) unsub();
    };
  }, [user?.id, isDemo]);

  // 3. Listen to selected member's activities
  useEffect(() => {
    if (!selectedMember || isDemo) {
      setSelectedMemberCases([]);
      setSelectedMemberTasks([]);
      setSelectedMemberTimeLogs([]);
      return;
    }

    const unsubCases = onLawyerCases(selectedMember.id, (c) => setSelectedMemberCases(c || []));
    const unsubTasks = onTasks(selectedMember.id, (t) => setSelectedMemberTasks(t || []));
    const unsubLogs = onTimeLogs(selectedMember.id, (l) => setSelectedMemberTimeLogs(l || []));

    return () => {
      if (unsubCases) unsubCases();
      if (unsubTasks) unsubTasks();
      if (unsubLogs) unsubLogs();
    };
  }, [selectedMember, isDemo]);

  const handleAcceptRequest = async (req) => {
    try {
      await acceptFirmRequest(req.id, req.lawyerId, user.id, user.name || 'Law Firm', req.lawyerName);
      alert('Request accepted successfully.');
    } catch (e) {
      alert(`Error accepting request: ${e.message}`);
    }
  };

  const handleDenyRequest = async (req) => {
    try {
      await denyFirmRequest(req.id, req.lawyerId, user.name || 'Law Firm');
      alert('Request declined.');
    } catch (e) {
      alert(`Error denying request: ${e.message}`);
    }
  };

  const handleAssignCase = async () => {
    if (!assigningCaseId || !selectedMember) return;
    const caseObj = cases.find(c => c.id === assigningCaseId);
    if (!caseObj) return;

    try {
      await assignCaseToLawyer(caseObj.citizenId, caseObj.id, selectedMember.id, selectedMember.name, user.name);
      alert(`Case successfully assigned to ${selectedMember.name}!`);
      setAssigningCaseId('');
    } catch (e) {
      alert(`Error assigning case: ${e.message}`);
    }
  };

  const filteredTeam = firmMembers.filter(m => 
    (m.name || '').toLowerCase().includes(search.toLowerCase()) || 
    (m.specialization || '').toLowerCase().includes(search.toLowerCase()) ||
    (m.role || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container animate-fadeIn">
      {selectedMember ? (
        <div className="animate-fadeIn">
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedMember(null)} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <ArrowLeft size={16} /> Back to Team
            </button>
            <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Activities & Progress for {selectedMember.name}</h3>
          </div>

          <div className="grid-3 mb-6">
            <div className="card text-center">
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary-color)' }}>{selectedMemberCases.length}</div>
              <div className="stat-label">Assigned Cases</div>
            </div>
            <div className="card text-center">
              <div style={{ fontSize: '2rem', fontWeight: 900, color: '#f59e0b' }}>{selectedMemberTasks.filter(t => !t.completed).length}</div>
              <div className="stat-label">Pending Tasks</div>
            </div>
            <div className="card text-center">
              <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10b981' }}>{selectedMemberTimeLogs.reduce((a, t) => a + (t.hours || 0), 0)}h</div>
              <div className="stat-label">Total Logged Hours</div>
            </div>
          </div>

          {/* Case Assignment Panel */}
          <div className="card mb-6">
            <h4 className="mb-4">Assign Case to {selectedMember.name}</h4>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <select 
                className="form-select" 
                style={{ flex: 1, minWidth: 250 }} 
                value={assigningCaseId} 
                onChange={e => setAssigningCaseId(e.target.value)}
              >
                <option value="">-- Select a Case to Assign --</option>
                {cases.filter(c => c.lawyerId !== selectedMember.id).map(c => (
                  <option key={c.id} value={c.id}>{c.title || c.case} ({c.id})</option>
                ))}
              </select>
              <button 
                className="btn btn-primary" 
                onClick={handleAssignCase} 
                disabled={!assigningCaseId}
              >
                Assign Case
              </button>
            </div>
          </div>

          <div className="grid-2">
            {/* Active Cases */}
            <div className="card">
              <h4 className="mb-4">Cases</h4>
              {selectedMemberCases.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>No cases assigned.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {selectedMemberCases.map(c => (
                    <div key={c.id} style={{ padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.title || c.case}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Court: {c.court} • Stage: {c.stage}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Time Logs */}
            <div className="card">
              <h4 className="mb-4">Recent Time Logs</h4>
              {selectedMemberTimeLogs.length === 0 ? (
                <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>No time logs recorded.</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {selectedMemberTimeLogs.slice(0, 5).map(l => (
                    <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{l.task || 'Legal Work'}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.case} • {l.date}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>₹{l.billing?.toLocaleString()}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{l.hours}h</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="page-header-icon"><Users size={28} /></div>
              <h1 className="page-title">Firm Team & Staff</h1>
              <p className="page-subtitle">Manage your law firm's associates, partners, and paralegals.</p>
            </div>
          </div>

          {/* Connection Requests */}
          {pendingRequests.length > 0 && (
            <div className="card mb-6" style={{ borderLeft: '4px solid var(--primary-color)' }}>
              <h4 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                🔔 Pending Connection Requests ({pendingRequests.length})
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {pendingRequests.map(req => (
                  <div key={req.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{req.lawyerName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.lawyerEmail}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-primary btn-sm" onClick={() => handleAcceptRequest(req)}>Accept</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => handleDenyRequest(req)}>Deny</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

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

          {filteredTeam.length === 0 ? (
            <div className="card text-center" style={{ padding: '2.5rem', color: 'var(--text-muted)' }}>
              <Users size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <h3>No Active Team Members Connected</h3>
              <p style={{ maxWidth: 450, margin: '0.5rem auto 1.5rem', fontSize: '0.85rem', lineHeight: 1.5 }}>
                Share your unique Law Firm ID or email with your advocates. They can request to connect with you from their advocate console.
              </p>
              <div style={{ maxWidth: 400, margin: '0 auto', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', border: '1px solid var(--border-light)', display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'left' }}>
                <div style={{ fontSize: '0.8rem' }}>Your Firm ID (Copy & Share):</div>
                <div style={{ background: 'var(--bg-overlay)', padding: '0.5rem', borderRadius: '0.375rem', fontFamily: 'monospace', fontSize: '0.85rem', userSelect: 'all', textAlign: 'center', fontWeight: 700 }}>
                  {user?.id}
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>Your Registered Email:</div>
                <div style={{ background: 'var(--bg-overlay)', padding: '0.5rem', borderRadius: '0.375rem', fontFamily: 'monospace', fontSize: '0.85rem', textAlign: 'center', fontWeight: 700 }}>
                  {user?.email}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid-3">
              {filteredTeam.map(member => (
                <div key={member.id} id={`firm-member-${member.id}`} className="card hover-card" style={{ cursor: 'pointer', transition: 'transform 0.2s' }} onClick={() => setSelectedMember(member)}>
                  <div style={{ display: 'flex', gap: '0.875rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, #0d9488, #14b8a6)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', flexShrink: 0 }}>
                      {(member.name || 'L').split(' ').slice(-1).map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700 }}>{member.name}</div>
                      <span className="badge badge-primary" style={{ fontSize: '0.6rem', marginTop: '0.25rem' }}>{member.role || 'Associate'}</span>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>{member.specialization || 'Advocate & Legal Counsel'}</div>
                    </div>
                  </div>
                  {(member.experience || member.rating) && (
                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${[member.experience, member.rating].filter(Boolean).length}, 1fr)`, gap: '0.5rem', marginBottom: '1rem' }}>
                      {member.experience && (
                        <div style={{ textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.5rem' }}>
                          <div style={{ fontWeight: 800, color: '#7c3aed', fontSize: '1rem' }}>{member.experience}yr</div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Experience</div>
                        </div>
                      )}
                      {member.rating && (
                        <div style={{ textAlign: 'center', background: 'var(--bg-secondary)', borderRadius: '0.625rem', padding: '0.5rem' }}>
                          <div style={{ fontWeight: 800, color: '#f59e0b', fontSize: '1rem' }}>{member.rating}</div>
                          <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Rating</div>
                        </div>
                      )}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-ghost btn-sm w-full" style={{ justifyContent: 'center' }}>Review Activities</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
