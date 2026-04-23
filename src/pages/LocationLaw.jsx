import { MapPin, AlertCircle, Scale, Phone } from 'lucide-react';
import { useState } from 'react';

const stateData = {
  'Maharashtra': { capital: 'Mumbai', hc: 'Bombay High Court', specialLaws: ['Maharashtra Rent Control Act', 'Maharashtra Prevention of Begging Act', 'MMRDA regulations'], crime: { property: 'High', cyber: 'Very High', women: 'Moderate' }, nalsa: 'MSLA - 1800-228-030', police: '100 / 8888817766', lokAdalat: 'Every 2nd Saturday' },
  'Delhi': { capital: 'New Delhi', hc: 'Delhi High Court', specialLaws: ['Delhi Rent Control Act', 'Delhi Police Act', 'Delhi Excise Act'], crime: { property: 'High', cyber: 'Very High', women: 'Very High' }, nalsa: 'DSLSA - 011-23890533', police: '100 / 7827-170-170', lokAdalat: 'Every 1st Saturday' },
  'Karnataka': { capital: 'Bengaluru', hc: 'Karnataka High Court', specialLaws: ['Karnataka Shops & Establishments Act', 'Karnataka Rent Act', 'BBMP Act'], crime: { property: 'Moderate', cyber: 'High', women: 'Moderate' }, nalsa: 'KSLSA - 080-22865999', police: '100 / 080-22942222', lokAdalat: 'Every 2nd Saturday' },
  'Tamil Nadu': { capital: 'Chennai', hc: 'Madras High Court', specialLaws: ['Tamil Nadu Rent Control Act', 'Tamil Nadu Gaming Act', 'Tamil Nadu Prohibition Act'], crime: { property: 'Moderate', cyber: 'High', women: 'Moderate' }, nalsa: 'TNSLSA - 044-25381260', police: '100 / 044-28592750', lokAdalat: 'Every 3rd Saturday' },
  'Uttar Pradesh': { capital: 'Lucknow', hc: 'Allahabad High Court', specialLaws: ['UP Gangsters Act', 'UP Urban Buildings Regulation Act', 'NSA'], crime: { property: 'Very High', cyber: 'High', women: 'High' }, nalsa: 'UPSLSA - 0522-2239077', police: '100 / 112', lokAdalat: 'Every 2nd Saturday' },
  'West Bengal': { capital: 'Kolkata', hc: 'Calcutta High Court', specialLaws: ['West Bengal Premises Tenancy Act', 'WB Police Act'], crime: { property: 'Moderate', cyber: 'Moderate', women: 'Moderate' }, nalsa: 'WBSLSA - 033-22484660', police: '100', lokAdalat: 'Monthly' },
};

const crimeColor = { 'Very High': '#ef4444', 'High': '#f59e0b', 'Moderate': '#10b981', 'Low': '#3b82f6' };

export default function LocationAwareness() {
  const [selectedState, setSelectedState] = useState('Maharashtra');
  const data = stateData[selectedState];
  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><MapPin size={28} /></div>
        <h1 className="page-title">Location-Based Law Awareness</h1>
        <p className="page-subtitle">State-specific laws, local court contacts, legal aid numbers, and crime awareness tailored to your location.</p>
      </div>
      <div className="form-group mb-6">
        <label className="form-label">Select Your State</label>
        <select id="state-selector" className="form-select" value={selectedState} onChange={e => setSelectedState(e.target.value)} style={{ maxWidth: 300 }}>
          {Object.keys(stateData).map(s => <option key={s}>{s}</option>)}
        </select>
      </div>
      {data && (
        <div className="animate-fadeIn">
          <div className="grid-2 mb-6">
            <div className="card">
              <h4 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Scale size={16} color="var(--teal-600)" /> State Legal Info</h4>
              {[['Capital', data.capital], ['High Court', data.hc], ['Legal Aid Helpline', data.nalsa], ['Police Helpline', data.police], ['Lok Adalat', data.lokAdalat]].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border-light)', fontSize: '0.875rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{k}</span>
                  <span style={{ fontWeight: 600, fontFamily: k.includes('Helpline') ? 'monospace' : undefined }}>{v}</span>
                </div>
              ))}
            </div>
            <div className="card">
              <h4 className="mb-3" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertCircle size={16} color="var(--teal-600)" /> Crime Awareness Index</h4>
              {Object.entries(data.crime).map(([type, level]) => (
                <div key={type} style={{ marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.375rem' }}>
                    <span style={{ fontSize: '0.875rem', textTransform: 'capitalize' }}>{type.replace(/([A-Z])/g, ' $1')} Crime</span>
                    <span style={{ fontWeight: 700, color: crimeColor[level], fontSize: '0.8rem' }}>{level}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: level === 'Very High' ? '90%' : level === 'High' ? '70%' : level === 'Moderate' ? '50%' : '30%', background: crimeColor[level] }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h4 className="mb-3">State-Specific Laws (applies in {selectedState})</h4>
            <div className="grid-3">
              {data.specialLaws.map((law, i) => (
                <div key={i} style={{ padding: '0.875rem', background: 'var(--bg-secondary)', borderRadius: '0.75rem', fontSize: '0.875rem', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ color: 'var(--teal-600)' }}>⚖️</span> {law}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
