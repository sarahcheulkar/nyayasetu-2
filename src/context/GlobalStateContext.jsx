// ── GlobalStateContext with Firestore Integration ──
// NyayaSetu — Hybrid state: Firestore when online, local fallback
import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { myLawyerData } from '../data/dashboard_data';

// Lazy-load Firestore collections to avoid crashes if Firebase isn't ready
let Collections = null;
const getCollections = async () => {
  if (!Collections) {
    try {
      Collections = await import('../firebase/collections');
    } catch (e) {
      console.warn('[State] Could not load Firestore collections:', e);
    }
  }
  return Collections;
};

const GlobalStateContext = createContext();

export function GlobalStateProvider({ children }) {
  const { user, isFirebase } = useAuth();

  // ── State ──
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [timeLogs, setTimeLogs] = useState([]);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Welcome to NyayaSetu!', desc: 'Your AI-powered legal companion is ready.', type: 'info', time: 'Just now' },
  ]);
  const [globalSettings, setGlobalSettings] = useState({
    enableSmartFIR: true, enableEvidenceLocker: true, enableLawyerConnect: true,
    enableRTIGenerator: true, enableCyberCrime: true, enableSituationAnalyzer: true,
    enableDecisionSupport: true, enableContractAnalyzer: true, maintenanceMode: false, globalAnnouncement: ''
  });

  // ── Real-time Firestore listeners when authenticated with Firebase ──
  useEffect(() => {
    if (!user?.id) {
      setCases([]);
      setClients([]);
      setTasks([]);
      return;
    }

    if (!isFirebase) {
      // Demo accounts: load presentation dummy data
      setCases(myLawyerData.cases || []);
      setClients(myLawyerData.clients || []);
      setTasks(myLawyerData.upcomingTasks || []);
      return;
    }

    // Real Firebase accounts: start clean and fetch from Firestore
    setCases([]);
    setClients([]);
    setTasks([]);

    let unsubscribers = [];

    const setupListeners = async () => {
      const C = await getCollections();
      if (!C) return; // Firestore not available

      try {
        const settings = await C.getGlobalSettings();
        if (settings) setGlobalSettings(settings);
      } catch (e) {
        console.warn('Failed to load global settings', e);
      }

      try {
        // Cases listener based on Role
        let casesUnsub;
        if (user.role === 'lawyer') {
          casesUnsub = C.onLawyerCases(user.id, (firestoreCases) => setCases(firestoreCases || []));
        } else if (user.role === 'law_firm') {
          casesUnsub = C.onFirmCases(user.id, (firestoreCases) => setCases(firestoreCases || []));
        } else if (user.role === 'court_officer') {
          casesUnsub = C.onCourtCases(user.id, (firestoreCases) => setCases(firestoreCases || []));
        } else {
          // Default Citizen
          casesUnsub = C.onCases(user.id, (firestoreCases) => setCases(firestoreCases || []));
        }
        unsubscribers.push(casesUnsub);

        // Clients & TimeLogs listener (for lawyers)
        if (user.role === 'lawyer' || user.role === 'law_firm') {
          unsubscribers.push(
            C.onClients(user.id, (firestoreClients) => {
              setClients(firestoreClients || []);
            })
          );
          unsubscribers.push(
            C.onTimeLogs(user.id, (firestoreTimeLogs) => {
              setTimeLogs(firestoreTimeLogs || []);
            })
          );
        }

        // Tasks listener
        unsubscribers.push(
          C.onTasks(user.id, (firestoreTasks) => {
            setTasks(firestoreTasks || []);
          })
        );

        // Notifications listener
        unsubscribers.push(
          C.onNotifications(user.id, (firestoreNotifs) => {
            setNotifications(firestoreNotifs.map(n => ({
              ...n,
              time: n.createdAt ? formatTimeAgo(n.createdAt.toDate?.() || new Date()) : 'Just now',
            })));
          })
        );
      } catch (e) {
        console.warn('[State] Failed to set up Firestore listeners:', e);
      }
    };

    setupListeners();
    return () => unsubscribers.forEach(unsub => { try { unsub(); } catch {} });
  }, [user?.id, isFirebase, user?.role]);

  // ── Actions ──

  const addCase = async (newCase) => {
    if (isFirebase && user?.id) {
      try {
        const C = await getCollections();
        if (C) await C.addCase(user.id, newCase);
        await addNotification({
          title: 'New Case Added',
          desc: `Case "${newCase.title}" has been registered.`,
          type: 'success',
        });
        return;
      } catch (e) {
        console.error('[State] Firestore addCase failed, using local:', e);
      }
    }
    // Local fallback
    setCases(prev => [{
      ...newCase,
      id: `CN-${Math.floor(Math.random() * 9000) + 1000}`,
    }, ...prev]);
    addNotification({
      title: 'New Case Added',
      desc: `Case "${newCase.title}" has been registered.`,
      type: 'success',
    });
  };

  const addClient = async (newClient) => {
    if (isFirebase && user?.id) {
      try {
        const C = await getCollections();
        if (C) await C.addClient(user.id, newClient);
        await addNotification({
          title: 'New Client Added',
          desc: `${newClient.name} has been added to your client list.`,
          type: 'info',
        });
        return;
      } catch (e) {
        console.error('[State] Firestore addClient failed, using local:', e);
      }
    }
    setClients(prev => [{
      ...newClient,
      id: `CL-${Math.floor(Math.random() * 9000) + 1000}`,
      cases: 0,
      outstanding: 0,
    }, ...prev]);
    addNotification({
      title: 'New Client Added',
      desc: `${newClient.name} has been added to your client list.`,
      type: 'info',
    });
  };

  const addTask = async (newTask) => {
    if (isFirebase && user?.id) {
      try {
        const C = await getCollections();
        if (C) await C.addTask(user.id, newTask);
        return;
      } catch (e) {
        console.error('[State] Firestore addTask failed, using local:', e);
      }
    }
    setTasks(prev => [{ ...newTask, id: Date.now() }, ...prev]);
  };

  const addNotification = async (notif) => {
    if (isFirebase && user?.id) {
      try {
        const C = await getCollections();
        if (C) await C.addNotification(user.id, notif);
        return;
      } catch (e) {
        console.error('[State] Firestore addNotification failed, using local:', e);
      }
    }
    setNotifications(prev => [{ ...notif, id: Date.now(), time: 'Just now' }, ...prev]);
  };

  const updateCaseStatus = async (caseId, updates) => {
    if (isFirebase && user?.id) {
      try {
        const C = await getCollections();
        if (C) {
          // Find the case to get its citizenId
          const targetCase = cases.find(c => c.id === caseId);
          if (!targetCase) throw new Error('Case not found locally');
          
          // Construct timeline event if stage/status changes
          const eventMessage = updates.stage 
            ? `Case stage updated to ${updates.stage}` 
            : `Case updated`;
            
          const newTimeline = [...(targetCase.timeline || [])];
          newTimeline.unshift({
            date: new Date().toLocaleDateString('en-GB'),
            event: eventMessage,
            status: 'active'
          });

          await C.updateCase(targetCase.citizenId, caseId, { 
            ...updates,
            timeline: newTimeline
          });
        }
        return;
      } catch (e) {
        console.error('[State] Firestore updateCase failed, using local:', e);
      }
    }
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, ...updates } : c));
  };

  return (
    <GlobalStateContext.Provider value={{
      cases, addCase, updateCaseStatus,
      clients, addClient,
      tasks, addTask,
      timeLogs,
      notifications, addNotification,
      globalSettings, setGlobalSettings,
    }}>
      {children}
    </GlobalStateContext.Provider>
  );
}

export const useGlobalState = () => useContext(GlobalStateContext);

// ── Helper: Format timestamp to "Xm ago" ──
function formatTimeAgo(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
