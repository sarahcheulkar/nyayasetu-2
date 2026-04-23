import { useState } from 'react';
import { Play, CheckCircle, XCircle, Award, RotateCcw, ChevronRight } from 'lucide-react';
import { legalScenarios } from '../utils/aiEngine';

export default function Scenarios() {
  const [activeScenario, setActiveScenario] = useState(null);
  const [step, setStep] = useState('question'); // question | result
  const [chosen, setChosen] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState([]);

  const start = (scenario) => { setActiveScenario(scenario); setStep('question'); setChosen(null); };
  const choose = (option) => { setChosen(option); setStep('result'); if (option.correct) setScore(s => s + activeScenario.points); if (!completed.includes(activeScenario.id)) setCompleted(c => [...c, activeScenario.id]); };
  const reset = () => { setActiveScenario(null); setStep('question'); setChosen(null); };

  if (activeScenario && step === 'question') return (
    <div className="page-container animate-fadeIn">
      <div className="card" style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <span className="badge badge-primary">{activeScenario.category}</span>
          <span className="badge badge-gray">{activeScenario.difficulty}</span>
          <span style={{ marginLeft: 'auto', fontWeight: 700, color: 'var(--teal-600)' }}>🏆 {activeScenario.points} pts</span>
        </div>
        <h2 style={{ marginBottom: '1rem' }}>{activeScenario.title}</h2>
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '1rem', padding: '1.25rem', marginBottom: '2rem', lineHeight: 1.8, fontSize: '1rem' }}>
          {activeScenario.description}
        </div>
        <h4 style={{ marginBottom: '1rem' }}>What would you do?</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {activeScenario.options.map(opt => (
            <button key={opt.id} id={`scenario-opt-${opt.id}`}
              onClick={() => choose(opt)}
              style={{ padding: '1rem 1.25rem', borderRadius: '0.75rem', border: '2px solid var(--border-light)', background: 'var(--bg-card)', textAlign: 'left', cursor: 'pointer', fontFamily: 'var(--font-sans)', fontSize: '0.9rem', lineHeight: 1.6, transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--teal-500)'; e.currentTarget.style.background = 'var(--bg-overlay)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-light)'; e.currentTarget.style.background = 'var(--bg-card)'; }}>
              <strong style={{ color: 'var(--teal-600)' }}>{opt.id.toUpperCase()}.</strong> {opt.text}
            </button>
          ))}
        </div>
        <button className="btn btn-ghost" style={{ marginTop: '1.5rem' }} onClick={reset}>← Back to Scenarios</button>
      </div>
    </div>
  );

  if (activeScenario && step === 'result') return (
    <div className="page-container animate-fadeIn">
      <div className="card animate-scaleIn" style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          {chosen.correct
            ? <div><CheckCircle size={60} color="#10b981" style={{ margin: '0 auto 0.75rem' }} /><h2 style={{ color: '#10b981' }}>Correct! ✅</h2></div>
            : <div><XCircle size={60} color="#ef4444" style={{ margin: '0 auto 0.75rem' }} /><h2 style={{ color: '#ef4444' }}>Not Quite ❌</h2></div>
          }
          {chosen.correct && <div style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--teal-600)' }}>+{activeScenario.points} points!</div>}
        </div>
        <div style={{ background: chosen.correct ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)', borderRadius: '0.75rem', padding: '1.25rem', marginBottom: '1.25rem', border: `1px solid ${chosen.correct ? '#10b981' : '#ef4444'}30` }}>
          <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Your choice:</div>
          <div style={{ fontSize: '0.9rem' }}>{chosen.text}</div>
          <div style={{ marginTop: '0.75rem', fontSize: '0.875rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>{chosen.explanation}</div>
        </div>
        <div style={{ background: 'var(--bg-secondary)', borderRadius: '0.75rem', padding: '1.25rem', marginBottom: '1.5rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>📚 Key Learning:</div>
          <div style={{ fontSize: '0.875rem', lineHeight: 1.8 }}>{activeScenario.explanation}</div>
          <div className="tags" style={{ marginTop: '0.75rem' }}>
            {activeScenario.sections.map(s => <span key={s} className="tag active">{s}</span>)}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={reset}>← More Scenarios</button>
          <button className="btn btn-secondary" onClick={() => { setStep('question'); setChosen(null); }}><RotateCcw size={16} /> Try Again</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Play size={28} /></div>
        <h1 className="page-title">Legal Scenario Simulator</h1>
        <p className="page-subtitle">Learn Indian law through interactive real-life scenarios. Make choices and understand why they're right or wrong under the law.</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', padding: '1rem 1.25rem', background: 'var(--bg-overlay)', borderRadius: '1rem' }}>
        <Award size={24} color="var(--teal-600)" />
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.25rem', color: 'var(--teal-600)' }}>{score} Points</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{completed.length}/{legalScenarios.length} scenarios completed</div>
        </div>
      </div>
      <div className="grid-auto">
        {legalScenarios.map(s => (
          <div key={s.id} id={`scenario-card-${s.id}`} className="card" style={{ position: 'relative', borderLeft: completed.includes(s.id) ? '3px solid var(--teal-500)' : undefined }}>
            {completed.includes(s.id) && <CheckCircle size={18} color="var(--teal-500)" style={{ position: 'absolute', top: '1rem', right: '1rem' }} />}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span className="badge badge-primary">{s.category}</span>
              <span className={`badge ${s.difficulty === 'Beginner' ? 'badge-success' : s.difficulty === 'Intermediate' ? 'badge-warning' : 'badge-danger'}`}>{s.difficulty}</span>
              <span className="badge badge-gray">🏆 {s.points} pts</span>
            </div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1rem' }}>{s.title}</h3>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6, marginBottom: '1rem' }}>{s.description.slice(0, 100)}...</p>
            <button id={`scenario-start-${s.id}`} className="btn btn-primary w-full" style={{ justifyContent: 'center' }} onClick={() => start(s)}>
              <Play size={16} /> {completed.includes(s.id) ? 'Play Again' : 'Start Scenario'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
