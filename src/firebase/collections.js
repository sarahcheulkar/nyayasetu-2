// ── Firestore Collection Helpers ──
// NyayaSetu — Central data access layer for Firestore

import { db } from './config';
import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, onSnapshot, serverTimestamp,
  addDoc, arrayUnion, arrayRemove, increment
} from 'firebase/firestore';

// ══════════════════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════════════════

/** Create or update a user profile in Firestore */
export async function createUserProfile(uid, data) {
  await setDoc(doc(db, 'users', uid), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    status: 'pending_verification', // Requires admin verification
    isAdmin: false,
  }, { merge: true });
}

/** Get a user profile */
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

/** Update user profile fields */
export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, 'users', uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/** Listen to user profile changes in real-time */
export function onUserProfile(uid, callback) {
  return onSnapshot(doc(db, 'users', uid), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
  });
}

// ══════════════════════════════════════════════════════════
// CASES
// ══════════════════════════════════════════════════════════

/** Add a case for a user */
export async function addCase(uid, caseData) {
  const ref = await addDoc(collection(db, 'users', uid, 'cases'), {
    ...caseData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    status: caseData.status || 'pending',
  });
  return ref.id;
}

/** Get all cases for a user */
export async function getCases(uid) {
  const snap = await getDocs(
    query(collection(db, 'users', uid, 'cases'), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Listen to cases in real-time */
export function onCases(uid, callback) {
  return onSnapshot(
    query(collection(db, 'users', uid, 'cases'), orderBy('createdAt', 'desc')),
    (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  );
}

/** Update a case */
export async function updateCase(uid, caseId, data) {
  await updateDoc(doc(db, 'users', uid, 'cases', caseId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/** Delete a case */
export async function deleteCase(uid, caseId) {
  await deleteDoc(doc(db, 'users', uid, 'cases', caseId));
}

// ══════════════════════════════════════════════════════════
// CASE MESSAGES (Normalized Chat Subcollection)
// ══════════════════════════════════════════════════════════

/** Add a message to a case's subcollection */
export async function addCaseMessage(uid, caseId, messageData) {
  const ref = await addDoc(collection(db, 'users', uid, 'cases', caseId, 'messages'), {
    ...messageData,
    timestamp: serverTimestamp(),
  });
  return ref.id;
}

/** Listen to a case's messages in real-time */
export function onCaseMessages(uid, caseId, callback) {
  return onSnapshot(
    query(collection(db, 'users', uid, 'cases', caseId, 'messages'), orderBy('timestamp', 'asc')),
    (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  );
}

// ══════════════════════════════════════════════════════════
// CLIENTS (for Lawyers)
// ══════════════════════════════════════════════════════════

export async function addClient(uid, clientData) {
  const ref = await addDoc(collection(db, 'users', uid, 'clients'), {
    ...clientData,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getClients(uid) {
  const snap = await getDocs(collection(db, 'users', uid, 'clients'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export function onClients(uid, callback) {
  return onSnapshot(
    collection(db, 'users', uid, 'clients'),
    (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  );
}

// ══════════════════════════════════════════════════════════
// TASKS
// ══════════════════════════════════════════════════════════

export async function addTask(uid, taskData) {
  const ref = await addDoc(collection(db, 'users', uid, 'tasks'), {
    ...taskData,
    createdAt: serverTimestamp(),
    completed: false,
  });
  return ref.id;
}

export async function getTasks(uid) {
  const snap = await getDocs(
    query(collection(db, 'users', uid, 'tasks'), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export function onTasks(uid, callback) {
  return onSnapshot(
    query(collection(db, 'users', uid, 'tasks'), orderBy('createdAt', 'desc')),
    (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  );
}

export async function toggleTask(uid, taskId, completed) {
  await updateDoc(doc(db, 'users', uid, 'tasks', taskId), {
    completed, updatedAt: serverTimestamp(),
  });
}

// ══════════════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════════════

export async function addNotification(uid, notification) {
  await addDoc(collection(db, 'users', uid, 'notifications'), {
    ...notification,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export function onNotifications(uid, callback) {
  return onSnapshot(
    query(collection(db, 'users', uid, 'notifications'), orderBy('createdAt', 'desc'), limit(20)),
    (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  );
}

export async function markNotificationRead(uid, notifId) {
  await updateDoc(doc(db, 'users', uid, 'notifications', notifId), { read: true });
}

// ══════════════════════════════════════════════════════════
// PUBLIC CONTENT (Admin-managed)
// ══════════════════════════════════════════════════════════

/** Get all items from a public content collection (laws, news, procedures) */
export async function getPublicContent(collectionName) {
  const snap = await getDocs(
    query(collection(db, collectionName), orderBy('updatedAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Listen to public content in real-time */
export function onPublicContent(collectionName, callback) {
  return onSnapshot(
    query(collection(db, collectionName), orderBy('updatedAt', 'desc')),
    (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  );
}

/** Add public content (admin only) */
export async function addPublicContent(collectionName, data) {
  return addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** Update public content (admin only) */
export async function updatePublicContent(collectionName, docId, data) {
  await updateDoc(doc(db, collectionName, docId), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/** Delete public content (admin only) */
export async function deletePublicContent(collectionName, docId) {
  await deleteDoc(doc(db, collectionName, docId));
}

// ══════════════════════════════════════════════════════════
// ADMIN — User Management
// ══════════════════════════════════════════════════════════

/** Get all users (admin only) */
export async function getAllUsers() {
  const snap = await getDocs(
    query(collection(db, 'users'), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Ban/unban a user (admin only) */
export async function setUserStatus(uid, status) {
  await updateDoc(doc(db, 'users', uid), {
    status, // 'active' | 'banned' | 'pending_verification'
    updatedAt: serverTimestamp(),
  });
}

/** Verify user account (admin only) */
export async function verifyUser(uid) {
  await updateDoc(doc(db, 'users', uid), {
    status: 'active',
    updatedAt: serverTimestamp(),
  });
}

/** Set user role (admin only) */
export async function setUserRole(uid, role) {
  await updateDoc(doc(db, 'users', uid), {
    role,
    updatedAt: serverTimestamp(),
  });
}

/** Set user as admin (admin only) */
export async function setUserAdmin(uid, isAdmin) {
  await updateDoc(doc(db, 'users', uid), {
    isAdmin,
    updatedAt: serverTimestamp(),
  });
}

// ══════════════════════════════════════════════════════════
// FIR MANAGEMENT (Smart FIR Flow)
// ══════════════════════════════════════════════════════════

export async function submitFIR(uid, firData) {
  const ref = await addDoc(collection(db, 'firs'), {
    ...firData,
    userId: uid,
    status: 'pending', // 'pending' | 'approved' | 'rejected'
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getUserFIRs(uid) {
  const snap = await getDocs(
    query(collection(db, 'firs'), where('userId', '==', uid), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function getAllFIRs() {
  const snap = await getDocs(
    query(collection(db, 'firs'), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateFIRStatus(firId, status) {
  await updateDoc(doc(db, 'firs', firId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

// ══════════════════════════════════════════════════════════
// LAWYER DIRECTORY MANAGEMENT
// ══════════════════════════════════════════════════════════

export async function addLawyer(lawyerData) {
  const ref = doc(collection(db, 'lawyers'));
  await setDoc(ref, { id: ref.id, ...lawyerData });
  return ref.id;
}

export async function deleteLawyer(lawyerId) {
  await deleteDoc(doc(db, 'lawyers', String(lawyerId)));
}

// ══════════════════════════════════════════════════════════
// GLOBAL SETTINGS (Feature Flags)
// ══════════════════════════════════════════════════════════

export async function getGlobalSettings() {
  const snap = await getDoc(doc(db, 'settings', 'features'));
  if (snap.exists()) return snap.data();
  // Default features
  return {
    enableSmartFIR: true,
    enableEvidenceLocker: true,
    enableLawyerConnect: true,
    enableRTIGenerator: true,
    enableCyberCrime: true,
    enableSituationAnalyzer: true,
    enableDecisionSupport: true,
    enableContractAnalyzer: true,
    maintenanceMode: false,
    globalAnnouncement: ''
  };
}

export async function updateGlobalSettings(settings) {
  await setDoc(doc(db, 'settings', 'features'), settings, { merge: true });
}

// ══════════════════════════════════════════════════════════
// ANALYTICS HELPERS
// ══════════════════════════════════════════════════════════

/** Log a page view for analytics */
export async function logPageView(pageName, userId) {
  await addDoc(collection(db, 'analytics_pageviews'), {
    page: pageName,
    userId: userId || 'anonymous',
    timestamp: serverTimestamp(),
    userAgent: navigator.userAgent,
    language: navigator.language,
  });
}

/** Increment a feature usage counter */
export async function logFeatureUsage(featureName) {
  const ref = doc(db, 'analytics_features', featureName);
  try {
    await updateDoc(ref, { count: increment(1), lastUsed: serverTimestamp() });
  } catch {
    await setDoc(ref, { count: 1, lastUsed: serverTimestamp(), feature: featureName });
  }
}

// ══════════════════════════════════════════════════════════
// EVIDENCE & AUDIT LOGS (E2EE Vault)
// ══════════════════════════════════════════════════════════

/** Upload file metadata to Firestore */
export async function uploadEvidenceMetadata(uid, fileMetadata) {
  const docRef = await addDoc(collection(db, 'evidence'), {
    ...fileMetadata,
    ownerId: uid,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/** Get all evidence metadata for a user from Firestore */
export async function getEvidenceList(uid) {
  const snap = await getDocs(
    query(
      collection(db, 'evidence'),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc')
    )
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

/** Delete evidence metadata from Firestore */
export async function deleteEvidenceMetadata(fileId) {
  await deleteDoc(doc(db, 'evidence', fileId));
}

/** Log a chain of custody audit event */
export async function logAuditEvent(uid, fileId, fileName, action) {
  await addDoc(collection(db, 'audit_logs'), {
    userId: uid,
    fileId,
    fileName,
    action, // 'UPLOADED' | 'VIEWED' | 'DELETED'
    timestamp: Date.now(),
    userAgent: navigator.userAgent,
  });
}

/** Fetch all audit logs for a specific file */
export async function getAuditLogsForFile(fileId) {
  const snap = await getDocs(
    query(
      collection(db, 'audit_logs'),
      where('fileId', '==', fileId),
      orderBy('timestamp', 'desc')
    )
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

