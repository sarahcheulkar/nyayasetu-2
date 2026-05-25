import React from 'react';
import { Construction, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLang } from '../context/LanguageContext';

export default function ComingSoon() {
  const navigate = useNavigate();
  const { t } = useLang();

  return (
    <div className="page-container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="glass-card" style={{ maxWidth: 400, width: '100%', textAlign: 'center', padding: '3rem 2rem' }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%', background: 'var(--color-primary-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem',
          color: 'var(--color-primary)'
        }}>
          <Construction size={40} />
        </div>
        
        <h1 style={{ fontSize: '1.75rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
          Coming Soon
        </h1>
        
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', lineHeight: 1.6 }}>
          We are working hard to bring this feature to your mobile device. It will be available in the next major update!
        </p>

        <button 
          className="btn btn-primary" 
          onClick={() => navigate(-1)} 
          style={{ width: '100%', justifyContent: 'center' }}
        >
          <ArrowLeft size={18} />
          Go Back
        </button>
      </div>
    </div>
  );
}
