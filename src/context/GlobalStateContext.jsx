import { createContext, useContext, useState, useEffect } from 'react';
import { myLawyerData } from '../data/dashboard_data';

const GlobalStateContext = createContext();

export function GlobalStateProvider({ children }) {
  // Initialize with dummy data from the data files
  const [cases, setCases] = useState(myLawyerData.cases || []);
  const [clients, setClients] = useState(myLawyerData.clients || []);
  const [tasks, setTasks] = useState(myLawyerData.upcomingTasks || []);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Hearing Scheduled', desc: 'Case #CN-9201 has been scheduled for tomorrow.', type: 'info', time: '10m ago' },
    { id: 2, title: 'Fee Received', desc: '₹45,000 received for Property Dispute.', type: 'success', time: '2h ago' }
  ]);

  const addCase = (newCase) => {
    setCases(prev => [{ ...newCase, id: `CN-${Math.floor(Math.random() * 9000) + 1000}` }, ...prev]);
    addNotification({ title: 'New Case Added', desc: `Case "${newCase.title}" has been registered.`, type: 'success' });
  };

  const addClient = (newClient) => {
    setClients(prev => [{ ...newClient, id: `CL-${Math.floor(Math.random() * 9000) + 1000}`, cases: 0, outstanding: 0 }, ...prev]);
    addNotification({ title: 'New Client Added', desc: `${newClient.name} has been added to your client list.`, type: 'info' });
  };

  const addTask = (newTask) => {
    setTasks(prev => [{ ...newTask, id: Date.now() }, ...prev]);
  };

  const addNotification = (notif) => {
    setNotifications(prev => [{ ...notif, id: Date.now(), time: 'Just now' }, ...prev]);
  };

  const updateCaseStatus = (caseId, newStatus) => {
    setCases(prev => prev.map(c => c.id === caseId ? { ...c, stage: newStatus } : c));
  };

  return (
    <GlobalStateContext.Provider value={{
      cases, addCase, updateCaseStatus,
      clients, addClient,
      tasks, addTask,
      notifications, addNotification
    }}>
      {children}
    </GlobalStateContext.Provider>
  );
}

export const useGlobalState = () => useContext(GlobalStateContext);
