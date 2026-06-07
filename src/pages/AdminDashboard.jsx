import { useState, useEffect } from 'react';
import { Shield, Users, Database, RefreshCw, CheckCircle, Scale, FileText, AlertTriangle, Check, X, Settings, Trash2, Activity, PieChart, TrendingUp, Key } from 'lucide-react';
import { getAllUsers, setUserRole, setUserAdmin, verifyUser, getAllFIRs, updateFIRStatus, addLawyer, deleteLawyer, getGlobalSettings, updateGlobalSettings } from '../firebase/collections';
import { db } from '../firebase/config';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { lawyers as initialMockLawyers } from '../data/lawyers';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, AreaChart, Area, PieChart as RechartsPie, Pie, Cell } from 'recharts';

// Mock Data for Analytics
const userGrowthData = [
  { name: 'Jan', users: 120 }, { name: 'Feb', users: 210 }, { name: 'Mar', users: 380 },
  { name: 'Apr', users: 510 }, { name: 'May', users: 840 }, { name: 'Jun', users: 1250 },
];
const activityData = [
  { name: 'FIRs Filed', value: 45 }, { name: 'RTI Queries', value: 30 },
  { name: 'Legal Advice', value: 60 }, { name: 'Case Tracked', value: 20 },
];
const COLORS = ['#0d9488', '#3b82f6', '#f59e0b', '#8b5cf6'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { globalSettings, setGlobalSettings } = useGlobalState();
  const [activeTab, setActiveTab] = useState('overview');
  const [usersList, setUsersList] = useState([]);
  const [firsList, setFirsList] = useState([]);
  const [lawyersList, setLawyersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [msg, setMsg] = useState('');
  const [passcode, setPasscode] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');

  // Settings state
  const [localSettings, setLocalSettings] = useState(globalSettings || {});

  useEffect(() => {
    if (isUnlocked) loadData();
  }, [isUnlocked]);

  useEffect(() => {
    if (globalSettings) setLocalSettings(globalSettings);
  }, [globalSettings]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (user?.id?.startsWith('DEMO')) {
        // --- DEMO MODE MOCK DATA ---
        setUsersList([
          { id: 'DEMO-1', name: 'Rahul Sharma', email: 'rahul@example.com', role: 'citizen', status: 'active', joinedDate: '2023-10-01' },
          { id: 'DEMO-2', name: 'Priya Verma', email: 'priya@example.com', role: 'lawyer', status: 'pending_verification', joinedDate: '2023-10-05' },
          { id: 'DEMO-3', name: 'Amit Police', email: 'amit@police.gov.in', role: 'police', status: 'active', joinedDate: '2023-09-15' }
        ]);
        setFirsList([
          { id: 'FIR-101', title: 'Theft at Market', status: 'pending', createdAt: new Date() },
          { id: 'FIR-102', title: 'Cyber Fraud', status: 'approved', createdAt: new Date() }
        ]);
        setLawyersList(initialMockLawyers || []);
        
        const demoSettings = {
          enableSmartFIR: true, enableEvidenceLocker: true, enableLawyerConnect: true,
          enableRTIGenerator: true, enableCyberCrime: true, enableSituationAnalyzer: true,
          enableDecisionSupport: true, enableContractAnalyzer: true, maintenanceMode: false
        };
        setLocalSettings(demoSettings);
        setGlobalSettings(demoSettings);
      } else {
        // --- REAL FIRESTORE DATA ---
        const u = await getAllUsers();
        setUsersList(u);
        const f = await getAllFIRs();
        setFirsList(f);
        const s = await getGlobalSettings();
        setLocalSettings(s);
        setGlobalSettings(s);
        // Fetch lawyers from db (simplified using raw getDocs for admin)
        const { getDocs, collection } = await import('firebase/firestore');
        const ls = await getDocs(collection(db, 'lawyers'));
        setLawyersList(ls.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    } catch (err) {
      console.error(err);
      setMsg('Failed to load data. Are you an Admin in the database?');
    }
    setLoading(false);
  };

  // ── Actions ──
  const handleRoleChange = async (uid, newRole) => {
    try {
      await setUserRole(uid, newRole);
      setUsersList(usersList.map(u => u.id === uid ? { ...u, role: newRole } : u));
    } catch (err) { alert("Failed to change role."); }
  };

  const handleAdminToggle = async (uid, isAdmin) => {
    if (uid === user?.uid && !isAdmin) {
      if (!confirm("Remove yourself from Admin? You won't be able to undo this!")) return;
    }
    try {
      await setUserAdmin(uid, isAdmin);
      setUsersList(usersList.map(u => u.id === uid ? { ...u, isAdmin } : u));
    } catch (err) { alert("Failed to change admin status."); }
  };

  const handleVerifyUser = async (uid) => {
    try {
      await verifyUser(uid);
      setUsersList(usersList.map(u => u.id === uid ? { ...u, status: 'active' } : u));
      setMsg('User verified!'); setTimeout(() => setMsg(''), 3000);
    } catch (err) { alert("Failed to verify user."); }
  };

  const handleFIRAction = async (firId, status) => {
    try {
      await updateFIRStatus(firId, status);
      setFirsList(firsList.map(f => f.id === firId ? { ...f, status } : f));
      setMsg(`FIR marked as ${status}`); setTimeout(() => setMsg(''), 3000);
    } catch (err) { alert(`Failed to update FIR status.`); }
  };

  const seedLawyers = async () => {
    if (!confirm("This will upload local mock lawyers to Firestore. Continue?")) return;
    setSeeding(true); setMsg('');
    try {
      let count = 0;
      for (const lawyer of initialMockLawyers) {
        await setDoc(doc(db, 'lawyers', String(lawyer.id)), lawyer);
        count++;
      }
      setMsg(`Successfully seeded ${count} lawyers to Firestore!`);
    } catch (err) { console.error(err); setMsg("Failed to seed lawyers."); }
    setSeeding(false);
  };

  const saveSettings = async () => {
    try {
      await updateGlobalSettings(localSettings);
      setGlobalSettings(localSettings);
      setMsg('Global Settings updated! Features toggled.');
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { alert("Failed to update settings"); }
  };

  const toggleSetting = (key) => {
    setLocalSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDeleteLawyer = async (id) => {
    if (!confirm("Are you sure you want to delete this lawyer from the directory?")) return;
    try {
      await deleteLawyer(id);
      setLawyersList(lawyersList.filter(l => l.id !== id));
      setMsg('Lawyer deleted successfully.'); setTimeout(() => setMsg(''), 3000);
    } catch (e) { alert("Failed to delete lawyer."); }
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (passcode === 'admin2026') {
      try {
        // Automatically make them an admin if they aren't one already
        if (user && !user.isAdmin) {
          setPasscodeError('Elevating your account to Super Admin...');
          
          if (user.id.startsWith('DEMO')) {
             // Handle Demo Users locally since they can't write to Firestore
             const updatedUser = { ...user, isAdmin: true, role: 'admin' };
             localStorage.setItem('ns_user', JSON.stringify(updatedUser));
             window.location.reload();
             return;
          }

          await setDoc(doc(db, 'users', user.id), { isAdmin: true, role: 'admin' }, { merge: true });
          
          // Force reload to refresh AuthContext
          window.location.reload();
          return;
        }
      } catch (err) {
        console.error("ELEVATION ERROR:", err);
        alert("Failed to elevate account: " + err.message);
        setPasscodeError('');
        return; // STOP execution here, do not unlock!
      }
      
      // If we are already an admin, or elevation succeeded, unlock it:
      setIsUnlocked(true); setPasscodeError('');
    } else { setPasscodeError('Incorrect passcode'); }
  };

  if (!isUnlocked) {
    return (
      <div className="page-container animate-fadeIn text-center py-12" style={{ maxWidth: '400px', margin: '0 auto' }}>
        <Shield size={64} className="mx-auto mb-4" color="var(--teal-600)" />
        <h2 style={{ marginBottom: '0.5rem' }}>Enterprise Admin Console</h2>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Please authenticate with the Host Passcode.</p>
        <form onSubmit={handleUnlock} className="card">
          <input type="password" className="form-input mb-4 text-center" placeholder="Passcode"
            value={passcode} onChange={(e) => setPasscode(e.target.value)} autoFocus
            style={{ fontSize: '1.2rem', letterSpacing: '0.2em' }} />
          {passcodeError && <div style={{ color: 'var(--color-danger)', fontSize: '0.875rem', marginBottom: '1rem' }}>{passcodeError}</div>}
          <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center' }}>
            <Key size={18} /> Authenticate
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="page-container animate-fadeIn" style={{ maxWidth: '1200px' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div className="page-header-icon"><Shield size={28} /></div>
        <h1 className="page-title">Super Admin Console</h1>
        <p className="page-subtitle">Central control hub for analytics, user verification, FIRs, and feature flags.</p>
      </div>

      {msg && (
        <div className="alert alert-success mb-6 animate-scaleIn" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CheckCircle size={20} color="var(--color-success)" />
          <p style={{ margin: 0, fontWeight: 600 }}>{msg}</p>
        </div>
      )}

      {/* HORIZONTAL TABS */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', borderBottom: '2px solid var(--border-light)', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {[
          { id: 'overview', label: 'Analytics Hub', icon: Activity },
          { id: 'users', label: 'User Verification', icon: Users },
          { id: 'firs', label: 'Pending FIRs', icon: FileText },
          { id: 'lawyers', label: 'Lawyers', icon: Scale },
          { id: 'settings', label: 'Feature Flags', icon: Settings },
          { id: 'database', label: 'Database', icon: Database },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              padding: '0.75rem 1.25rem', fontWeight: 600, borderRadius: '0.5rem 0.5rem 0 0',
              borderBottom: activeTab === tab.id ? '3px solid var(--teal-600)' : '3px solid transparent',
              color: activeTab === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
              display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0, transition: 'all 0.2s'
            }}>
            <tab.icon size={18} /> {tab.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB (ANALYTICS) */}
      {activeTab === 'overview' && (
        <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Total Users</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{usersList.length || 1,250}</div>
              <div style={{ color: 'var(--color-success)', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem' }}>
                <TrendingUp size={14} /> +12% this month
              </div>
            </div>
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>Pending FIRs</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>{firsList.filter(f=>f.status==='pending').length}</div>
              <div style={{ color: 'var(--color-warning)', fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>Requires Attention</div>
            </div>
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.5rem' }}>System Health</div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-success)' }}>99.9%</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem' }}>All services operational</div>
            </div>
          </div>

          {/* Charts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
            <div className="card" style={{ height: '350px', padding: '1.5rem' }}>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>User Growth (Mock)</h3>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={userGrowthData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--teal-600)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--teal-600)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <RechartsTooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                  <Area type="monotone" dataKey="users" stroke="var(--teal-600)" fillOpacity={1} fill="url(#colorUsers)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="card" style={{ height: '350px', padding: '1.5rem' }}>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem' }}>Platform Activity (Mock)</h3>
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie data={activityData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                    {activityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                </RechartsPie>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', marginTop: '-20px' }}>
                {activityData.map((entry, idx) => (
                  <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', fontWeight: 600 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS[idx] }} /> {entry.name}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USER MANAGEMENT TAB */}
      {activeTab === 'users' && (
        <div className="card animate-fadeIn">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>User Access Control</h3>
            <button className="btn btn-ghost btn-sm" onClick={loadData}>
              <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-light)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.75rem' }}>User</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Role</th>
                  <th style={{ padding: '0.75rem' }}>Permissions</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)', transition: 'background 0.2s' }} className="hover:bg-secondary">
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ fontWeight: 600 }}>{u.name || 'Unknown'}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{u.email}</div>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {u.status === 'pending_verification' ? (
                        <span className="badge badge-warning" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}><AlertTriangle size={12} /> Pending</span>
                      ) : (
                        <span className="badge badge-success">Verified</span>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <select className="form-select" style={{ padding: '0.25rem', fontSize: '0.8rem', borderRadius: '0.25rem' }}
                        value={u.role || 'citizen'} onChange={e => handleRoleChange(u.id, e.target.value)}>
                        <option value="citizen">Citizen</option>
                        <option value="lawyer">Lawyer</option>
                        <option value="student">Law Student</option>
                        <option value="court">Court Official</option>
                      </select>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}>
                        <input type="checkbox" checked={u.isAdmin || false} onChange={e => handleAdminToggle(u.id, e.target.checked)} />
                        {u.isAdmin ? <span style={{ color: 'var(--color-primary)' }}>Super Admin</span> : 'Standard'}
                      </label>
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                      {u.status === 'pending_verification' && (
                        <button className="btn btn-primary btn-sm" onClick={() => handleVerifyUser(u.id)}>Verify Account</button>
                      )}
                    </td>
                  </tr>
                ))}
                {usersList.length === 0 && !loading && (
                  <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FIR MANAGEMENT TAB */}
      {activeTab === 'firs' && (
        <div className="card animate-fadeIn">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Pending FIR Queue</h3>
            <button className="btn btn-ghost btn-sm" onClick={loadData}>
              <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {firsList.length === 0 && !loading && (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', background: 'var(--bg-secondary)', borderRadius: '1rem' }}>
                <CheckCircle size={48} className="mx-auto mb-2" style={{ opacity: 0.3 }} />
                <p>No pending FIRs in the queue.</p>
              </div>
            )}
            {firsList.map(fir => (
              <div key={fir.id} style={{ border: '1px solid var(--border-light)', borderRadius: '0.75rem', padding: '1.25rem', background: 'var(--bg-secondary)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h4 style={{ margin: '0 0 0.25rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {fir.incidentLabel || fir.incidentType}
                    </h4>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>Reported by: <strong>{fir.complainantName}</strong> &bull; Date: {fir.incidentDate}</p>
                  </div>
                  <div>
                    {fir.status === 'pending' && <span className="badge badge-warning">Awaiting Review</span>}
                    {fir.status === 'approved' && <span className="badge badge-success">Approved & Filed</span>}
                    {fir.status === 'rejected' && <span className="badge badge-danger">Rejected</span>}
                  </div>
                </div>
                
                <details style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>
                  <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--teal-600)', padding: '0.5rem 0' }}>View Full FIR Transcript</summary>
                  <pre style={{ marginTop: '0.5rem', padding: '1rem', background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: '0.5rem', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.8rem', lineHeight: 1.5 }}>
                    {fir.firText}
                  </pre>
                </details>

                {fir.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '0.75rem', borderTop: '1px solid var(--border-light)', paddingTop: '1rem' }}>
                    <button className="btn btn-primary btn-sm" onClick={() => handleFIRAction(fir.id, 'approved')}>
                      <Check size={14} /> Approve & Digitally File
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleFIRAction(fir.id, 'rejected')}>
                      <X size={14} /> Reject FIR
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LAWYERS TAB */}
      {activeTab === 'lawyers' && (
        <div className="card animate-fadeIn">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <h3 style={{ margin: 0 }}>Lawyer Directory Control</h3>
            <button className="btn btn-ghost btn-sm" onClick={loadData}>
              <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border-light)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.75rem' }}>Name</th>
                  <th style={{ padding: '0.75rem' }}>Specialization</th>
                  <th style={{ padding: '0.75rem' }}>Location</th>
                  <th style={{ padding: '0.75rem' }}>Verified</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {lawyersList.map(l => (
                  <tr key={l.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '0.75rem', fontWeight: 600 }}>{l.name}</td>
                    <td style={{ padding: '0.75rem' }}>{l.specialization}</td>
                    <td style={{ padding: '0.75rem' }}>{l.location}</td>
                    <td style={{ padding: '0.75rem' }}>{l.verified ? '✅' : '❌'}</td>
                    <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteLawyer(l.id)}>
                        <Trash2 size={14} /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {lawyersList.length === 0 && !loading && (
                  <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No lawyers in database.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SETTINGS / FEATURE FLAGS TAB */}
      {activeTab === 'settings' && (
        <div className="card animate-fadeIn">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ margin: 0 }}>Global Feature Flags</h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Dynamically enable or disable app features in real-time.</p>
            </div>
            <button className="btn btn-primary" onClick={saveSettings}><Check size={16}/> Save Configuration</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1rem' }}>
            {Object.entries(localSettings).filter(([k]) => k.startsWith('enable')).map(([key, val]) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem', border: '1px solid var(--border-light)', borderRadius: '0.5rem', background: 'var(--bg-secondary)' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{key.replace('enable', '')}</span>
                <div style={{ width: 44, height: 24, borderRadius: 12, background: val ? 'var(--teal-600)' : 'var(--border-light)', position: 'relative', cursor: 'pointer', transition: 'all 0.3s' }} onClick={() => toggleSetting(key)}>
                  <div style={{ position: 'absolute', top: 2, left: val ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'all 0.3s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
                </div>
              </div>
            ))}
          </div>

          <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>System Controls</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1.25rem', border: '1px solid var(--border-light)', borderRadius: '0.5rem', background: 'var(--bg-secondary)' }}>
            <div>
              <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={16} color="var(--color-danger)" /> Maintenance Mode</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Lock down the entire app for all users except Admins.</div>
            </div>
            <div style={{ width: 44, height: 24, borderRadius: 12, background: localSettings.maintenanceMode ? 'var(--color-danger)' : 'var(--border-light)', position: 'relative', cursor: 'pointer', transition: 'all 0.3s' }} onClick={() => toggleSetting('maintenanceMode')}>
              <div style={{ position: 'absolute', top: 2, left: localSettings.maintenanceMode ? 22 : 2, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'all 0.3s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
            </div>
          </div>
        </div>
      )}

      {/* DATABASE MANAGEMENT TAB */}
      {activeTab === 'database' && (
        <div className="card animate-fadeIn">
          <h3 style={{ marginBottom: '1.5rem' }}>Database Management</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Scale size={24} color="var(--teal-600)" />
            </div>
            <div>
              <h4 style={{ margin: 0 }}>Lawyer Directory Seeding</h4>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Populate Firestore with mock famous lawyers.</p>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={seedLawyers} disabled={seeding}>
            {seeding ? <RefreshCw size={16} className="spin" /> : 'Run Seeding Script'}
          </button>
        </div>
      )}

    </div>
  );
}
