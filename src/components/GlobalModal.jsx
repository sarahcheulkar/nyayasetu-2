import React from 'react';
import { useAction } from '../context/ActionContext';
import { X, CheckCircle, AlertCircle } from 'lucide-react';

export default function GlobalModal() {
  const { modalState, closeModal, showToast } = useAction();

  if (!modalState.isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    closeModal();
    showToast(`${modalState.title} request submitted successfully.`);
  };

  return (
    <div className="animate-fadeIn" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, backdropFilter: 'blur(4px)' }}>
      <div className="card animate-slideUp" style={{ width: '100%', maxWidth: '500px', position: 'relative', margin: '1rem', padding: '1.5rem', maxHeight: '90vh', overflowY: 'auto' }}>
        <button onClick={closeModal} style={{ position: 'absolute', right: '1rem', top: '1rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
          <X size={20} />
        </button>
        
        <h3 style={{ marginBottom: '1.5rem', paddingRight: '2rem' }}>{modalState.title}</h3>
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {modalState.type === 'NEW_CASE' && (
            <>
              <div className="form-group">
                <label className="form-label">Client Name</label>
                <input required className="form-input" placeholder="Enter client name" />
              </div>
              <div className="form-group">
                <label className="form-label">Case Type</label>
                <select className="form-select"><option>Civil</option><option>Criminal</option><option>Corporate</option></select>
              </div>
              <div className="form-group">
                <label className="form-label">Initial Notes</label>
                <textarea className="form-textarea" placeholder="Add some context..."></textarea>
              </div>
            </>
          )}

          {modalState.type === 'NEW_CLIENT' && (
            <>
              <div className="form-group">
                <label className="form-label">Company / Individual Name</label>
                <input required className="form-input" placeholder="e.g. Reliance Industries" />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Email</label>
                <input required type="email" className="form-input" placeholder="email@example.com" />
              </div>
            </>
          )}

          {modalState.type === 'CONTACT_CLIENT' && (
            <>
              <div className="form-group">
                <label className="form-label">Message Subject</label>
                <input required className="form-input" defaultValue={`Update on Case`} />
              </div>
              <div className="form-group">
                <label className="form-label">Message Body</label>
                <textarea required className="form-textarea" placeholder="Type your message here..."></textarea>
              </div>
            </>
          )}

          {modalState.type === 'NEW_INVOICE' && (
            <>
              <div className="form-group">
                <label className="form-label">Amount (₹)</label>
                <input required type="number" className="form-input" placeholder="e.g. 50000" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input required className="form-input" placeholder="e.g. Drafting & Filing Fees" />
              </div>
            </>
          )}

          {!['NEW_CASE', 'NEW_CLIENT', 'CONTACT_CLIENT', 'NEW_INVOICE'].includes(modalState.type) && (
            <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
              This action requires additional configuration. Click proceed to simulate completion.
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
            <button type="button" onClick={closeModal} className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Confirm Action</button>
          </div>
        </form>
      </div>
    </div>
  );
}
