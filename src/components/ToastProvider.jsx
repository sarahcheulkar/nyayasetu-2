import React from 'react';
import { useAction } from '../context/ActionContext';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

export default function ToastProvider() {
  const { toastState } = useAction();

  if (!toastState.isVisible) return null;

  const icons = {
    success: <CheckCircle size={18} color="#10b981" />,
    error: <AlertCircle size={18} color="#ef4444" />,
    info: <Info size={18} color="#3b82f6" />
  };

  const bgColors = {
    success: 'rgba(16, 185, 129, 0.1)',
    error: 'rgba(239, 68, 68, 0.1)',
    info: 'rgba(59, 130, 246, 0.1)'
  };

  const borderColors = {
    success: '#10b981',
    error: '#ef4444',
    info: '#3b82f6'
  };

  return (
    <div className="animate-slideUp" style={{
      position: 'fixed',
      bottom: '2rem',
      right: '2rem',
      zIndex: 10000,
      background: 'var(--bg-card)',
      padding: '1rem 1.5rem',
      borderRadius: '0.75rem',
      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)',
      border: `1px solid ${bgColors[toastState.type]}`,
      borderLeft: `4px solid ${borderColors[toastState.type]}`,
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      minWidth: '250px'
    }}>
      {icons[toastState.type] || icons.info}
      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{toastState.message}</span>
    </div>
  );
}
