import { useState } from 'react';
import { Brain, TrendingUp, AlertCircle, Scale } from 'lucide-react';
import { Radar, Doughnut } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend, RadialLinearScale, PointElement, LineElement } from 'chart.js';
import { predictOutcome } from '../utils/aiEngine';

Chart.register(ArcElement, Tooltip, Legend, RadialLinearScale, PointElement, LineElement);

const caseTypes = [
  { id: 'bailable', label: 'Bailable Criminal Offence' },
  { id: 'non_bailable', label: 'Non-Bailable Criminal Offence' },
  { id: 'serious_criminal', label: 'Serious Criminal (Murder/Rape)' },
  { id: 'civil_dispute', label: 'Civil Dispute' },
  { id: 'family_matrimonial', label: 'Family / Matrimonial' },
  { id: 'property', label: 'Property Dispute' },
  { id: 'labour', label: 'Labour / Employment' },
  { id: 'consumer', label: 'Consumer Complaint' },
];

const evidenceLevels = [
  { id: 'strong', label: 'Strong — Documentary, witness, forensic' },
  { id: 'moderate', label: 'Moderate — Some evidence, some gaps' },
  { id: 'weak', label: 'Weak — Primarily testimonial, limited proof' },
];

const priorRecords = [
  { id: 'none', label: 'No prior criminal record' },
  { id: 'minor', label: 'Minor prior offences (traffic, etc.)' },
  { id: 'major', label: 'Prior criminal convictions' },
];

const representationTypes = [
  { id: 'senior_advocate', label: 'Senior Advocate (SC/HC designated)' },
  { id: 'experienced', label: 'Experienced practitioner (10+ years)' },
  { id: 'junior', label: 'Junior advocate (<5 years)' },
  { id: 'none', label: 'No legal representation' },
];

export default function OutcomePredictor() {
  const [form, setForm] = useState({ caseType: '', evidenceStrength: '', priorRecord: '', representation: '', timeElapsed: 6, courtLevel: 'sessions' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePredict = async () => {
    if (!form.caseType || !form.evidenceStrength || !form.priorRecord || !form.representation) return;
    setLoading(true);
    try {
      const res = await predictOutcome(form);
      setResult(res);
    } catch (error) {
      console.error("Prediction failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const getColor = (score) => score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Brain size={28} /></div>
        <h1 className="page-title">AI Decision Support System</h1>
        <p className="page-subtitle">Statistical trend analysis and decision support based on case type, evidence strength, legal representation, and historical court data.</p>
      </div>

      <div className="alert alert-warning mb-6">
        <p style={{ margin: 0, fontSize: '0.85rem' }}>⚠️ <strong>Disclaimer:</strong> This is a <strong>Decision Support System</strong>, not a definitive outcome predictor. It relies on a sample dataset of historical court trends to provide statistical probabilities. It may contain biases, false positives, and cannot account for all nuances of a case. This tool is for educational analysis only and cannot replace human judicial discretion or expert legal counsel.</p>
      </div>

      <div className="grid-2">
        {/* Form */}
        <div className="card">
          <h3 className="mb-6" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Scale size={18} color="#0d9488" /> Case Parameters
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Case Type</label>
              <select id="outcome-case-type" className="form-select" value={form.caseType} onChange={e => upd('caseType', e.target.value)}>
                <option value="">Select case type...</option>
                {caseTypes.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Evidence Strength</label>
              <select id="outcome-evidence" className="form-select" value={form.evidenceStrength} onChange={e => upd('evidenceStrength', e.target.value)}>
                <option value="">Select evidence strength...</option>
                {evidenceLevels.map(e => <option key={e.id} value={e.id}>{e.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Prior Criminal Record</label>
              <select id="outcome-prior-record" className="form-select" value={form.priorRecord} onChange={e => upd('priorRecord', e.target.value)}>
                <option value="">Select...</option>
                {priorRecords.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Legal Representation</label>
              <select id="outcome-representation" className="form-select" value={form.representation} onChange={e => upd('representation', e.target.value)}>
                <option value="">Select representation level...</option>
                {representationTypes.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Time Elapsed Since Filing: <strong>{form.timeElapsed} months</strong></label>
              <input id="outcome-time" type="range" min={1} max={120} value={form.timeElapsed}
                onChange={e => upd('timeElapsed', Number(e.target.value))}
                style={{ width: '100%', accentColor: '#0d9488' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>1 month</span><span>10 years</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Court Level</label>
              <select id="outcome-court" className="form-select" value={form.courtLevel} onChange={e => upd('courtLevel', e.target.value)}>
                <option value="magistrate">Magistrate Court</option>
                <option value="sessions">Sessions Court</option>
                <option value="high_court">High Court</option>
                <option value="supreme_court">Supreme Court</option>
              </select>
            </div>

            <button id="outcome-predict-btn" className="btn btn-primary btn-lg w-full" onClick={handlePredict}
              disabled={loading || !form.caseType || !form.evidenceStrength}>
              {loading ? <><div className="spinner" /> Analyzing Trends...</> : <><Brain size={18} /> Analyze Case Statistics</>}
            </button>
          </div>
        </div>

        {/* Result */}
        <div>
          {!result && !loading && (
            <div className="card text-center" style={{ padding: 'var(--space-12)', opacity: 0.6 }}>
              <Brain size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
              <p>Fill in case parameters and click Analyze to see historical statistical trends</p>
            </div>
          )}
          {loading && (
            <div className="card text-center" style={{ padding: 'var(--space-12)' }}>
              <div className="spinner spinner-lg" style={{ margin: '0 auto 1.5rem' }} />
              <h4>Analyzing Historical Trends...</h4>
              <p className="text-sm">Comparing case parameters against our dataset of Indian court historical data...</p>
            </div>
          )}
          {result && !loading && (
            <div className="animate-scaleIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Confidence */}
              <div className="card text-center">
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>MODEL CONFIDENCE</div>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: '#0d9488' }}>{result.confidence}%</div>
                <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
                  <div className="progress-fill" style={{ width: `${result.confidence}%` }} />
                </div>
              </div>

              {/* Scores */}
              {Object.entries(result.scores).map(([key, val]) => (
                <div key={key} className="card" style={{ padding: 'var(--space-4)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.9rem', textTransform: 'capitalize' }}>
                      {key === 'acquittal' ? '⚖️ Acquittal / Not Guilty' : key === 'conviction' ? '🔒 Conviction' : key === 'bail' ? '🏠 Bail (if detained)' : '🤝 Settlement'}
                    </span>
                    <span style={{ fontWeight: 900, fontSize: '1.1rem', color: getColor(val) }}>{val}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${val}%`, background: `linear-gradient(90deg, ${getColor(val)}, ${getColor(val)}99)` }} />
                  </div>
                </div>
              ))}

              {/* Key Factors */}
              {result.keyFactors.length > 0 && (
                <div className="card">
                  <h4 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <TrendingUp size={16} color="#0d9488" /> Key Influencing Factors
                  </h4>
                  {result.keyFactors.map((f, i) => (
                    <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '1.2rem' }}>{f.icon}</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{f.factor}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.impact}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
