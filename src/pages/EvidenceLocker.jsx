import { useState, useRef, useEffect } from 'react';
import { Lock, Upload, FileText, Image, Headphones, Video, Trash2, Eye, Shield, Download, Cloud, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { storage } from '../firebase/config';
import { ref, uploadBytesResumable, getDownloadURL, listAll, deleteObject, getMetadata } from 'firebase/storage';

const FILE_TYPES = {
  document: { icon: FileText, color: '#3b82f6', label: 'Document' },
  image: { icon: Image, color: '#10b981', label: 'Image' },
  audio: { icon: Headphones, color: '#f59e0b', label: 'Audio' },
  video: { icon: Video, color: '#ef4444', label: 'Video' },
};

function getFileType(contentType) {
  if (!contentType) return 'document';
  if (contentType.startsWith('image')) return 'image';
  if (contentType.startsWith('audio')) return 'audio';
  if (contentType.startsWith('video')) return 'video';
  return 'document';
}

export default function EvidenceLocker() {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [tag, setTag] = useState('All');
  const fileRef = useRef();

  useEffect(() => {
    if (!user || !storage) {
      setLoading(false);
      return;
    }
    
    const fetchFiles = async () => {
      try {
        const listRef = ref(storage, `evidence/${user.uid}`);
        const res = await listAll(listRef);
        
        const filePromises = res.items.map(async (itemRef) => {
          const meta = await getMetadata(itemRef);
          const url = await getDownloadURL(itemRef);
          return {
            id: meta.name,
            name: meta.name,
            size: meta.size,
            type: getFileType(meta.contentType),
            date: meta.timeCreated,
            url: url,
            refPath: itemRef.fullPath
          };
        });
        
        const fetchedFiles = await Promise.all(filePromises);
        // Sort newest first
        fetchedFiles.sort((a, b) => new Date(b.date) - new Date(a.date));
        setFiles(fetchedFiles);
      } catch (error) {
        console.error("Error fetching files:", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchFiles();
  }, [user]);

  const handleFiles = async (selectedFiles) => {
    if (!user || !storage) return alert("Please log in to upload files.");
    
    setUploading(true);
    
    for (const file of Array.from(selectedFiles)) {
      try {
        const fileRefPath = `evidence/${user.uid}/${Date.now()}_${file.name}`;
        const storageRef = ref(storage, fileRefPath);
        
        // Upload file
        const snapshot = await uploadBytesResumable(storageRef, file);
        const url = await getDownloadURL(snapshot.ref);
        
        const newFile = {
          id: snapshot.ref.name,
          name: snapshot.ref.name.substring(snapshot.ref.name.indexOf('_') + 1), // Remove timestamp prefix
          size: snapshot.metadata.size,
          type: getFileType(snapshot.metadata.contentType),
          date: snapshot.metadata.timeCreated,
          url: url,
          refPath: snapshot.ref.fullPath
        };
        
        setFiles(prev => [newFile, ...prev]);
      } catch (err) {
        console.error("Upload failed for", file.name, err);
        alert(`Failed to upload ${file.name}`);
      }
    }
    
    setUploading(false);
  };

  const remove = async (fileObj) => {
    if (!confirm(`Delete ${fileObj.name}? This cannot be undone.`)) return;
    
    try {
      const fileRefPath = ref(storage, fileObj.refPath);
      await deleteObject(fileRefPath);
      setFiles(files.filter(f => f.id !== fileObj.id));
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to delete file.");
    }
  };

  const filtered = tag === 'All' ? files : files.filter(f => f.type === tag.toLowerCase());
  const formatSize = (bytes) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  if (!user) {
    return (
      <div className="page-container animate-fadeIn text-center py-12">
        <Lock size={48} className="mx-auto text-muted mb-4" />
        <h2>Please Log In</h2>
        <p className="text-muted">You need to log in to access your secure Evidence Locker.</p>
      </div>
    );
  }

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <div className="page-header-icon"><Cloud size={28} /></div>
        <h1 className="page-title">Evidence Locker</h1>
        <p className="page-subtitle">Secure, encrypted cloud storage for your case evidence. Files are securely tied to your verified account.</p>
      </div>

      {/* Security Note */}
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, rgba(13,148,136,0.08), rgba(13,148,136,0.03))', borderColor: 'var(--border-primary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 56, height: 56, borderRadius: '1rem', background: 'linear-gradient(135deg, var(--teal-600), var(--teal-400))', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Shield size={24} color="white" />
          </div>
          <div>
            <h4 style={{ marginBottom: '0.25rem' }}>Secure Firebase Storage</h4>
            <p style={{ margin: 0, fontSize: '0.875rem' }}>Files are stored securely in the cloud with strict security rules. Only YOU can access or view these files. Nobody else has permission.</p>
          </div>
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
      <div className={`upload-zone mb-6 ${dragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
        id="evidence-upload-zone"
        onClick={() => !uploading && fileRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files); }}>
        <input ref={fileRef} type="file" multiple hidden onChange={e => handleFiles(e.target.files)} />
        
        {uploading ? (
          <>
            <Loader2 size={40} className="spin" color="var(--teal-600)" style={{ marginBottom: '1rem' }} />
            <h4>Uploading securely to cloud...</h4>
          </>
        ) : (
          <>
            <Upload size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
            <h4>Drop files here or click to upload</h4>
            <p className="text-sm text-muted mt-2">Supports PDF, images, audio, video — Max 100MB per file</p>
            <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>
              <Upload size={16} /> Select Files
            </button>
          </>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="tabs">
        {['All', 'Document', 'Image', 'Audio', 'Video'].map(t => (
          <button key={t} id={`evidence-tab-${t}`} className={`tab ${tag === t ? 'active' : ''}`} onClick={() => setTag(t)}>{t} {t === 'All' ? `(${files.length})` : `(${files.filter(f => f.type === t.toLowerCase()).length})`}</button>
        ))}
      </div>

      {/* Files Grid */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 size={40} className="spin mx-auto text-teal-600 mb-4" />
          <p>Loading your secure files...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center" style={{ padding: 'var(--space-12)' }}>
          <Cloud size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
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
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={file.name}>{file.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label} • {formatSize(file.size || 0)}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(file.date).toLocaleDateString('en-IN')}</div>
                  </div>
                  <Lock size={14} color="var(--teal-600)" title="Cloud Encrypted" />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {file.type === 'image' && (
                    <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                      <Eye size={14} /> View
                    </a>
                  )}
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                    <Download size={14} /> Link
                  </a>
                  <button id={`evidence-delete-${file.id}`} className="btn btn-ghost btn-icon btn-sm" onClick={() => remove(file)} title="Delete"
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
