import { useState } from 'react';
import { Brain, TrendingUp, AlertCircle, Scale, Clock, CheckSquare, Award } from 'lucide-react';
import { Doughnut, Bar } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { predictOutcome } from '../utils/aiEngine';

Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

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

const getDurationData = (caseType) => {
  switch (caseType) {
    case 'serious_criminal':
      return { 'Magistrate': 18, 'Sessions': 36, 'High Court': 60, 'Supreme Court': 96 };
    case 'non_bailable':
      return { 'Magistrate': 14, 'Sessions': 28, 'High Court': 48, 'Supreme Court': 84 };
    case 'bailable':
      return { 'Magistrate': 10, 'Sessions': 18, 'High Court': 36, 'Supreme Court': 72 };
    case 'civil_dispute':
    case 'property':
      return { 'Magistrate': 24, 'Sessions': 48, 'High Court': 72, 'Supreme Court': 120 };
    case 'family_matrimonial':
      return { 'Magistrate': 12, 'Sessions': 24, 'High Court': 48, 'Supreme Court': 96 };
    case 'labour':
    case 'consumer':
      return { 'Magistrate': 8, 'Sessions': 18, 'High Court': 30, 'Supreme Court': 60 };
    default:
      return { 'Magistrate': 12, 'Sessions': 24, 'High Court': 48, 'Supreme Court': 84 };
  }
};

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

  // Calculate Win Probability Chart Data
  let winPieData = null;
  let durationChartData = null;
  let winProb = 0;
  let durations = null;
  let selectedLabel = '';

  if (result) {
    const total = result.scores.acquittal + result.scores.conviction + result.scores.settlement;
    winProb = total > 0 ? Math.round(((result.scores.acquittal + result.scores.settlement) / total) * 100) : 50;
    const lossProb = 100 - winProb;

    winPieData = {
      labels: ['Win Prob (Favorable)', 'Risk Prob (Conviction)'],
      datasets: [{
        data: [winProb, lossProb],
        backgroundColor: ['#10b981', '#ef4444'],
        borderWidth: 0,
        hoverOffset: 4
      }]
    };

    durations = getDurationData(form.caseType);
    selectedLabel = form.courtLevel === 'magistrate' ? 'Magistrate' :
                    form.courtLevel === 'sessions' ? 'Sessions' :
                    form.courtLevel === 'high_court' ? 'High Court' : 'Supreme Court';

    const barColors = Object.keys(durations).map(label => 
      label === selectedLabel ? '#fbbf24' : '#0d948840'
    );
    const borderColors = Object.keys(durations).map(label => 
      label === selectedLabel ? '#d97706' : '#0d9488'
    );

    durationChartData = {
      labels: Object.keys(durations),
      datasets: [{
        label: 'Average Duration (Months)',
        data: Object.values(durations),
        backgroundColor: barColors,
        borderColor: borderColors,
        borderWidth: 1.5,
        borderRadius: 6
      }]
    };
  }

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
              <label className="form-label">Evidence strength against my client</label>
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
              
              {/* Confidence Card */}
              <div className="card text-center">
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>MODEL CONFIDENCE</div>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: '#0d9488' }}>{result.confidence}%</div>
                <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
                  <div className="progress-fill" style={{ width: `${result.confidence}%` }} />
                </div>
                {result.predictedBy && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.75rem', opacity: 0.8 }}>
                    Predicted by: {result.predictedBy}
                  </div>
                )}
              </div>

              {/* Visual Charts Grid */}
              <div className="grid-2">
                {/* Win Probability Pie/Doughnut Chart */}
                <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', alignSelf: 'flex-start' }}>
                    <TrendingUp size={16} color="#10b981" /> Win Probability
                  </h4>
                  <div style={{ width: '100%', maxWidth: 180, position: 'relative', margin: '0 auto' }}>
                    <Doughnut 
                      data={winPieData} 
                      options={{ 
                        plugins: { 
                          legend: { position: 'bottom', labels: { boxWidth: 10, padding: 8, font: { size: 9 } } } 
                        },
                        cutout: '70%'
                      }} 
                    />
                    <div style={{ position: 'absolute', top: '42%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                      <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#10b981' }}>{winProb}%</span>
                      <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Favorable</div>
                    </div>
                  </div>
                </div>

                {/* Average Case Duration Bar Chart */}
                <div className="card">
                  <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Clock size={16} color="#fbbf24" /> Est. Case Duration (Months)
                  </h4>
                  <div style={{ height: 180 }}>
                    <Bar 
                      data={durationChartData} 
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: { legend: { display: false } },
                        scales: {
                          y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                          x: { grid: { display: false } }
                        }
                      }} 
                    />
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem', textAlign: 'center' }}>
                    Highlighted: <strong>{selectedLabel}</strong> ({durations[selectedLabel]} months)
                  </div>
                </div>
              </div>

              {/* AI Legal Analysis */}
              {result.legalReasoning && (
                <div className="card animate-fadeIn">
                  <h4 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Scale size={18} color="#0d9488" /> Profound AI Legal Analysis
                  </h4>
                  <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                    {result.legalReasoning}
                  </p>
                  
                  <h5 className="mb-2" style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Applicable Statutory Provisions</h5>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {result.applicableProvisions.map((prov, i) => (
                      <span key={i} style={{ display: 'inline-block', background: 'var(--bg-overlay)', border: '1px solid var(--border-light)', borderRadius: '0.375rem', padding: '0.25rem 0.625rem', fontSize: '0.75rem', color: 'var(--teal-600)', fontWeight: 600 }}>
                        📜 {prov}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actionable Legal Strategy */}
              {result.recommendedActions && result.recommendedActions.length > 0 && (
                <div className="card animate-fadeIn">
                  <h4 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckSquare size={18} color="#10b981" /> Actionable Legal Strategy
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {result.recommendedActions.map((act, i) => (
                      <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 22, height: 22, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '0.75rem', fontWeight: 700, flexShrink: 0, marginTop: '0.1rem' }}>
                          {i + 1}
                        </span>
                        <div style={{ fontSize: '0.875rem', lineHeight: 1.5, color: 'var(--text-secondary)' }}>{act}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Relevant Precedents */}
              {result.relevantPrecedents && result.relevantPrecedents.length > 0 && (
                <div className="card animate-fadeIn">
                  <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Award size={18} color="#fbbf24" /> Relevant Supreme Court Precedents
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {result.relevantPrecedents.map((prec, i) => (
                      <div key={i} style={{ borderLeft: '3px solid var(--teal-500)', paddingLeft: '1rem', paddingBottom: '0.25rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{prec.title}</span>
                          <span style={{ fontSize: '0.7rem', background: 'var(--bg-overlay)', padding: '0.15rem 0.5rem', borderRadius: '0.25rem', fontFamily: 'monospace', fontWeight: 600, color: 'var(--teal-600)', border: '1px solid var(--border-light)' }}>{prec.citation}</span>
                        </div>
                        <p style={{ fontSize: '0.825rem', lineHeight: 1.5, color: 'var(--text-secondary)', margin: 0, fontStyle: 'italic' }}>
                          <strong>Legal Ratio:</strong> {prec.ratio}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Detailed Probability Breakdown */}
              <div className="card">
                <h4 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Scale size={16} color="#0d9488" /> Detailed Probability Breakdown
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {Object.entries(result.scores).map(([key, val]) => (
                    <div key={key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                          {key === 'acquittal' ? '⚖️ Acquittal / Not Guilty' : key === 'conviction' ? '🔒 Conviction' : key === 'bail' ? '🏠 Bail (if detained)' : '🤝 Settlement'}
                        </span>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: getColor(val) }}>{val}%</span>
                      </div>
                      <div className="progress-bar" style={{ height: '6px' }}>
                        <div className="progress-fill" style={{ width: `${val}%`, background: `linear-gradient(90deg, ${getColor(val)}, ${getColor(val)}99)` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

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
