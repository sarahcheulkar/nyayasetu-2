import { Phone, X, Shield, Scale, AlertTriangle, FileText, Heart } from 'lucide-react';

const emergencyRights = [
  {
    title: 'Right if Arrested',
    color: '#fca5a5',
    items: [
      'Right to know reason for arrest (Art 22)',
      'Right to consult a lawyer immediately',
      'Must be produced before Magistrate in 24 hours',
      'Right to remain SILENT (Art 20(3))',
      'Right to bail for bailable offences',
      'Cannot be tortured or coerced',
    ]
  },
  {
    title: 'Right Against Domestic Violence',
    color: '#fcd34d',
    items: [
      'Right to residence — cannot be evicted (DV Act)',
      'Right to Protection Order from Magistrate',
      'Right to maintenance and monetary relief',
      'File Zero FIR at ANY police station',
      'Free legal aid available (NALSA)',
      'Protection Officer in every district',
    ]
  },
  {
    title: 'Right to Free Legal Aid',
    color: '#6ee7b7',
    items: [
      'Free lawyers for all underprivileged citizens',
      'Free for women, children, SC/ST, disabled',
      'Free for income < ₹3 Lakh/year',
      'Free for undertrial prisoners',
      'NALSA covers all courts',
      'Apply at DLSA in your district',
    ]
  },
  {
    title: 'Fundamental Rights (Constitution)',
    color: '#93c5fd',
    items: [
      'Right to Equality (Art 14)',
      'Right Against Discrimination (Art 15)',
      'Right to Life & Liberty (Art 21)',
      'Right to Privacy (Art 21 — Puttaswamy)',
      'Freedom of Speech (Art 19)',
      'Right to Education (Art 21A)',
    ]
  },
  {
    title: 'Online Fraud / Cyber Crime',
    color: '#c4b5fd',
    items: [
      'Report at cybercrime.gov.in immediately',
      'Call Cyber Crime Helpline: 1930',
      'Block UPI/card at your bank app',
      'File FIR at nearest police station',
      'RBI Ombudsman for banking fraud',
      'IT Act 2000 gives criminal remedies',
    ]
  },
  {
    title: 'Medical Emergency Rights',
    color: '#f9a8d4',
    items: [
      'Hospital CANNOT refuse emergency treatment',
      'No money required for emergency admission (SC ruling)',
      'Call Ambulance: 108 (free across India)',
      'Mental health rights: Mental Healthcare Act 2017',
      'HIV/AIDS patients: HIV/AIDS Prevention Act 2017',
      'Victim of accident: Free cashless treatment (MV Act)',
    ]
  }
];

const hotlines = [
  { number: '112', label: 'Emergency (Police/Fire/Ambulance)', icon: '🚨' },
  { number: '1091', label: 'Women Helpline', icon: '👩' },
  { number: '108', label: 'Ambulance (Free)', icon: '🚑' },
  { number: '1930', label: 'Cyber Crime Helpline', icon: '💻' },
  { number: '15100', label: 'NALSA Free Legal Aid', icon: '⚖️' },
  { number: '181', label: 'Domestic Violence Helpline', icon: '🏠' },
  { number: '1098', label: 'Child Helpline (CHILDLINE)', icon: '👶' },
  { number: '14567', label: 'Senior Citizen Helpline', icon: '👴' },
];

export default function EmergencyMode({ onClose }) {
  return (
    <div className="emergency-overlay" id="emergency-overlay">
      <div className="emergency-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <AlertTriangle size={28} color="#fca5a5" />
          <div>
            <h2 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 900 }}>EMERGENCY RIGHTS ACCESS</h2>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.85rem' }}>Your constitutional rights & emergency contacts — always available</p>
          </div>
        </div>
        <button className="btn btn-ghost" style={{ color: 'white' }} onClick={onClose} id="emergency-close-btn">
          <X size={24} />
        </button>
      </div>

      <div className="emergency-content">
        {/* Hotlines */}
        <h3 style={{ color: 'white', marginBottom: '1rem', fontSize: '1.1rem' }}>📞 Emergency Hotlines — All FREE 24/7</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem', marginBottom: '2rem' }}>
          {hotlines.map((h, i) => (
            <div key={i} className="emergency-hotline" id={`hotline-${h.number}`}>
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.7, marginBottom: '0.2rem' }}>{h.icon} {h.label}</div>
                <div className="emergency-hotline-number">{h.number}</div>
              </div>
              <Phone size={20} style={{ opacity: 0.7 }} />
            </div>
          ))}
        </div>

        {/* Rights Cards */}
        <h3 style={{ color: 'white', marginBottom: '1rem', fontSize: '1.1rem' }}>⚖️ Your Legal Rights — Know Them Now</h3>
        <div className="emergency-grid">
          {emergencyRights.map((section, i) => (
            <div key={i} className="emergency-card">
              <h4 style={{ color: section.color }}>{section.title}</h4>
              <ul>
                {section.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: '2rem', padding: '1.5rem',
          background: 'rgba(255,255,255,0.1)', borderRadius: '1rem',
          border: '1px solid rgba(255,255,255,0.2)',
          textAlign: 'center', color: 'white'
        }}>
          <Heart size={24} style={{ color: '#fca5a5', marginBottom: '0.5rem' }} />
          <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.95rem' }}>
            <strong>Remember:</strong> You are not alone. India's legal system is here to protect you.
            NALSA (15100) provides FREE legal assistance 24/7 across all states.
            Every citizen has the right to justice — regardless of income, caste, gender or religion.
          </p>
        </div>
      </div>
    </div>
  );
}
