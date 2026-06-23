import { useState } from 'react';
import { Calculator, Clock, AlertCircle, ChevronRight, Download } from 'lucide-react';

// ─── Limitation Periods (Limitation Act 1963 + special Acts) ──
const limitationData = [
  // Civil
  { category: 'Civil — Contracts', type: 'Breach of contract (written agreement)', period: 3, unit: 'years', startEvent: 'Date of breach', section: 'Limitation Act Art. 55', urgency: 'standard' },
  { category: 'Civil — Contracts', type: 'Breach of oral agreement', period: 3, unit: 'years', startEvent: 'Date of breach', section: 'Limitation Act Art. 56', urgency: 'standard' },
  { category: 'Civil — Money Recovery', type: 'Money due on written contract', period: 3, unit: 'years', startEvent: 'When money becomes due', section: 'Limitation Act Art. 55', urgency: 'standard' },
  { category: 'Civil — Property', type: 'Recovery of immovable property', period: 12, unit: 'years', startEvent: 'Date of dispossession', section: 'Limitation Act Art. 65', urgency: 'standard' },
  { category: 'Civil — Property', type: 'Possession based on title', period: 12, unit: 'years', startEvent: 'Date of adverse possession', section: 'Limitation Act Art. 64', urgency: 'standard' },
  { category: 'Civil — Tort', type: 'Suit for compensation (wrongful act)', period: 3, unit: 'years', startEvent: 'Date of wrongful act', section: 'Limitation Act Art. 113', urgency: 'standard' },
  { category: 'Civil — Tort', type: 'Defamation suit', period: 1, unit: 'year', startEvent: 'Date of publication/statement', section: 'Limitation Act Art. 75', urgency: 'urgent' },
  { category: 'Civil — Probate', type: 'Probate / letters of administration', period: 12, unit: 'years', startEvent: 'Date of death', section: 'Limitation Act Art. 137', urgency: 'standard' },
  // Criminal (BNSS Compliance)
  { category: 'Criminal', type: 'Court Cognizance Limit (Offence with fine only)', period: 6, unit: 'months', startEvent: 'Date of offence or date of knowledge of offence', section: 'BNSS Section 514(2)(a)', urgency: 'urgent' },
  { category: 'Criminal', type: 'Court Cognizance Limit (Offence punishable up to 1 year)', period: 1, unit: 'year', startEvent: 'Date of offence or date of knowledge of offence', section: 'BNSS Section 514(2)(b)', urgency: 'urgent' },
  { category: 'Criminal', type: 'Court Cognizance Limit (Offence punishable 1 to 3 years)', period: 3, unit: 'years', startEvent: 'Date of offence or date of knowledge of offence', section: 'BNSS Section 514(2)(c)', urgency: 'standard' },
  { category: 'Criminal', type: 'Court Cognizance Limit (Offence punishable > 3 years)', period: 0, unit: 'No limitation', startEvent: 'No statutory bar on limitation applies', section: 'BNSS Section 514', urgency: 'standard' },
  { category: 'Criminal', type: 'Complainant Signature on e-FIR', period: 3, unit: 'days', startEvent: 'Date of electronic submission of FIR', section: 'BNSS Section 173(1)', urgency: 'critical' },
  { category: 'Criminal', type: 'Medical Examination Report Dispatch (Rape cases)', period: 7, unit: 'days', startEvent: 'Date of medical examination of the victim', section: 'BNSS Section 184(1)', urgency: 'critical' },
  { category: 'Criminal', type: 'Investigation Progress Update to Victim', period: 90, unit: 'days', startEvent: 'Date of FIR registration', section: 'BNSS Section 193(3)', urgency: 'standard' },
  { category: 'Criminal', type: 'Supply of Documents to Accused/Victim', period: 14, unit: 'days', startEvent: 'Date of accused\'s appearance or production', section: 'BNSS Section 230 / 231', urgency: 'urgent' },
  { category: 'Criminal', type: 'Committal of Case to Court of Session', period: 90, unit: 'days', startEvent: 'Date of Magistrate taking cognizance', section: 'BNSS Section 232', urgency: 'standard' },
  { category: 'Criminal', type: 'Filing of Discharge Application by Accused', period: 60, unit: 'days', startEvent: 'Date of committal of case', section: 'BNSS Section 250 / 262', urgency: 'urgent' },
  { category: 'Criminal', type: 'Framing of Charges by Court', period: 60, unit: 'days', startEvent: 'Date of first hearing on charges', section: 'BNSS Section 251(1) / 263 / 274', urgency: 'urgent' },
  { category: 'Criminal', type: 'Declaration of Judgment by Court', period: 30, unit: 'days', startEvent: 'Date of conclusion of arguments (extendable to max 45 days)', section: 'BNSS Section 258(1) / 265 / 279', urgency: 'critical' },
  // Consumer
  { category: 'Consumer Protection', type: 'Consumer complaint (District/State/National)', period: 2, unit: 'years', startEvent: 'Date of cause of action (purchase/defect)', section: 'Consumer Protection Act 2019 S.69', urgency: 'standard' },
  // Labour
  { category: 'Labour', type: 'Claim under Payment of Wages Act', period: 1, unit: 'year', startEvent: 'Date of wage deduction/non-payment', section: 'Payment of Wages Act S.15', urgency: 'urgent' },
  { category: 'Labour', type: 'Workman compensation claim', period: 2, unit: 'years', startEvent: 'Date of accident/injury', section: 'Employees Compensation Act S.3', urgency: 'standard' },
  { category: 'Labour', type: 'ESIC dispute', period: 2, unit: 'years', startEvent: 'Date of disputed claim', section: 'ESI Act S.75', urgency: 'standard' },
  // Motor Accident
  { category: 'Motor Accident', type: 'MACT claim (Motor Accident Claims Tribunal)', period: 6, unit: 'months', startEvent: 'Date of accident', section: 'MV Act S.166 — should be filed ASAP', urgency: 'critical' },
  // RTI
  { category: 'RTI', type: 'First appeal (30 days after PIO reply)', period: 30, unit: 'days', startEvent: 'Date of PIO reply or expiry of 30-day window', section: 'RTI Act S.19(1)', urgency: 'critical' },
  { category: 'RTI', type: 'Second appeal (CIC/SIC)', period: 90, unit: 'days', startEvent: 'Date of FAA order or expiry', section: 'RTI Act S.19(3)', urgency: 'critical' },
  // Cheque Bounce
  { category: 'Negotiable Instruments Act', type: 'Cheque dishonour complaint (NI Act S.138)', period: 30, unit: 'days (demand notice, then 15+30 day chain)', startEvent: 'Date of dishonour → give 30-day demand notice → file within 30 days of expiry', section: 'NI Act S.138', urgency: 'critical' },
  // Writ
  { category: 'Constitutional / Writ', type: 'Writ petition (HC/SC) — no hard limitation', period: 0, unit: 'Promptly (laches applies)', startEvent: 'Courts may refuse on delay — file quickly', section: 'Art. 226 / Art. 32 — no fixed period but delay is fatal', urgency: 'urgent' },
  // Appeals
  { category: 'Appeals', type: 'First appeal from District Court', period: 30, unit: 'days', startEvent: 'Date of decree/order', section: 'Limitation Act Art. 116', urgency: 'critical' },
  { category: 'Appeals', type: 'Second appeal (High Court)', period: 90, unit: 'days', startEvent: 'Date of first appellate decree', section: 'Limitation Act Art. 117', urgency: 'urgent' },
  { category: 'Appeals', type: 'SLP (Supreme Court)', period: 90, unit: 'days', startEvent: 'Date of HC judgment', section: 'Limitation Act Art. 136', urgency: 'urgent' },
  { category: 'Appeals', type: 'Criminal revision (HC)', period: 90, unit: 'days', startEvent: 'Date of order/judgment', section: 'Limitation Act Art. 131', urgency: 'urgent' },
];

const categories = [...new Set(limitationData.map(l => l.category))];

const urgencyConfig = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', label: '🚨 CRITICAL — Act Immediately', border: 'rgba(239,68,68,0.3)' },
  urgent:   { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', label: '⚠️ URGENT — Tight Deadline',    border: 'rgba(245,158,11,0.3)' },
  standard: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: '✅ Standard',                    border: 'rgba(16,185,129,0.2)' },
};

function calculateDeadline(startDate, period, unit) {
  if (!startDate || period == null) return null;
  const d = new Date(startDate);
  d.setHours(0, 0, 0, 0);
  const u = unit.toLowerCase();
  if (u.startsWith('day')) d.setDate(d.getDate() + period);
  else if (u.startsWith('month')) d.setMonth(d.getMonth() + period);
  else if (u.startsWith('year')) d.setFullYear(d.getFullYear() + period);
  else return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((d - today) / (1000 * 60 * 60 * 24));
  return { deadline: d, daysLeft: diff, expired: diff < 0 };
}

export default function LegalDeadlineCalc() {
  const [selectedCat, setSelectedCat] = useState('All');
  const [selected, setSelected] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [result, setResult] = useState(null);
  const [search, setSearch] = useState('');

  const filtered = limitationData.filter(l =>
    (selectedCat === 'All' || l.category === selectedCat) &&
    (!search || l.type.toLowerCase().includes(search.toLowerCase()) || l.category.toLowerCase().includes(search.toLowerCase()))
  );

  const handleSelect = (item) => { setSelected(item); setResult(null); setStartDate(''); };

  const calculate = () => {
    if (!selected || !startDate || selected.period === 0) return;
    const res = calculateDeadline(startDate, selected.period, selected.unit.split(' ')[0]);
    setResult(res);
  };

  const urgencyColor = (u) => urgencyConfig[u]?.color || '#6b7280';

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon" style={{ background: 'linear-gradient(135deg, #b45309, #f59e0b)' }}>
          <Clock size={26} color="white" />
        </div>
        <h1 className="page-title">⏱️ Legal Deadline Calculator</h1>
        <p className="page-subtitle">Never miss a critical legal deadline. Covers Limitation Act 1963, BNSS, Consumer Act, RTI, NI Act, Motor Accidents, Labour Laws and more. Enter your start date — get the exact deadline and days remaining.</p>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-input-wrapper" style={{ flex: 1, minWidth: 200 }}>
          <input id="deadline-search" className="form-input" style={{ paddingLeft: '1rem' }}
            placeholder="Search case type... e.g. 'cheque bounce', 'appeal', 'consumer'"
            value={search} onChange={e => { setSearch(e.target.value); setSelected(null); }} />
        </div>
      </div>

      {/* Category Filter */}
      <div className="tags mb-4">
        <button className={`tag ${selectedCat === 'All' ? 'active' : ''}`} onClick={() => { setSelectedCat('All'); setSelected(null); }}>All</button>
        {categories.map(c => (
          <button key={c} className={`tag ${selectedCat === c ? 'active' : ''}`} onClick={() => { setSelectedCat(c); setSelected(null); }}>{c}</button>
        ))}
      </div>

      <div className="grid-2">
        {/* List */}
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 600, overflowY: 'auto' }}>
            {filtered.map((item, i) => {
              const urg = urgencyConfig[item.urgency];
              return (
                <button key={i} id={`deadline-item-${i}`}
                  onClick={() => handleSelect(item)}
                  style={{ width: '100%', textAlign: 'left', padding: '0.875rem 1rem', borderRadius: '0.875rem', border: `1.5px solid ${selected === item ? urg.color : 'var(--border-light)'}`, background: selected === item ? urg.bg : 'var(--bg-card)', cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.2s' }}>
                  <div style={{ display: 'flex', gap: '0.625rem', alignItems: 'center', marginBottom: '0.375rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-primary" style={{ fontSize: '0.6rem' }}>{item.category}</span>
                    <span style={{ fontSize: '0.65rem', background: urg.bg, color: urg.color, padding: '0.1rem 0.5rem', borderRadius: '1rem', fontWeight: 700, border: `1px solid ${urg.border}` }}>
                      {item.urgency === 'critical' ? '🚨 CRITICAL' : item.urgency === 'urgent' ? '⚠️ URGENT' : '✅ Standard'}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>{item.type}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{item.section}</span>
                    <span style={{ fontWeight: 800, color: urg.color, fontSize: '0.85rem' }}>
                      {item.period === 0 ? 'No limit' : `${item.period} ${item.unit}`}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Calculator Panel */}
        <div>
          {!selected ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem 2rem', border: '2px dashed var(--border-light)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏱️</div>
              <h4 style={{ color: 'var(--text-muted)', fontWeight: 400 }}>Select a case type from the left to calculate your legal deadline.</h4>
            </div>
          ) : (
            <div className="animate-fadeIn" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Selected Case Info */}
              <div className="card" style={{ background: urgencyConfig[selected.urgency]?.bg, borderColor: urgencyConfig[selected.urgency]?.border }}>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', marginBottom: '0.5rem' }}>{selected.type}</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.875rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{selected.category}</span>
                  <span style={{ fontSize: '0.65rem', background: urgencyConfig[selected.urgency]?.bg, color: urgencyConfig[selected.urgency]?.color, padding: '0.1rem 0.5rem', borderRadius: '1rem', fontWeight: 700 }}>{urgencyConfig[selected.urgency]?.label}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  {[
                    ['Limitation Period', selected.period === 0 ? 'No Limitation' : `${selected.period} ${selected.unit}`, urgencyColor(selected.urgency)],
                    ['Start Date From', selected.startEvent, '#1d4ed8'],
                    ['Legal Section', selected.section, '#7c3aed'],
                  ].map(([k, v, c]) => (
                    <div key={k} style={{ background: 'rgba(255,255,255,0.5)', borderRadius: '0.625rem', padding: '0.625rem' }}>
                      <div style={{ fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.2rem' }}>{k}</div>
                      <div style={{ fontSize: '0.82rem', fontWeight: 700, color: c }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Calculator */}
              {selected.period > 0 && (
                <div className="card">
                  <h4 className="mb-4">📅 Calculate Your Deadline</h4>
                  <div className="form-group mb-4">
                    <label className="form-label">When did the cause of action arise?</label>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                      👆 {selected.startEvent}
                    </div>
                    <input id="deadline-date-input" type="date" className="form-input" value={startDate}
                      onChange={e => { setStartDate(e.target.value); setResult(null); }}
                      max={new Date().toISOString().split('T')[0]} />
                  </div>
                  <button id="deadline-calc-btn" className="btn btn-primary w-full" onClick={calculate} disabled={!startDate} style={{ justifyContent: 'center' }}>
                    <Calculator size={16} /> Calculate Deadline
                  </button>
                </div>
              )}

              {/* Result */}
              {result && (
                <div className="card animate-scaleIn" style={{
                  background: result.expired ? 'rgba(239,68,68,0.06)' : result.daysLeft < 30 ? 'rgba(245,158,11,0.06)' : 'rgba(16,185,129,0.06)',
                  borderColor: result.expired ? '#ef4444' : result.daysLeft < 30 ? '#f59e0b' : '#10b981',
                }}>
                  <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '3rem', fontWeight: 900, color: result.expired ? '#ef4444' : result.daysLeft < 30 ? '#f59e0b' : '#10b981' }}>
                      {result.expired ? `${Math.abs(result.daysLeft)} days EXPIRED` : `${result.daysLeft} days left`}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Deadline: {result.deadline.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                  </div>

                  {result.expired && (
                    <div style={{ padding: '0.875rem', background: 'rgba(239,68,68,0.1)', borderRadius: '0.75rem', marginBottom: '1rem', fontSize: '0.875rem', lineHeight: 1.7 }}>
                      <strong>⚠️ Limitation has expired!</strong> However, Section 5 of the Limitation Act allows courts to condone delay if you can show "sufficient cause." File immediately with a condonation of delay application.
                    </div>
                  )}

                  {!result.expired && result.daysLeft < 30 && (
                    <div style={{ padding: '0.875rem', background: 'rgba(245,158,11,0.1)', borderRadius: '0.75rem', marginBottom: '1rem', fontSize: '0.875rem' }}>
                      <strong>⚠️ Less than 30 days remaining!</strong> Contact a lawyer immediately. Don't wait.
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '0.625rem', marginTop: '0.75rem' }}>
                    <div style={{ flex: 1, background: 'rgba(255,255,255,0.5)', borderRadius: '0.625rem', padding: '0.75rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{new Date(startDate).toLocaleDateString('en-IN')}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Start Date</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', fontWeight: 800, color: 'var(--text-muted)' }}>→</div>
                    <div style={{ flex: 1, background: 'rgba(255,255,255,0.5)', borderRadius: '0.625rem', padding: '0.75rem', textAlign: 'center' }}>
                      <div style={{ fontWeight: 800, fontSize: '1.25rem', color: result.expired ? '#ef4444' : result.daysLeft < 30 ? '#f59e0b' : '#10b981' }}>
                        {result.deadline.toLocaleDateString('en-IN')}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Deadline</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Important note */}
              <div className="card" style={{ background: 'rgba(59,130,246,0.04)', borderColor: 'rgba(59,130,246,0.15)', fontSize: '0.82rem', lineHeight: 1.8 }}>
                <strong style={{ color: '#1d4ed8' }}>⚖️ Important Note:</strong> Limitation periods may be suspended or extended due to COVID-19, force majeure, incapacity, fraud, or minority. Always consult a qualified lawyer for your specific case. This is general information only.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
