import { useState } from 'react';
import { FileSignature, AlertCircle, CheckCircle, X, Search } from 'lucide-react';

const contractRisks = [
  { pattern: /no refund|non.refundable/i, severity: 'high', issue: 'No Refund Clause', suggestion: 'This clause may be challenged under Consumer Protection Act 2019 if service is deficient. Refunds cannot be completely waived for defective goods/services.' },
  { pattern: /unilateral.*change|sole discretion.*modify|right to change.*terms/i, severity: 'high', issue: 'Unilateral Modification Clause', suggestion: 'One-sided modification clauses are unfair contract terms under Section 47, Consumer Protection Act. Can be challenged.' },
  { pattern: /perpetual|irrevocable.*license|forever/i, severity: 'medium', issue: 'Perpetual/Irrevocable Rights Grant', suggestion: 'Granting perpetual rights may mean you lose control of your intellectual property forever. Negotiate for time-limited licenses.' },
  { pattern: /arbitration.*only|no.*court|waive.*court/i, severity: 'medium', issue: 'Mandatory Arbitration — Court Waiver', suggestion: 'Forced arbitration may be valid under Arbitration Act, but you cannot waive consumer forum rights under CPA 2019.' },
  { pattern: /auto.*renew|automatic.*renewal/i, severity: 'low', issue: 'Auto-Renewal Clause', suggestion: 'AUTO-RENEWAL requires prior consent and clear cancellation mechanism under Indian consumer law. Check opt-out provisions.' },
  { pattern: /liquidated.*damages|penalty.*clause/i, severity: 'medium', issue: 'Liquidated Damages / Penalty Clause', suggestion: 'Indian courts (Section 74 Contract Act) can reduce excessive liquidated damages to actual loss. This clause has limits.' },
  { pattern: /indemnify.*fully|indemnification/i, severity: 'high', issue: 'Broad Indemnification', suggestion: 'Broad indemnification clauses can expose you to unlimited liability. Negotiate for caps and specific triggers.' },
  { pattern: /governing law.*foreign|jurisdiction.*outside india/i, severity: 'high', issue: 'Foreign Jurisdiction / Governing Law', suggestion: 'Foreign jurisdiction clauses may be unenforceable for Indian consumers under CPA 2019. Verify enforceability.' },
  { pattern: /non.*compete|not.*compete/i, severity: 'medium', issue: 'Non-Compete Clause', suggestion: 'Post-employment non-compete clauses are largely VOID in India under Section 27 of the Indian Contract Act (restraint of trade).' },
  { pattern: /data.*share|data.*sell|third.party.*data/i, severity: 'high', issue: 'Data Sharing / Sale to Third Parties', suggestion: 'Under DPDP Act 2023, data cannot be shared without explicit consent for each purpose. Challenge broad data sharing clauses.' },
];

export default function ContractAnalyzer() {
  const [text, setText] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const analyze = () => {
    if (!text.trim()) return;
    setLoading(true);
    setTimeout(() => {
      const found = contractRisks.filter(r => r.pattern.test(text));
      setResults({ found, total: text.split(/\s+/).length, score: Math.max(0, 100 - found.length * (found.filter(f => f.severity === 'high').length * 15 + found.filter(f => f.severity === 'medium').length * 8 + found.filter(f => f.severity === 'low').length * 3)) });
      setLoading(false);
    }, 1800);
  };
  const sColor = { high: '#ef4444', medium: '#f59e0b', low: '#3b82f6' };
  const sBg = { high: 'rgba(239,68,68,0.08)', medium: 'rgba(245,158,11,0.08)', low: 'rgba(59,130,246,0.08)' };
  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><FileSignature size={28} /></div>
        <h1 className="page-title">AI Contract Analyzer</h1>
        <p className="page-subtitle">Paste any contract text — employment agreements, rental contracts, vendor agreements, app ToS — and our AI identifies risky clauses under Indian law.</p>
      </div>
      <div className="card mb-6">
        <div className="form-group mb-4">
          <label className="form-label">Paste Contract / Agreement Text</label>
          <textarea id="contract-input" className="form-textarea" style={{ minHeight: 200 }}
            placeholder="Paste your contract text here... Employment agreement, rental agreement, app terms, vendor contract, etc."
            value={text} onChange={e => setText(e.target.value)} />
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.375rem' }}>{text.split(/\s+/).filter(Boolean).length} words</div>
        </div>
        <button id="contract-analyze-btn" className="btn btn-primary btn-lg" onClick={analyze} disabled={loading || !text.trim()}>
          {loading ? <><div className="spinner" /> Analyzing with AI...</> : <><Search size={18} /> Analyze This Contract</>}
        </button>
      </div>
      {results && (
        <div className="animate-slideUp">
          <div className="grid-3 mb-6">
            {[
              { label: 'Contract Score', value: `${results.score}/100`, color: results.score >= 70 ? '#10b981' : results.score >= 40 ? '#f59e0b' : '#ef4444', desc: results.score >= 70 ? 'Relatively Safe' : results.score >= 40 ? 'Some Risks' : 'High Risk!' },
              { label: 'Risky Clauses Found', value: results.found.length, color: results.found.length === 0 ? '#10b981' : '#ef4444', desc: `${results.found.filter(f => f.severity === 'high').length} high priority` },
              { label: 'Words Analyzed', value: results.total.toLocaleString(), color: '#0d9488', desc: 'Contract length' },
            ].map((s, i) => (
              <div key={i} className="stat-card text-center" id={`contract-stat-${i}`}>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div style={{ fontSize: '0.78rem', color: s.color, fontWeight: 600 }}>{s.desc}</div>
              </div>
            ))}
          </div>
          {results.found.length === 0 ? (
            <div className="card text-center" style={{ padding: '3rem' }}>
              <CheckCircle size={48} color="#10b981" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ color: '#10b981' }}>No Major Risks Detected</h3>
              <p>No commonly problematic clauses found. However, always verify with a lawyer before signing.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <h3 className="mb-2">⚠️ Risky Clauses Detected</h3>
              {['high', 'medium', 'low'].map(sev => {
                const items = results.found.filter(f => f.severity === sev);
                if (!items.length) return null;
                return (
                  <div key={sev}>
                    <h4 style={{ color: sColor[sev], marginBottom: '0.75rem', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                      {sev === 'high' ? '🔴' : sev === 'medium' ? '🟡' : '🔵'} {sev} severity ({items.length})
                    </h4>
                    {items.map((item, i) => (
                      <div key={i} id={`contract-risk-${i}`} style={{ background: sBg[item.severity], border: `1px solid ${sColor[item.severity]}30`, borderLeft: `4px solid ${sColor[item.severity]}`, borderRadius: '0.75rem', padding: '1.25rem', marginBottom: '0.75rem' }}>
                        <div style={{ fontWeight: 700, color: sColor[item.severity], marginBottom: '0.5rem' }}>{item.issue}</div>
                        <p style={{ fontSize: '0.875rem', lineHeight: 1.7, margin: 0 }}>{item.suggestion}</p>
                      </div>
                    ))}
                  </div>
                );
              })}
              <div className="alert alert-info">
                <p style={{ margin: 0, fontSize: '0.8rem' }}>⚖️ This analysis is AI-generated and may not cover all risks. For high-value contracts, always consult a qualified lawyer before signing.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
