import { useState } from 'react';
import { Calculator, ChevronRight, Info } from 'lucide-react';

// ─── Court Fee Data (Indian courts) ──────────────────────────
const adValTable = [
  { upTo: 1000, fee: 50, pct: null },
  { upTo: 5000, fee: 75, pct: null },
  { upTo: 10000, fee: 125, pct: null },
  { upTo: 25000, fee: 200, pct: null },
  { upTo: 50000, fee: 300, pct: null },
  { upTo: 100000, fee: 500, pct: null },
  { upTo: 250000, fee: 1000, pct: null },
  { upTo: 500000, fee: 2000, pct: null },
  { upTo: 1000000, fee: 3500, pct: null },
  { upTo: 2500000, fee: 7500, pct: null },
  { upTo: 5000000, fee: 12500, pct: null },
  { upTo: 10000000, fee: 20000, pct: null },
  { upTo: null, fee: null, pct: 0.5, note: 'Above ₹1 cr — 0.5% subject to max cap per state' }, // above 1 cr
];

const civilStates = ['Maharashtra', 'Delhi', 'Karnataka', 'Tamil Nadu', 'General (Other States)'];

function getAdValFeeByState(amount, state) {
  if (!amount || amount <= 0) return 0;

  if (state === 'Maharashtra') {
    let fee = 0;
    if (amount <= 1000) {
      fee = 50;
    } else if (amount <= 5000) {
      fee = 50 + Math.ceil((amount - 1000) / 100) * 15;
    } else if (amount <= 10000) {
      fee = 650 + Math.ceil((amount - 5000) / 500) * 40;
    } else if (amount <= 50000) {
      fee = 1050 + Math.ceil((amount - 10000) / 1000) * 75;
    } else if (amount <= 100000) {
      fee = 4050 + Math.ceil((amount - 50000) / 2000) * 95;
    } else if (amount <= 1100000) {
      fee = 6430 + Math.ceil((amount - 100000) / 10000) * 200;
    } else {
      fee = 26430 + Math.ceil((amount - 1100000) / 100000) * 1200;
    }
    return Math.min(fee, 300000); // capped at ₹3,00,000 under Maharashtra Court Fees Act
  }

  if (state === 'Karnataka') {
    if (amount <= 15000) return Math.round(amount * 0.025);
    if (amount <= 75000) return Math.round(375 + (amount - 15000) * 0.075);
    if (amount <= 250000) return Math.round(4875 + (amount - 75000) * 0.07);
    if (amount <= 500000) return Math.round(17125 + (amount - 250000) * 0.065);
    if (amount <= 750000) return Math.round(33375 + (amount - 500000) * 0.06);
    if (amount <= 1000000) return Math.round(48375 + (amount - 750000) * 0.055);
    if (amount <= 1500000) return Math.round(62125 + (amount - 1000000) * 0.05);
    if (amount <= 2000000) return Math.round(87125 + (amount - 1500000) * 0.045);
    if (amount <= 2500000) return Math.round(109625 + (amount - 2000000) * 0.04);
    if (amount <= 3000000) return Math.round(129625 + (amount - 2500000) * 0.035);
    if (amount <= 4000000) return Math.round(147125 + (amount - 3000000) * 0.03);
    if (amount <= 5000000) return Math.round(177125 + (amount - 4000000) * 0.025);
    if (amount <= 6000000) return Math.round(202125 + (amount - 5000000) * 0.02);
    if (amount <= 7000000) return Math.round(222125 + (amount - 6000000) * 0.015);
    if (amount <= 8000000) return Math.round(237125 + (amount - 7000000) * 0.01);
    return Math.round(247125 + (amount - 8000000) * 0.005);
  }

  if (state === 'Delhi') {
    if (amount <= 50000) return 50;
    if (amount <= 100000) return Math.round(50 + (amount - 50000) * 0.03);
    if (amount <= 500000) return Math.round(1550 + (amount - 100000) * 0.035);
    if (amount <= 1000000) return Math.round(15550 + (amount - 500000) * 0.04);
    return Math.round(35550 + (amount - 1000000) * 0.04);
  }

  if (state === 'Tamil Nadu') {
    return Math.round(amount * 0.03);
  }

  // General fallback
  for (const slab of adValTable) {
    if (slab.upTo === null) return Math.min(Math.round(amount * 0.005), 150000);
    if (amount <= slab.upTo) return slab.fee;
  }
  return 0;
}

// Stamp Duty — approximate (varies by state)
const stampDutyRates = {
  Maharashtra:       { sale: 5.0, gift: 2.0, mortgage: 5.0, lease11m: 1.0, will: 0, notarize: 0.1 },
  Delhi:             { sale: 5.0, gift: 3.0, mortgage: 6.0, lease11m: 2.0, will: 0, notarize: 0.1 },
  Karnataka:         { sale: 5.65, gift: 2.0, mortgage: 5.65, lease11m: 1.0, will: 0, notarize: 0.1 },
  'Tamil Nadu':      { sale: 7.0, gift: 7.0, mortgage: 1.0, lease11m: 1.0, will: 0, notarize: 0.1 },
  Gujarat:           { sale: 4.9, gift: 2.45, mortgage: 4.9, lease11m: 1.0, will: 0, notarize: 0.1 },
  'Uttar Pradesh':   { sale: 7.0, gift: 7.0, mortgage: 4.0, lease11m: 2.0, will: 0, notarize: 0.1 },
  'West Bengal':     { sale: 5.0, gift: 5.0, mortgage: 5.0, lease11m: 1.0, will: 0, notarize: 0.1 },
  'Andhra Pradesh':  { sale: 5.0, gift: 2.0, mortgage: 5.0, lease11m: 0.5, will: 0, notarize: 0.1 },
  Rajasthan:         { sale: 5.0, gift: 5.0, mortgage: 5.0, lease11m: 2.0, will: 0, notarize: 0.1 },
  Kerala:            { sale: 8.0, gift: 2.0, mortgage: 5.0, lease11m: 1.0, will: 0, notarize: 0.1 },
};

const fixedFees = [
  { id: 'cheque_bounce', label: 'Cheque Dishonour (NI Act S.138)', court: 'Magistrate Court', fee: 200, note: 'Fixed fee — no ad valorem. File within 30+15+30 days of dishonour.' },
  { id: 'consumer_dc', label: 'Consumer Complaint — District Commission (< ₹50 lakh)', court: 'District Consumer Commission', fee: 200, note: 'Nominal fixed fee. No lawyer required. Resolution in ~90 days.' },
  { id: 'consumer_sc', label: 'Consumer Complaint — State Commission (₹50 lakh – ₹2 cr)', court: 'State Consumer Commission', fee: 2000, note: 'Fixed fee regardless of claim value.' },
  { id: 'consumer_nc', label: 'Consumer Complaint — National Commission (> ₹2 cr)', court: 'National Consumer Commission', fee: 5000, note: 'Delhi filing. Can be filed online.' },
  { id: 'rti', label: 'RTI Application (Central/State)', court: 'Public Authority (IPO/DD)', fee: 10, note: 'Just ₹10 by Indian Postal Order or court fee stamp. BPL citizens: FREE.' },
  { id: 'rti_appeal_cic', label: 'RTI 2nd Appeal (CIC)', court: 'CIC', fee: 0, note: 'Completely FREE. File online at cic.gov.in.' },
  { id: 'lok_adalat', label: 'Lok Adalat / NALSA Mediation', court: 'Legal Services Authority', fee: 0, note: '100% FREE. Award is final and binding. Fast resolution.' },
  { id: 'family_court', label: 'Matrimonial Petition (Divorce / Maintenance)', court: 'Family Court', fee: 250, note: 'Fixed fee. Varies slightly by state ± ₹50.' },
  { id: 'mact', label: 'Motor Accident Claim (MACT)', court: 'Motor Accident Claims Tribunal', fee: 0, note: 'NO court fee! Accident victims pay nothing — prescribed by statute.' },
  { id: 'writ_hc', label: 'Writ Petition (HC — Art. 226)', court: 'High Court', fee: 600, note: 'Approximate. Varies by HC. Maharashtra: ~₹625. Delhi: ~₹500. Urgent relief extra.' },
  { id: 'slp_sc', label: 'SLP (Supreme Court — Art. 136)', court: 'Supreme Court', fee: 3000, note: '₹3,000 base + ₹600 misc. Stamp paper and vakalatnama additional.' },
  { id: 'bail_sessions', label: 'Bail Application (Sessions Court)', court: 'Sessions Court', fee: 100, note: 'Fixed ₹100 court fee by court fee stamp.' },
  { id: 'bail_hc', label: 'Bail/Anticipatory Bail (High Court)', court: 'High Court', fee: 750, note: 'Approximate. Varies by HC jurisdiction.' },
  { id: 'execution', label: 'Execution Petition (for decree)', court: 'District Court', fee: 200, note: 'Fixed fee — separate from original suit fee.' },
];

const states = Object.keys(stampDutyRates);
const docTypes = [
  { key: 'sale', label: 'Sale Deed / Property Purchase' },
  { key: 'gift', label: 'Gift Deed' },
  { key: 'mortgage', label: 'Mortgage / Hypothecation' },
  { key: 'lease11m', label: '11-Month Leave & Licence / Lease' },
  { key: 'will', label: 'Will / Testament' },
];

export default function CourtFeeCalc() {
  const [activeSection, setActiveSection] = useState('civil');
  // Civil suit
  const [suitValue, setSuitValue] = useState('');
  const [civilState, setCivilState] = useState('Maharashtra');
  // Stamp duty
  const [stampState, setStampState] = useState('Maharashtra');
  const [stampDocType, setStampDocType] = useState('sale');
  const [propertyValue, setPropertyValue] = useState('');
  const [includeReg, setIncludeReg] = useState(true);
  const [includeGst, setIncludeGst] = useState(false);

  const civilFee = suitValue ? getAdValFeeByState(Number(suitValue.replace(/,/g, '')), civilState) : null;
  const cleanSuitVal = Number(suitValue.replace(/,/g, ''));

  const stampRate = stampDutyRates[stampState]?.[stampDocType] || 0;
  const propVal = Number(propertyValue.replace(/,/g, ''));
  const stampAmt = propVal ? Math.round(propVal * stampRate / 100) : null;
  const regFee = propVal && includeReg ? Math.min(Math.round(propVal * 0.01), 30000) : 0;
  const gst = includeGst && stampAmt ? Math.round(stampAmt * 0.18) : 0;
  const totalStamp = (stampAmt || 0) + regFee + gst;

  const sections = [
    { id: 'civil', label: '📑 Civil Suit (Ad Valorem)' },
    { id: 'stamp', label: '🏠 Stamp Duty Calculator' },
    { id: 'fixed', label: '🔢 Fixed Fee Reference' },
  ];

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon" style={{ background: 'linear-gradient(135deg, #1d4ed8, #3b82f6)' }}>
          <Calculator size={26} color="white" />
        </div>
        <h1 className="page-title">💰 Court Fee & Stamp Duty Calculator</h1>
        <p className="page-subtitle">Calculate exact court fees, stamp duty, and registration charges for any petition, suit, deed, or application across Indian courts. Covers all fee types — ad valorem, fixed, stamp duty by state.</p>
      </div>

      {/* Section Tabs */}
      <div className="tabs mb-6">
        {sections.map(s => (
          <button key={s.id} id={`fee-tab-${s.id}`} className={`tab ${activeSection === s.id ? 'active' : ''}`} onClick={() => setActiveSection(s.id)}>{s.label}</button>
        ))}
      </div>

      {/* ═══ CIVIL SUIT SECTION ═══ */}
      {activeSection === 'civil' && (
        <div className="grid-2 animate-fadeIn">
          <div className="card">
            <h4 className="mb-4" style={{ color: '#1d4ed8' }}>📑 Civil Suit — Court Fee (Ad Valorem)</h4>
            <p style={{ fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: 1.7 }}>For money recovery suits, property suits, and civil claims — court fee is calculated based on the value of the suit and the state jurisdiction.</p>
            
            <div className="grid-2 mb-4">
              <div className="form-group">
                <label className="form-label">Select State Jurisdiction</label>
                <select id="civil-state" className="form-select" value={civilState} onChange={e => setCivilState(e.target.value)}>
                  {civilStates.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Suit Value / Claim Amount (₹)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--text-muted)' }}>₹</span>
                  <input id="civil-suit-value" className="form-input" style={{ paddingLeft: '1.75rem' }}
                    placeholder="e.g. 500000"
                    value={suitValue} onChange={e => setSuitValue(e.target.value)} type="number" min="0" />
                </div>
              </div>
            </div>

            {civilFee !== null && suitValue && (
              <div className="animate-scaleIn" style={{ padding: '1.5rem', background: 'rgba(29,78,216,0.06)', borderRadius: '1rem', border: '2px solid rgba(29,78,216,0.2)', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#1d4ed8' }}>₹{civilFee.toLocaleString('en-IN')}</div>
                <div style={{ fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.25rem' }}>Court Fee (Approx.)</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  For suit value of ₹{Number(suitValue).toLocaleString('en-IN')} in {civilState}
                </div>
                <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(255,255,255,0.5)', borderRadius: '0.625rem', fontSize: '0.82rem', lineHeight: 1.7, textAlign: 'left' }}>
                  <strong>📌 Note:</strong> 
                  {civilState === 'Maharashtra' && ' Calculated under Schedule I, Article 1 of the Maharashtra Court Fees Act, 1959. Slabs range progressively, capped at a maximum of ₹3,00,000.'}
                  {civilState === 'Karnataka' && ' Calculated under Schedule I, Article 1 of the Karnataka Court-Fees and Suits Valuation Act, 1958. progressive sliding percentages (from 2.5% down to 0.5% for high values).'}
                  {civilState === 'Delhi' && ' Calculated under Schedule I, Article 1 of the Court Fees Act, 1870 as applicable to Delhi. Follows progressive slabs (3% to 4% exceeding thresholds).'}
                  {civilState === 'Tamil Nadu' && ' Calculated under the Tamil Nadu Court-Fees and Suits Valuation (Amendment) Act, 2017. Flat rate of 3.0% of the suit value.'}
                  {civilState === 'General (Other States)' && ' Approximate baseline progression based on default Schedule I of the Court Fees Act, 1870. Local states may vary.'}
                  <br /><span style={{ fontSize: '0.75rem', display: 'block', marginTop: '0.25rem', color: 'var(--text-secondary)' }}>Advocate welfare stamp, photo copies, process fees, and advocate fees are additional. Always cross-verify with the filing clerk.</span>
                </div>
              </div>
            )}

            {/* Dynamic Slabs Reference Table */}
            <div style={{ marginTop: '1.5rem' }}>
              <h5 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--text-muted)' }}>Estimated Slabs Reference for {civilState}</h5>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', fontSize: '0.8rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-secondary)' }}>
                      {['Sample Claim Value', 'Approx. Court Fee'].map(h => (
                        <th key={h} style={{ padding: '0.5rem 0.625rem', textAlign: 'left', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.72rem', textTransform: 'uppercase' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[10000, 50000, 100000, 500000, 1000000, 5000000].map((val, i) => {
                      const feeVal = getAdValFeeByState(val, civilState);
                      const isHighlighted = suitValue && Number(suitValue) >= val && (i === 5 || Number(suitValue) < [10000, 50000, 100000, 500000, 1000000, 5000000][i + 1]);
                      return (
                        <tr key={i} style={{ borderBottom: '1px solid var(--border-light)', background: isHighlighted ? 'rgba(29,78,216,0.06)' : 'transparent' }}>
                          <td style={{ padding: '0.5rem 0.625rem', fontFamily: 'monospace' }}>₹{val.toLocaleString('en-IN')}</td>
                          <td style={{ padding: '0.5rem 0.625rem', fontWeight: 700, color: '#1d4ed8' }}>₹{feeVal.toLocaleString('en-IN')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right column — extra info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card" style={{ background: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }}>
              <h4 className="mb-3" style={{ color: '#10b981' }}>🆓 Free / Reduced Fee Cases</h4>
              {[
                ['RTI Application', '₹10 only (BPL: Free!)', 'Any Public Authority'],
                ['Lok Adalat / NyayaBandhu', '₹0 — Completely Free', 'NALSA / SLSA'],
                ['MACT (Accident Victims)', '₹0 — No court fee', 'Claims Tribunal'],
                ['Consumer Complaint (< ₹5L)', '₹200 only', 'District Commission'],
                ['NALSA Legal Aid', '₹0 — Eligible for poor/women/SC/ST', 'NALSA / DLSA'],
              ].map(([label, fee, court]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-light)', fontSize: '0.82rem', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{label}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{court}</div>
                  </div>
                  <span style={{ fontWeight: 800, color: '#10b981' }}>{fee}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <h4 className="mb-3">📋 Other Charges to Budget For</h4>
              {[
                ['Vakalatnama', '₹3 court fee stamp'],
                ['Advocate Welfare Stamp', '₹2 per form'],
                ['Photo copies (per page)', '₹2–5'],
                ['Certified copy of judgment', '₹75–150 per 100 pages'],
                ['Process fee (summons)', '₹50–200 per party'],
                ['Court fee for memo of appeal', 'Same as original suit fee'],
                ['Notarization (per document)', '₹50–200'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.375rem 0', borderBottom: '1px solid var(--border-light)', fontSize: '0.82rem' }}>
                  <span>{k}</span>
                  <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ═══ STAMP DUTY SECTION ═══ */}
      {activeSection === 'stamp' && (
        <div className="grid-2 animate-fadeIn">
          <div className="card">
            <h4 className="mb-4" style={{ color: '#b45309' }}>🏠 Stamp Duty & Registration Calculator</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Select State</label>
                <select id="stamp-state" className="form-select" value={stampState} onChange={e => setStampState(e.target.value)}>
                  {states.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Document Type</label>
                <select id="stamp-doctype" className="form-select" value={stampDocType} onChange={e => setStampDocType(e.target.value)}>
                  {docTypes.map(d => <option key={d.key} value={d.key}>{d.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Property / Transaction Value (₹)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--text-muted)' }}>₹</span>
                  <input id="property-value" className="form-input" style={{ paddingLeft: '1.75rem' }}
                    type="number" min="0" placeholder="e.g. 5000000"
                    value={propertyValue} onChange={e => setPropertyValue(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                {[
                  ['includeReg', includeReg, setIncludeReg, 'Include Registration Fee (1%)'],
                  ['includeGst', includeGst, setIncludeGst, 'Add GST on Service (18%)'],
                ].map(([id, val, setter, label]) => (
                  <label key={id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', flex: 1 }}>
                    <input id={id} type="checkbox" checked={val} onChange={e => setter(e.target.checked)} style={{ width: 16, height: 16, accentColor: 'var(--teal-600)' }} />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {stampAmt !== null && propertyValue && (
              <div className="animate-scaleIn" style={{ marginTop: '1.5rem', padding: '1.5rem', background: 'rgba(180,83,9,0.06)', borderRadius: '1rem', border: '2px solid rgba(180,83,9,0.2)' }}>
                <h4 style={{ color: '#b45309', marginBottom: '1rem' }}>💰 Fee Breakdown</h4>
                {[
                  [`Stamp Duty (${stampRate}%)`, `₹${stampAmt.toLocaleString('en-IN')}`],
                  includeReg ? ['Registration Fee (1%, max ₹30K)', `₹${regFee.toLocaleString('en-IN')}`] : null,
                  includeGst ? [`GST on Services (18%)`, `₹${gst.toLocaleString('en-IN')}`] : null,
                ].filter(Boolean).map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid rgba(180,83,9,0.15)', fontSize: '0.875rem' }}>
                    <span>{k}</span>
                    <span style={{ fontWeight: 700, fontFamily: 'monospace' }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', fontSize: '1rem', fontWeight: 900 }}>
                  <span>Total Payable</span>
                  <span style={{ color: '#b45309' }}>₹{totalStamp.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}
          </div>

          <div className="card">
            <h4 className="mb-4">Stamp Duty Rates by State</h4>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', fontSize: '0.78rem', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-secondary)' }}>
                    <th style={{ padding: '0.5rem', textAlign: 'left', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>State</th>
                    <th style={{ padding: '0.5rem', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Sale</th>
                    <th style={{ padding: '0.5rem', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Gift</th>
                    <th style={{ padding: '0.5rem', fontWeight: 700, color: 'var(--text-muted)', fontSize: '0.7rem', textTransform: 'uppercase' }}>Mortgage</th>
                  </tr>
                </thead>
                <tbody>
                  {states.map(s => (
                    <tr key={s} style={{ borderBottom: '1px solid var(--border-light)', background: s === stampState ? 'rgba(180,83,9,0.06)' : 'transparent', cursor: 'pointer' }}
                      onClick={() => setStampState(s)}>
                      <td style={{ padding: '0.5rem', fontWeight: s === stampState ? 700 : 400 }}>{s}</td>
                      <td style={{ padding: '0.5rem', textAlign: 'center', fontFamily: 'monospace', fontWeight: 600, color: '#b45309' }}>{stampDutyRates[s].sale}%</td>
                      <td style={{ padding: '0.5rem', textAlign: 'center', fontFamily: 'monospace' }}>{stampDutyRates[s].gift}%</td>
                      <td style={{ padding: '0.5rem', textAlign: 'center', fontFamily: 'monospace' }}>{stampDutyRates[s].mortgage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ marginTop: '0.75rem', fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
              ⚠️ Rates are indicative (2024–25). Women buyers get concession in most states (1–2% less). Senior citizens may get additional rebates. Verify with your state's Registration & Stamps Department.
            </div>
          </div>
        </div>
      )}

      {/* ═══ FIXED FEE SECTION ═══ */}
      {activeSection === 'fixed' && (
        <div className="animate-fadeIn">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.875rem' }}>
            {fixedFees.map(f => (
              <div key={f.id} id={`fixedfee-${f.id}`} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', flex: 1, paddingRight: '0.5rem' }}>{f.label}</div>
                  <div style={{ fontWeight: 900, fontSize: '1.25rem', color: f.fee === 0 ? '#10b981' : '#1d4ed8', flexShrink: 0 }}>
                    {f.fee === 0 ? 'FREE' : `₹${f.fee}`}
                  </div>
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{f.court}</div>
                <div style={{ fontSize: '0.78rem', lineHeight: 1.6, color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: '0.5rem', padding: '0.5rem 0.75rem' }}>{f.note}</div>
              </div>
            ))}
          </div>

          <div className="card mt-4" style={{ background: 'rgba(13,148,136,0.06)', borderColor: 'rgba(13,148,136,0.2)' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Info size={20} color="var(--teal-600)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ fontSize: '0.85rem', lineHeight: 1.8 }}>
                <strong>Remember:</strong> For those below poverty line (BPL), SC/ST, women in some courts, and victims of trafficking/acid attacks — many fees are waived under NALSA / state legal service authority rules. Always ask for Legal Aid at your nearest District Legal Services Authority (DLSA) — it is your right under Article 39A.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
