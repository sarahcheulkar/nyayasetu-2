import { useState, useRef, useEffect } from 'react';
import { 
  Lock, Unlock, Upload, FileText, Image, Headphones, Video, Trash2, 
  Eye, Shield, Download, Cloud, Loader2, History, AlertTriangle, 
  CheckCircle, Info, X, ShieldAlert, KeyRound
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { storage } from '../firebase/config';
import { ref, uploadBytes, getDownloadURL, deleteObject, getBlob } from 'firebase/storage';
import { encryptFile, decryptFile } from '../utils/cryptoUtils';
import { 
  uploadEvidenceMetadata, 
  getEvidenceList, 
  deleteEvidenceMetadata, 
  logAuditEvent, 
  getAuditLogsForFile 
} from '../firebase/collections';

const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const base64ToBlob = async (base64DataUrl) => {
  const res = await fetch(base64DataUrl);
  return await res.blob();
};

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

const formatDate = (dateObj) => {
  if (!dateObj) return '';
  if (dateObj.toDate && typeof dateObj.toDate === 'function') {
    return dateObj.toDate().toLocaleString('en-IN');
  }
  if (dateObj.seconds) {
    return new Date(dateObj.seconds * 1000).toLocaleString('en-IN');
  }
  return new Date(dateObj).toLocaleString('en-IN');
};

function getFriendlyErrorMessage(error, actionType = 'upload') {
  const errMsg = String(error?.message || error).toLowerCase();
  
  if (errMsg.includes('retry-limit-exceeded') || errMsg.includes('timeout')) {
    return "Unable to connect to the secure vault. Please check your internet connection or try again later.";
  }
  if (errMsg.includes('unauthorized') || errMsg.includes('permission-denied') || errMsg.includes('missing or insufficient permissions')) {
    return "Firebase Permission Denied: Your database rules are blocking this request. Please update your Firestore/Storage Security Rules to test mode.";
  }
  if (errMsg.includes('quota-exceeded')) {
    return "The secure vault is full. Please contact support.";
  }
  if (errMsg.includes('free storage limit exceeded')) {
    return String(error?.message || error);
  }
  if (errMsg.includes('mac check failed') || errMsg.includes('decrypted-failed') || errMsg.includes('decryption failed')) {
    return "Incorrect PIN. The file could not be unlocked.";
  }
  
  return `Unable to ${actionType} file. Server response: ${String(error?.message || error)}`;
}

export default function EvidenceLocker() {
  const { user, isFirebase } = useAuth();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [tag, setTag] = useState('All');
  const fileRef = useRef();

  // E2EE States
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinMode, setPinMode] = useState('encrypt'); // 'encrypt' | 'decrypt'
  const [currentFile, setCurrentFile] = useState(null); // File object (for upload) or File Metadata (for decrypt)
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');
  const [verifiedFiles, setVerifiedFiles] = useState({}); // { [fileId]: 'verified' | 'failed' }

  // Audit Logs States
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditFile, setAuditFile] = useState(null);
  const [loadingAudit, setLoadingAudit] = useState(false);

  // Fetch file list from Firestore instead of scanning Storage directly
  const fetchFiles = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const list = await getEvidenceList(user.id || user.uid);
      setFiles(list);
    } catch (error) {
      console.error("Error fetching evidence files:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [user]);

  // Triggers E2EE Pin Modal on File Selection
  const handleFiles = (selectedFiles) => {
    if (!user || !storage) return alert("Please log in to upload files.");
    if (!isFirebase) {
      alert("Upload Disabled: Demo accounts are not allowed to upload files to Cloud Storage. Please register a real account to test uploads.");
      return;
    }
    const file = selectedFiles[0]; // Encrypt one file at a time for safety
    if (!file) return;

    const MAX_LIMIT = 25 * 1024 * 1024; // 25 MB limit
    if (file.size > MAX_LIMIT) {
      alert(`Error: File size (${(file.size / 1024 / 1024).toFixed(2)} MB) exceeds the maximum limit of 25MB.`);
      return;
    }

    const currentTotalSize = files.reduce((a, f) => a + (f.size || 0), 0);
    if (currentTotalSize + file.size > MAX_LIMIT) {
      alert(`Upload blocked: This file (${(file.size / 1024 / 1024).toFixed(2)} MB) would exceed your total 25MB Forensic Vault storage limit. Currently using ${(currentTotalSize / 1024 / 1024).toFixed(2)} MB.`);
      return;
    }

    setCurrentFile(file);
    setPinMode('encrypt');
    setPinInput('');
    setPinError('');
    setPinModalOpen(true);
  };

  // Perform Local Encryption & Upload
  const executeEncryptionAndUpload = async () => {
    if (pinInput.length !== 4 || !/^\d+$/.test(pinInput)) {
      setPinError("PIN must be exactly 4 digits.");
      return;
    }

    setProcessing(true);
    setProcessingMessage("Generating keys and encrypting file locally...");
    setPinError('');

    try {
      // 1. Encrypt file client-side
      const { encryptedBlob, hash } = await encryptFile(currentFile, pinInput);

      let downloadUrl = '';
      let refPath = '';
      let payload = null;

      // 2. Try to upload E2EE packet to Storage, fallback to Firestore if restricted
      if (storage) {
        try {
          setProcessingMessage("Uploading encrypted packet to forensics vault...");
          const fileRefPath = `evidence/${user.id || user.uid}/${Date.now()}_${currentFile.name}`;
          const storageRef = ref(storage, fileRefPath);
          const snapshot = await uploadBytes(storageRef, encryptedBlob);
          downloadUrl = await getDownloadURL(snapshot.ref);
          refPath = snapshot.ref.fullPath;
        } catch (storageError) {
          console.warn("Storage upload failed, falling back to database storage:", storageError);
          // Firestore document limit is 1MB. Capping file payload size at 750KB to account for Base64 overhead
          if (encryptedBlob.size > 750 * 1024) {
            throw new Error("Free storage limit exceeded: Files larger than 750KB require Firebase Storage to be enabled. Please upload a smaller file.");
          }
          setProcessingMessage("Cloud Storage restricted. Saving to secure database...");
          payload = await blobToBase64(encryptedBlob);
        }
      } else {
        if (encryptedBlob.size > 750 * 1024) {
          throw new Error("Free storage limit exceeded: Files larger than 750KB require Firebase Storage to be enabled. Please upload a smaller file.");
        }
        setProcessingMessage("Saving securely to database...");
        payload = await blobToBase64(encryptedBlob);
      }

      // 3. Save reference and checksum in Firestore
      setProcessingMessage("Recording integrity hash in database...");
      const fileMetadata = {
        name: currentFile.name,
        size: currentFile.size,
        type: getFileType(currentFile.type),
        hash: hash,
        url: downloadUrl || null,
        refPath: refPath || null,
        payload: payload || null, // Stored directly in Firestore if storage isn't available
        mimeType: currentFile.type || 'application/octet-stream'
      };
      const fileId = await uploadEvidenceMetadata(user.id || user.uid, fileMetadata);

      // 4. Log the audit event for chain of custody
      setProcessingMessage("Registering Chain of Custody event...");
      await logAuditEvent(user.id || user.uid, fileId, currentFile.name, 'UPLOADED');

      // Update UI state
      const newFileObj = {
        id: fileId,
        ...fileMetadata,
        createdAt: { toDate: () => new Date() }
      };
      setFiles(prev => [newFileObj, ...prev]);

      // Reset states
      setPinModalOpen(false);
      setCurrentFile(null);
      setPinInput('');
    } catch (err) {
      console.error("Encryption/Upload failed:", err);
      setPinError(getFriendlyErrorMessage(err, 'upload'));
    } finally {
      setProcessing(false);
      setProcessingMessage('');
    }
  };

  // Perform Local Decryption, Integrity verification and download
  const executeDecryptionAndDownload = async () => {
    if (pinInput.length !== 4 || !/^\d+$/.test(pinInput)) {
      setPinError("PIN must be exactly 4 digits.");
      return;
    }

    setProcessing(true);
    setPinError('');

    try {
      let encryptedBlob;

      // 1. Download encrypted file as Blob or fetch from Firestore payload field
      if (currentFile.payload) {
        setProcessingMessage("Fetching data package from database...");
        encryptedBlob = await base64ToBlob(currentFile.payload);
      } else if (storage && currentFile.refPath) {
        setProcessingMessage("Downloading encrypted data package...");
        const storageRef = ref(storage, currentFile.refPath);
        encryptedBlob = await getBlob(storageRef);
      } else {
        throw new Error("Unable to locate secure payload. Storage path is missing.");
      }

      // 2. Decrypt locally
      setProcessingMessage("Decrypting payload & checking digital signatures...");
      const { decryptedBuffer, hash } = await decryptFile(encryptedBlob, pinInput);

      // 3. Verify SHA-256 Integrity Hash matches the Firestore value
      if (hash === currentFile.hash) {
        setVerifiedFiles(prev => ({ ...prev, [currentFile.id]: 'verified' }));

        // 4. Write Chain of Custody Audit Log
        await logAuditEvent(user.id || user.uid, currentFile.id, currentFile.name, 'VIEWED');

        // 5. Trigger local download of decrypted file
        const decryptedBlob = new Blob([decryptedBuffer], { type: currentFile.mimeType || 'application/octet-stream' });
        const decryptedUrl = URL.createObjectURL(decryptedBlob);

        const a = document.createElement('a');
        a.href = decryptedUrl;
        a.download = currentFile.name;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(decryptedUrl);

        setPinModalOpen(false);
        setCurrentFile(null);
        setPinInput('');
      } else {
        setVerifiedFiles(prev => ({ ...prev, [currentFile.id]: 'failed' }));
        setPinError("Security alert: The file integrity check failed. The file may have been modified or corrupted.");
      }
    } catch (err) {
      console.error("Decryption failed:", err);
      setVerifiedFiles(prev => ({ ...prev, [currentFile.id]: 'failed' }));
      setPinError(getFriendlyErrorMessage(err, 'decrypt'));
    } finally {
      setProcessing(false);
      setProcessingMessage('');
    }
  };

  // Delete file metadata and block
  const remove = async (fileObj) => {
    if (!confirm(`Delete ${fileObj.name}? This will permanently remove the encrypted evidence and metadata. This action is recorded.`)) return;

    try {
      // 1. Delete from Firebase Storage if it exists
      if (fileObj.refPath && storage) {
        try {
          const storageRef = ref(storage, fileObj.refPath);
          await deleteObject(storageRef);
        } catch (storageErr) {
          console.warn("Storage deletion error, continuing metadata purge:", storageErr);
        }
      }

      // 2. Delete metadata from Firestore
      await deleteEvidenceMetadata(fileObj.id);

      // 3. Append Chain of Custody event
      await logAuditEvent(user.id || user.uid, fileObj.id, fileObj.name, 'DELETED');

      // Update local state
      setFiles(files.filter(f => f.id !== fileObj.id));
    } catch (err) {
      console.error("Deletion failed:", err);
      alert("Failed to delete file from vault.");
    }
  };

  // Opens Audit Timeline Modal
  const openAuditTrail = async (fileObj) => {
    setAuditFile(fileObj);
    setAuditModalOpen(true);
    setLoadingAudit(true);
    setAuditLogs([]);
    try {
      const logs = await getAuditLogsForFile(fileObj.id);
      setAuditLogs(logs);
    } catch (err) {
      console.error("Error fetching audit logs:", err);
    } finally {
      setLoadingAudit(false);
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
      {/* Header */}
      <div className="page-header">
        <div className="page-header-icon" style={{ background: 'linear-gradient(135deg, #0d9488, #0f766e)' }}>
          <Shield size={28} />
        </div>
        <h1 className="page-title">Forensic Evidence Vault</h1>
        <p className="page-subtitle">End-to-End Encrypted (E2EE) tamper-proof storage. Your files are encrypted in your browser before upload, creating a legally admissible chain of custody.</p>
      </div>

      {/* Security Info Card */}
      <div className="card mb-6" style={{ background: 'linear-gradient(135deg, rgba(13,148,136,0.08), rgba(13,148,136,0.02))', borderColor: 'var(--teal-600)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.25rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: '0.75rem', background: 'linear-gradient(135deg, #0d9488, #0f766e)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <KeyRound size={22} color="white" />
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: '0 0 0.25rem 0', color: 'var(--teal-600)', fontWeight: 700 }}>Zero-Knowledge Local Encryption</h4>
            <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: '1.4', color: 'var(--text-secondary)' }}>
              Your <strong>data is encrypted</strong>. Your 4-digit PIN is processed locally inside your browser to seal files before upload. No plain text data or PINs ever touch the network. 
              <strong> Keep your PIN safe—it cannot be recovered.</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid-4 mb-6">
        {[
          { label: 'Total Evidence Items', value: files.length, color: '#0d9488' },
          { label: 'Verified Items', value: Object.values(verifiedFiles).filter(v => v === 'verified').length, color: '#10b981' },
          { label: 'Security Status', value: 'ACTIVE', color: '#3b82f6', subtitle: 'Zero Trust Access' },
          { label: 'Vault Space Used', value: `${(files.reduce((a, f) => a + (f.size || 0), 0) / 1024 / 1024).toFixed(2)} / 25 MB`, color: '#f59e0b' },
        ].map((s, i) => (
          <div key={i} className="stat-card" style={{ borderLeft: `4px solid ${s.color}` }}>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
            {s.subtitle && <div className="text-xs text-muted" style={{ fontWeight: 600 }}>{s.subtitle}</div>}
          </div>
        ))}
      </div>

      {/* Storage Progress Bar */}
      {(() => {
        const totalSize = files.reduce((a, f) => a + (f.size || 0), 0);
        const percent = Math.min(100, (totalSize / (25 * 1024 * 1024)) * 100);
        return (
          <div className="card mb-6" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ color: 'var(--text-primary)' }}>Forensic Vault Storage Space (Cumulative Quota)</span>
              <span style={{ color: percent > 90 ? 'var(--color-danger)' : 'var(--text-muted)' }}>
                {percent.toFixed(1)}% ({formatSize(totalSize)} of 25.0 MB used)
              </span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'var(--border-light)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${percent}%`, height: '100%', background: percent > 90 ? 'var(--color-danger)' : 'var(--teal-600)', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        );
      })()}

      {/* Upload Zone */}
      <div className={`upload-zone mb-6 ${dragging ? 'dragging' : ''} ${uploading ? 'uploading' : ''}`}
        id="evidence-upload-zone"
        onClick={() => !uploading && isFirebase && fileRef.current.click()}
        onDragOver={e => { e.preventDefault(); if (isFirebase) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); if (isFirebase) handleFiles(e.dataTransfer.files); }}
        style={{ cursor: isFirebase ? 'pointer' : 'not-allowed', opacity: isFirebase ? 1 : 0.7 }}
      >
        <input ref={fileRef} type="file" hidden onChange={e => handleFiles(e.target.files)} />
        
        {uploading ? (
          <>
            <Loader2 size={40} className="spin" color="var(--teal-600)" style={{ marginBottom: '1rem' }} />
            <h4>Uploading securely to forensics vault...</h4>
          </>
        ) : !isFirebase ? (
          <>
            <ShieldAlert size={40} color="var(--color-danger)" style={{ marginBottom: '1rem' }} />
            <h4 style={{ color: 'var(--color-danger)', fontWeight: 700 }}>Upload Blocked (Demo Session)</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem', maxWidth: '380px', margin: '0.25rem auto 0', lineHeight: 1.4 }}>
              To protect database and storage resource limits, file uploads are disabled for demo accounts. Please sign out and register a new custom account to test E2EE uploads.
            </p>
          </>
        ) : (
          <>
            <Upload size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
            <h4>Drop a file here or click to upload securely</h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Maximum cumulative limit of 25MB per user</p>
            <button className="btn btn-primary" style={{ marginTop: '1rem', background: '#0d9488', borderColor: '#0d9488' }} onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>
              <Upload size={16} /> Select File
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
          <p>Decrypting index and listing files...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-center" style={{ padding: 'var(--space-12)' }}>
          <Cloud size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <h3>Forensic Vault Empty</h3>
          <p>Securely upload case files, records, and media with cryptographic seals.</p>
        </div>
      ) : (
        <div className="grid-auto">
          {filtered.map(file => {
            const config = FILE_TYPES[file.type] || FILE_TYPES.document;
            const { icon: Icon, color, label } = config;
            const verifyStatus = verifiedFiles[file.id];

            return (
              <div key={file.id} id={`evidence-file-${file.id}`} className="card" style={{ padding: 'var(--space-5)', borderTop: `4px solid ${color}` }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={20} color={color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={file.name}>{file.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{label} • {formatSize(file.size || 0)}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Uploaded: {formatDate(file.createdAt)}</div>
                  </div>
                  <Lock size={15} color="#0d9488" title="Client-Side Encrypted" style={{ flexShrink: 0 }} />
                </div>

                {/* Integrity Verification Badges */}
                <div style={{ marginBottom: '1rem' }}>
                  {verifyStatus === 'verified' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#10b981', fontSize: '0.75rem', fontWeight: 700, background: 'rgba(16,185,129,0.08)', padding: '0.25rem 0.5rem', borderRadius: '0.375rem', width: 'fit-content' }}>
                      <CheckCircle size={13} /> Integrity: VERIFIED
                    </div>
                  ) : verifyStatus === 'failed' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#ef4444', fontSize: '0.75rem', fontWeight: 700, background: 'rgba(239,68,68,0.08)', padding: '0.25rem 0.5rem', borderRadius: '0.375rem', width: 'fit-content' }}>
                      <ShieldAlert size={13} /> Integrity: TAMPERED/FAILED
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, background: 'var(--bg-overlay)', padding: '0.25rem 0.5rem', borderRadius: '0.375rem', width: 'fit-content' }}>
                      <Info size={13} /> Status: Locked & Sealed
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center', whiteSpace: 'nowrap', border: '1px solid var(--border-medium)' }} 
                    onClick={() => {
                      setCurrentFile(file);
                      setPinMode('decrypt');
                      setPinInput('');
                      setPinError('');
                      setPinModalOpen(true);
                    }}>
                    <Unlock size={13} style={{ marginRight: '0.25rem' }} /> Unlock & Verify
                  </button>

                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openAuditTrail(file)} title="Chain of Custody Logs"
                    style={{ borderColor: 'var(--border-light)' }}>
                    <History size={14} />
                  </button>

                  <button id={`evidence-delete-${file.id}`} className="btn btn-ghost btn-icon btn-sm" onClick={() => remove(file)} title="Purge Evidence"
                    style={{ color: 'var(--color-danger)' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================== */}
      {/* 🔐 CRYPTO PIN MODAL (GLASSMORPHIC)        */}
      {/* ========================================== */}
      {pinModalOpen && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '420px', overflow: 'hidden' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Shield size={20} color="#0d9488" />
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                  {pinMode === 'encrypt' ? 'Secure Vault Encryption' : 'Evidence Decryption'}
                </h3>
              </div>
              {!processing && (
                <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setPinModalOpen(false); setCurrentFile(null); }}>
                  <X size={16} />
                </button>
              )}
            </div>
            
            <div className="modal-body" style={{ textAlign: 'center', position: 'relative' }}>
              {processing ? (
                <div style={{ padding: '2rem 1rem' }}>
                  <Loader2 size={36} className="spin text-teal-600 mx-auto mb-4" />
                  <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{processingMessage}</p>
                </div>
              ) : (
                <>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: '1.4' }}>
                    {pinMode === 'encrypt' 
                      ? 'Set a 4-digit PIN to encrypt this evidence. You must enter this exact PIN to view or download it later.' 
                      : 'Enter your 4-digit PIN to decrypt this file and verify its integrity against the forensic checksum.'
                    }
                  </p>

                  {/* PIN Input Field */}
                  <div style={{ display: 'flex', justifyContent: 'center', margin: '1rem 0 1.5rem' }}>
                    <input
                      type="password"
                      maxLength="4"
                      pattern="[0-9]*"
                      inputMode="numeric"
                      value={pinInput}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                        setPinInput(val);
                        setPinError('');
                      }}
                      placeholder="••••"
                      style={{
                        width: '160px',
                        letterSpacing: '0.75rem',
                        fontSize: '2rem',
                        textAlign: 'center',
                        fontWeight: 'bold',
                        padding: '0.5rem 0.25rem 0.5rem 0.75rem',
                        borderRadius: 'var(--radius-lg)',
                        border: '2px solid var(--border-medium)',
                        background: 'var(--bg-secondary)',
                      }}
                      autoFocus
                    />
                  </div>

                  {pinError && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#ef4444', fontSize: '0.75rem', justifyContent: 'center', marginBottom: '1rem', fontWeight: 600 }}>
                      <AlertTriangle size={14} /> {pinError}
                    </div>
                  )}

                  {/* Keypad */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', maxWidth: '220px', margin: '0 auto 1.5rem' }}>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <button
                        key={num}
                        className="btn btn-secondary"
                        style={{ height: '40px', padding: 0, fontSize: '1.1rem', fontWeight: 600 }}
                        onClick={() => {
                          if (pinInput.length < 4) setPinInput(prev => prev + num);
                        }}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      className="btn btn-secondary"
                      style={{ height: '40px', padding: 0, color: 'var(--color-danger)' }}
                      onClick={() => setPinInput('')}
                    >
                      Clear
                    </button>
                    <button
                      className="btn btn-secondary"
                      style={{ height: '40px', padding: 0, fontSize: '1.1rem', fontWeight: 600 }}
                      onClick={() => {
                        if (pinInput.length < 4) setPinInput(prev => prev + '0');
                      }}
                    >
                      0
                    </button>
                    <button
                      className="btn btn-secondary"
                      style={{ height: '40px', padding: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}
                      onClick={() => {
                        if (pinInput.length > 0) setPinInput(prev => prev.slice(0, -1));
                      }}
                    >
                      ⌫
                    </button>
                  </div>

                  <div className="modal-footer" style={{ padding: '1rem 0 0 0', borderTop: '1px solid var(--border-light)' }}>
                    <button 
                      className="btn btn-ghost" 
                      onClick={() => { setPinModalOpen(false); setCurrentFile(null); }}
                    >
                      Cancel
                    </button>
                    <button 
                      className="btn btn-primary" 
                      style={{ background: '#0d9488', borderColor: '#0d9488' }}
                      disabled={pinInput.length !== 4}
                      onClick={pinMode === 'encrypt' ? executeEncryptionAndUpload : executeDecryptionAndDownload}
                    >
                      {pinMode === 'encrypt' ? 'Encrypt & Upload' : 'Verify & Decrypt'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================== */}
      {/* 📜 CHAIN OF CUSTODY AUDIT TRAIL MODAL     */}
      {/* ========================================== */}
      {auditModalOpen && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <History size={20} color="#0d9488" />
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>Chain of Custody Log</h3>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '360px', whiteSpace: 'nowrap' }} title={auditFile?.name}>
                    File: {auditFile?.name}
                  </div>
                </div>
              </div>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => { setAuditModalOpen(false); setAuditFile(null); }}>
                <X size={16} />
              </button>
            </div>

            <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <div style={{ padding: '0.25rem 0.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', fontSize: '0.75rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <Shield size={14} color="#0d9488" style={{ flexShrink: 0, marginTop: '1px' }} />
                <span style={{ color: 'var(--text-secondary)' }}>
                  <strong>Security Policy:</strong> This audit trail is an immutable, append-only forensics ledger. Security rules prohibit modification or deletion of these logs by anyone.
                </span>
              </div>

              {loadingAudit ? (
                <div className="text-center py-8">
                  <Loader2 size={28} className="spin text-teal-600 mx-auto mb-2" />
                  <p className="text-sm">Retrieving chain of custody logs...</p>
                </div>
              ) : auditLogs.length === 0 ? (
                <p className="text-center text-muted py-6">No logs recorded for this evidence file.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', paddingLeft: '0.5rem' }}>
                  {auditLogs.map((log, index) => {
                    // Badge styles
                    let badgeColor = '#3b82f6'; // blue
                    let badgeBg = 'rgba(59,130,246,0.08)';
                    if (log.action === 'UPLOADED') {
                      badgeColor = '#10b981'; // green
                      badgeBg = 'rgba(16,185,129,0.08)';
                    } else if (log.action === 'DELETED') {
                      badgeColor = '#ef4444'; // red
                      badgeBg = 'rgba(239,68,68,0.08)';
                    }

                    return (
                      <div key={log.id || index} style={{ display: 'flex', gap: '1rem', position: 'relative' }}>
                        {/* Vertical line connector */}
                        {index < auditLogs.length - 1 && (
                          <div style={{ position: 'absolute', left: '7px', top: '16px', bottom: '-20px', width: '2px', background: 'var(--border-light)' }}></div>
                        )}

                        {/* Dot indicator */}
                        <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: badgeColor, border: '3px solid var(--bg-primary)', zIndex: 1, marginTop: '2px', flexShrink: 0 }}></div>
                        
                        {/* Log Details */}
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                              {log.action}
                            </span>
                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: badgeColor, background: badgeBg, padding: '0.1rem 0.4rem', borderRadius: '0.25rem' }}>
                              Forensic Sealed
                            </span>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                            {formatDate(log.timestamp)}
                          </div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: 'var(--bg-secondary)', padding: '0.35rem 0.5rem', borderRadius: '0.375rem', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={log.userAgent}>
                            Agent: {log.userAgent}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            <div className="modal-footer">
              <button className="btn btn-primary" style={{ background: '#0d9488', borderColor: '#0d9488' }} onClick={() => { setAuditModalOpen(false); setAuditFile(null); }}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
