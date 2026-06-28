import React, { createContext, useContext, useState } from 'react';

const ActionContext = createContext();

export function useAction() {
  return useContext(ActionContext);
}

export function ActionProvider({ children }) {
  const [modalState, setModalState] = useState({
    isOpen: false,
    title: '',
    type: null,
    data: null,
  });

  const [toastState, setToastState] = useState({
    isVisible: false,
    message: '',
    type: 'success', // success, error, info
  });

  const openModal = (title, type, data = null) => {
    setModalState({ isOpen: true, title, type, data });
  };

  const closeModal = () => {
    setModalState({ isOpen: false, title: '', type: null, data: null });
  };

  const showToast = (message, type = 'success') => {
    setToastState({ isVisible: true, message, type });
    setTimeout(() => {
      setToastState({ isVisible: false, message: '', type: 'success' });
    }, 3000);
  };

  return (
    <ActionContext.Provider value={{ modalState, openModal, closeModal, toastState, showToast }}>
      {children}
    </ActionContext.Provider>
  );
}
