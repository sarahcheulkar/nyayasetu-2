import { useState } from 'react';
import { addCase } from '../firebase/collections';
import { useAuth } from '../context/AuthContext';
import { X, Save, Scale, BrainCircuit } from 'lucide-react';
import { predictOutcome } from '../utils/aiEngine';

export default function NewCaseModal({ isOpen, onClose, onSuccess }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '',
    court: '',
    type: 'Criminal',
    clientEmail: '',
    stage: 'Investigation',
    fee: 0
  });

  const [prediction, setPrediction] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Run Outcome Predictor ML Model
      const mlPrediction = await predictOutcome({
        caseType: form.type.toLowerCase(),
        evidenceStrength: 'medium', // Default mock
        priorRecord: 'clean',
        representation: 'private',
        timeElapsed: 'under_1_year',
        courtLevel: form.court.toLowerCase().includes('high') ? 'high' : 'district'
      });
      setPrediction(mlPrediction);

      await addCase(user.id, {
        title: form.title,
        court: form.court,
        type: form.type,
        stage: form.stage,
        fee: Number(form.fee),
        paid: 0,
        lawyerId: user.id,
        firmId: user.firmId || null,
        clientEmail: form.clientEmail,
        priority: 'medium',
        nextHearing: 'Not Scheduled',
        prediction: mlPrediction.winningProbability // Store ML probability
      });
      // Delay closing to show the prediction
      setTimeout(() => {
        setPrediction(null);
        onSuccess();
        onClose();
      }, 3500);
    } catch (err) {
      console.error(err);
      alert('Failed to save case.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
      <div style={{ background: 'var(--bg-card)', padding: '2rem', borderRadius: '1rem', width: '100%', maxWidth: 500, position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
          <X size={20} />
        </button>
        <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Scale size={20} /> Register New Case</h3>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          <div>
            <label className="form-label">Case Title</label>
            <input className="form-input" required value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="e.g. State vs. Sharma" />
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label">Client Email</label>
              <input type="email" className="form-input" required value={form.clientEmail} onChange={e => setForm({...form, clientEmail: e.target.value})} placeholder="client@example.com" />
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label">Court</label>
              <input className="form-input" required value={form.court} onChange={e => setForm({...form, court: e.target.value})} placeholder="e.g. Delhi High Court" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
              <label className="form-label">Case Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option>Criminal</option><option>Civil</option><option>Corporate</option><option>Family</option>
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label className="form-label">Stage</label>
              <select className="form-select" value={form.stage} onChange={e => setForm({...form, stage: e.target.value})}>
                <option>Investigation</option><option>Bail Hearing</option><option>Evidence Recording</option><option>Arguments</option>
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Total Fee (₹)</label>
            <input type="number" className="form-input" required value={form.fee} onChange={e => setForm({...form, fee: e.target.value})} placeholder="50000" />
          </div>
          
          
          <button type="submit" className="btn btn-primary" disabled={loading} style={{ justifyContent: 'center', marginTop: '1rem' }}>
            {loading ? 'Saving & Predicting...' : <><Save size={16} /> Register Case</>}
          </button>
        </form>

        {prediction && (
          <div className="alert alert-success animate-fadeIn" style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--text-primary)' }}>
            <div style={{ background: '#10b981', color: 'white', padding: '0.75rem', borderRadius: '50%' }}>
              <BrainCircuit size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#10b981' }}>ML Prediction: {prediction.winningProbability}% Win Rate</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{prediction.analysis}</div>
              <div style={{ fontSize: '0.65rem', color: '#10b981', marginTop: '0.25rem' }}>Powered by {prediction.predictedBy || 'RandomForest Estimator'}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
