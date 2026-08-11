import { useState } from 'react';
import { addTimeLog } from '../firebase/collections';
import { useAuth } from '../context/AuthContext';
import { useGlobalState } from '../context/GlobalStateContext';
import { X, Save, Clock } from 'lucide-react';

export default function LogTimeModal({ isOpen, onClose, onSuccess }) {
  const { user } = useAuth();
  const { cases } = useGlobalState();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    caseId: '',
    task: '',
    hours: '',
    billingRate: 2000,
    date: new Date().toISOString().split('T')[0]
  });

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const selectedCase = cases.find(c => c.id === form.caseId);
      await addTimeLog(user.id, {
        case: selectedCase ? selectedCase.title : 'General Consultation',
        caseId: form.caseId || null,
        task: form.task,
        hours: Number(form.hours),
        billingRate: Number(form.billingRate),
        billing: Number(form.hours) * Number(form.billingRate),
        date: form.date,
        firmId: user.firmId || null
      });
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert('Failed to log time.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
      <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '1rem', width: '100%', maxWidth: 400, position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
          <X size={20} />
        </button>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={20} /> Log Billable Hours</h3>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <div>
            <label className="form-label">Select Case</label>
            <select className="form-select" value={form.caseId} onChange={e => setForm({...form, caseId: e.target.value})}>
              <option value="">General Consultation (No specific case)</option>
              {cases.map(c => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Task Description</label>
            <input className="form-input" required value={form.task} onChange={e => setForm({...form, task: e.target.value})} placeholder="e.g. Legal Research for Bail" />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label">Hours Spent</label>
              <input type="number" step="0.5" className="form-input" required value={form.hours} onChange={e => setForm({...form, hours: e.target.value})} placeholder="2.5" />
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label">Hourly Rate (₹)</label>
              <input type="number" className="form-input" required value={form.billingRate} onChange={e => setForm({...form, billingRate: e.target.value})} placeholder="2000" />
            </div>
          </div>
          <div>
            <label className="form-label">Date</label>
            <input type="date" className="form-input" required value={form.date} onChange={e => setForm({...form, date: e.target.value})} />
          </div>
          
          <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', textAlign: 'center', marginTop: '0.5rem' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Billable Amount</span>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#10b981' }}>
              ₹ {form.hours && form.billingRate ? (Number(form.hours) * Number(form.billingRate)).toLocaleString() : '0'}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
            {loading ? 'Saving...' : <><Save size={16} /> Save Time Log</>}
          </button>
        </form>
      </div>
    </div>
  );
}
