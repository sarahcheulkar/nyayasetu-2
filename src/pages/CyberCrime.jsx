import { AlertCircle, Phone, Monitor, Shield, FileText, ExternalLink } from 'lucide-react';

const cyberCrimes = [
  { title: 'UPI / Banking Fraud', icon: '💳', steps: ['Call your bank IMMEDIATELY to block card/UPI', 'Call Cyber Crime Helpline: 1930', 'Report at cybercrime.gov.in within 24 hours', 'File FIR at nearest police station', 'Contact RBI Banking Ombudsman: 14448 (if bank unresponsive)'], sections: ['IT Act S.66C', 'IT Act S.66D', 'BNS-318'] },
  { title: 'Cyberbullying / Online Harassment', icon: '😰', steps: ['Document all evidence (screenshots with timestamps)', 'Block the offender on all platforms', 'Report on the platform directly', 'File complaint at cybercrime.gov.in', 'File FIR for serious threats under BNS Section 352/351', 'Contact National Cybercrime Helpline: 1930'], sections: ['IT Act S.66A struck down, use BNS-351', 'BNS-74', 'BNS-78 (Stalking)'] },
  { title: 'Identity Theft / Phishing', icon: '🎣', steps: ['Change ALL passwords immediately', 'Report to identity provider (Gmail, bank, etc.)', 'File complaint at cybercrime.gov.in', 'Notify your bank about potential phishing', 'File Aadhaar-related fraud complaint at UIDAI: 1947', 'Get police complaint number for bank/credit disputes'], sections: ['IT Act S.66C', 'IT Act S.66D', 'BNS-318'] },
  { title: 'Non-Consensual Intimate Images (Revenge Porn)', icon: '⚠️', steps: ['Report directly to the platform (Instagram, WhatsApp etc.)', 'File complaint at cybercrime.gov.in', 'File FIR under BNS Section 77 (voyeurism)', 'Contact Cyber Police of your state', 'NALSA provides free legal aid: 15100', 'Women Helpline: 1091'], sections: ['BNS-77', 'IT Act S.67', 'IT Act S.67A'] },
  { title: 'Hacking / Unauthorized Access', icon: '💻', steps: ['Don\'t touch the affected system', 'Take screenshots of suspicious activity', 'File complaint at cybercrime.gov.in', 'Report to CERT-In (if serious): incidents@cert-in.org.in', 'File FIR at cyber police station', 'Get details from your IT department (for corporate cases)'], sections: ['IT Act S.43', 'IT Act S.66', 'IT Act S.66B'] },
  { title: 'Fake News / Defamation Online', icon: '📱', steps: ['Screenshot and document the fake content', 'Report to the platform for content removal', 'Send legal notice demanding removal and apology', 'File defamation complaint under BNS Section 356', 'File complaint under IT Act for morphed images', 'Consider civil defamation suit for damages'], sections: ['BNS-356', 'IT Act S.66', 'IT Act S.67'] },
];

export default function CyberCrime() {
  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><AlertCircle size={28} /></div>
        <h1 className="page-title">Cyber Crime Assistance</h1>
        <p className="page-subtitle">Step-by-step guidance for reporting and recovering from cyber crimes in India. From UPI fraud to cyberbullying — know exactly what to do.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '2rem', padding: '1.25rem', background: 'var(--bg-secondary)', borderRadius: '1rem' }}>
        {[['1930', 'Cyber Crime Helpline', '📞'], ['cybercrime.gov.in', 'Online Report Portal', '🌐'], ['1091', 'Women Cyber Help', '👩'], ['CERT-In', 'Tech Cyber Incidents', '💻']].map(([num, label, em]) => (
          <div key={num} style={{ textAlign: 'center', padding: '0.875rem', background: 'var(--bg-card)', borderRadius: '0.75rem', border: '1px solid var(--border-light)' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{em}</div>
            <div style={{ fontWeight: 800, fontFamily: 'monospace', color: 'var(--teal-600)', fontSize: '1.1rem' }}>{num}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{label}</div>
          </div>
        ))}
      </div>
      <div className="grid-auto">
        {cyberCrimes.map((crime, i) => (
          <div key={i} id={`cyber-crime-${i}`} className="card">
            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{crime.icon}</div>
            <h4 style={{ marginBottom: '1rem' }}>{crime.title}</h4>
            <div style={{ marginBottom: '1rem' }}>
              {crime.steps.map((step, j) => (
                <div key={j} style={{ display: 'flex', gap: '0.625rem', marginBottom: '0.625rem', alignItems: 'flex-start' }}>
                  <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--teal-600)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 800, flexShrink: 0 }}>{j + 1}</div>
                  <span style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>{step}</span>
                </div>
              ))}
            </div>
            <div className="tags">
              {crime.sections.map(s => <span key={s} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{s}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
