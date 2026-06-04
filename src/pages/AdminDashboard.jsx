import { useState, useEffect } from 'react';
import { Shield, Users, Database, AlertCircle, RefreshCw, CheckCircle, Scale } from 'lucide-react';
import { getAllUsers, setUserRole, setUserAdmin } from '../firebase/collections';
import { db } from '../firebase/config';
import { doc, setDoc } from 'firebase/firestore';
import { lawyers } from '../data/lawyers';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [msg, setMsg] = useState('');
  const [passcode, setPasscode] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeError, setPasscodeError] = useState('');

  useEffect(() => {
    if (isUnlocked) {
      loadUsers();
    }
  }, [isUnlocked]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const u = await getAllUsers();
      setUsersList(u);
    } catch (err) {
      console.error(err);
      setMsg('Failed to load users. Are you an Admin?');
    }
    setLoading(false);
  };

  const handleRoleChange = async (uid, newRole) => {
    try {
      await setUserRole(uid, newRole);
      setUsersList(usersList.map(u => u.id === uid ? { ...u, role: newRole } : u));
    } catch (err) {
      alert("Failed to change role.");
    }
  };

  const handleAdminToggle = async (uid, isAdmin) => {
    if (uid === user?.uid && !isAdmin) {
      if (!confirm("Remove yourself from Admin? You won't be able to undo this!")) return;
    }
    try {
      await setUserAdmin(uid, isAdmin);
      setUsersList(usersList.map(u => u.id === uid ? { ...u, isAdmin } : u));
    } catch (err) {
      alert("Failed to change admin status.");
    }
  };

  const seedLawyers = async () => {
    if (!confirm("This will upload local mock lawyers to Firestore. Continue?")) return;
    setSeeding(true);
    setMsg('');
    try {
      let count = 0;
      for (const lawyer of lawyers) {
        await setDoc(doc(db, 'lawyers', lawyer.id), lawyer);
        count++;
      }
      setMsg(`Successfully seeded ${count} lawyers to Firestore!`);
    } catch (err) {
      console.error(err);
      setMsg("Failed to seed lawyers.");
    }
    setSeeding(false);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (passcode === 'admin2026') {
      setIsUnlocked(true);
      setPasscodeError('');
    } else {
      setPasscodeError('Incorrect passcode');
    }
  };

  if (!isUnlocked) {
    return (
      <div className="page-container animate-fadeIn text-center py-12" style={{ maxWidth: '400px', margin: '0 auto' }}>
        <Shield size={48} className="mx-auto text-primary mb-4" color="var(--teal-600)" />
        <h2 style={{ marginBottom: '0.5rem' }}>Admin Access Required</h2>
        <p className="text-muted" style={{ marginBottom: '2rem' }}>Please enter the host passcode to access the dashboard.</p>
        
        <form onSubmit={handleUnlock} className="card">
          <input 
            type="password" 
            className="form-input mb-4 text-center" 
            placeholder="Enter Passcode"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            autoFocus
            style={{ fontSize: '1.2rem', letterSpacing: '0.2em' }}
          />
          {passcodeError && <div style={{ color: 'var(--color-danger)', fontSize: '0.875rem', marginBottom: '1rem' }}>{passcodeError}</div>}
          <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center' }}>Unlock Dashboard</button>
        </form>
      </div>
    );
  }

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Shield size={28} /></div>
        <h1 className="page-title">Host Dashboard</h1>
        <p className="page-subtitle">Manage users, roles, and global platform data.</p>
      </div>

      {msg && (
        <div className="alert alert-success mb-6" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <CheckCircle size={20} color="var(--color-success)" />
          <p style={{ margin: 0, fontWeight: 600 }}>{msg}</p>
        </div>
      )}

      <div className="grid-2 mb-6">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: 'rgba(13,148,136,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Database size={24} color="var(--teal-600)" />
            </div>
            <div>
              <h3 style={{ margin: 0 }}>Database Management</h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: 'var(--text-muted)' }}>Seed mock data into Firestore</p>
            </div>
          </div>
          <button className="btn btn-primary w-full" onClick={seedLawyers} disabled={seeding} style={{ justifyContent: 'center' }}>
            {seeding ? <RefreshCw size={16} className="spin" /> : <Scale size={16} />}
            {seeding ? 'Seeding...' : 'Seed Lawyers to Directory'}
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Users size={24} color="var(--teal-600)" />
            <h3 style={{ margin: 0 }}>User Management</h3>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={loadUsers}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-light)', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Email</th>
                <th style={{ padding: '0.75rem' }}>Role</th>
                <th style={{ padding: '0.75rem' }}>Admin Access</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 600 }}>{u.name || 'Unknown'}</td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <select className="form-select" style={{ padding: '0.25rem', fontSize: '0.8rem' }}
                      value={u.role || 'citizen'} onChange={e => handleRoleChange(u.id, e.target.value)}>
                      <option value="citizen">Citizen</option>
                      <option value="lawyer">Lawyer</option>
                      <option value="student">Law Student</option>
                      <option value="court">Court Official</option>
                    </select>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input type="checkbox" checked={u.isAdmin || false} onChange={e => handleAdminToggle(u.id, e.target.checked)} />
                      {u.isAdmin ? 'Admin' : 'No'}
                    </label>
                  </td>
                </tr>
              ))}
              {usersList.length === 0 && !loading && (
                <tr>
                  <td colSpan="4" style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
