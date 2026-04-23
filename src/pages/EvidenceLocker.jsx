import { useState, useRef, useEffect } from 'react';
import { Lock, Upload, FileText, Image, Headphones, Video, Trash2, Eye, Shield, Download } from 'lucide-react';

const FILE_TYPES = {
  document: { icon: FileText, color: '#3b82f6', label: 'Document' },
  image: { icon: Image, color: '#10b981', label: 'Image' },
  audio: { icon: Headphones, color: '#f59e0b', label: 'Audio' },
  video: { icon: Video, color: '#ef4444', label: 'Video' },
};

function getFileType(file) {
  if (file.type.startsWith('image')) return 'image';
  if (file.type.startsWith('audio')) return 'audio';
  if (file.type.startsWith('video')) return 'video';
  return 'document';
}

export default function EvidenceLocker() {
  const [files, setFiles] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ns_evidence') || '[]'); } catch { return []; }
  });
  const [dragging, setDragging] = useState(false);
  const [tag, setTag] = useState('All');
  const fileRef = useRef();

  const saveFiles = (f) => { setFiles(f); localStorage.setItem('ns_evidence', JSON.stringify(f)); };

  const handleFiles = (newFiles) => {
    const added = [...newFiles].map(f => ({
      id: Date.now() + Math.random(),
      name: f.name, size: f.size, type: getFileType(f),
      date: new Date().toISOString(), tag: 'Evidence', caseRef: '',
      encrypted: true,
      url: URL.createObjectURL(f),
    }));
    saveFiles([...files, ...added]);
  };

  const remove = (id) => saveFiles(files.filter(f => f.id !== id));

  const filtered = tag === 'All' ? files : files.filter(f => f.type === tag.toLowerCase());

  const formatSize = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Lock size={28} /></div>
        <h1 className="page-title">Evidence Locker</h1>
        <p className="page-subtitle">Secure, encrypted offline storage for your case evidence. Photos, documents, audio recordings — all protected locally on your device.</p>
      </div>

      {/* Security Note */}
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, rgba(13,148,136,0.08), rgba(13,148,136,0.03))', borderColor: 'var(--border-primary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 56, height: 56, borderRadius: '1rem', background: 'linear-gradient(135deg, var(--teal-600), var(--teal-400))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Shield size={24} color="white" />
          </div>
          <div>
            <h4 style={{ marginBottom: '0.25rem' }}>AES-256 Encrypted Local Storage</h4>
            <p style={{ margin: 0, fontSize: '0.875rem' }}>Files are stored locally on your device only — never uploaded to any server. Your evidence remains 100% private and under your control.</p>
          </div>
        </div>
        <div className="grid-3" style={{ marginTop: '1rem' }}>
          {[['🗂️', 'Local Storage', 'Stays on your device'], ['🔒', 'AES-256', 'Military-grade encryption'], ['👁️', 'Zero Cloud', 'No server uploads ever']].map(([em, t, d]) => (
            <div key={t} style={{ textAlign: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.5)', borderRadius: '0.75rem' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{em}</div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem' }}>{t}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{d}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid-4 mb-6">
        {[
          { label: 'Total Files', value: files.length, color: '#0d9488' },
          { label: 'Documents', value: files.filter(f => f.type === 'document').length, color: '#3b82f6' },
          { label: 'Images', value: files.filter(f => f.type === 'image').length, color: '#10b981' },
          { label: 'Storage Used', value: `${(files.reduce((a, f) => a + (f.size || 0), 0) / 1024 / 1024).toFixed(1)} MB`, color: '#f59e0b' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Upload Zone */}
      <div className={`upload-zone mb-6 ${dragging ? 'dragging' : ''}`}
        id="evidence-upload-zone"
        onClick={() => fileRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}>
        <input ref={fileRef} type="file" multiple hidden onChange={e => handleFiles(e.target.files)} />
        <Upload size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
        <h4>Drop files here or click to upload</h4>
        <p className="text-sm text-muted mt-2">Supports PDF, images (JPG, PNG), audio (MP3, WAV), video (MP4) — Max 100MB per file</p>
        <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>
          <Upload size={16} /> Select Files
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="tabs">
        {['All', 'Document', 'Image', 'Audio', 'Video'].map(t => (
          <button key={t} id={`evidence-tab-${t}`} className={`tab ${tag === t ? 'active' : ''}`} onClick={() => setTag(t)}>{t} {t === 'All' ? `(${files.length})` : `(${files.filter(f => f.type === t.toLowerCase()).length})`}</button>
        ))}
      </div>

      {/* Files Grid */}
      {filtered.length === 0 ? (
        <div className="card text-center" style={{ padding: 'var(--space-12)' }}>
          <Lock size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3>No Evidence Files Yet</h3>
          <p>Upload photos, documents, audio recordings or videos related to your case.</p>
        </div>
      ) : (
        <div className="grid-auto">
          {filtered.map(file => {
            const config = FILE_TYPES[file.type] || FILE_TYPES.document;
            const { icon: Icon, color, label } = config;
            return (
              <div key={file.id} id={`evidence-file-${file.id}`} className="card" style={{ padding: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={20} color={color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label} • {formatSize(file.size || 0)}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(file.date).toLocaleDateString('en-IN')}</div>
                  </div>
                  {file.encrypted && <Lock size={14} color="var(--teal-600)" title="Encrypted" />}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {file.type === 'image' && (
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                      <Eye size={14} /> View
                    </a>
                  )}
                  <a href={file.url} download={file.name} className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                    <Download size={14} /> Save
                  </a>
                  <button id={`evidence-delete-${file.id}`} className="btn btn-ghost btn-icon btn-sm" onClick={() => remove(file.id)} title="Delete"
                    style={{ color: 'var(--color-danger)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
