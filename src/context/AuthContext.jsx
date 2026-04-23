import { createContext, useContext, useState } from 'react';
import { findUser, users, demoCredentials } from '../data/users';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('ns_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });

  const login = (identifier, password, fallbackRole) => {
    // Try to find exact match in user database
    let found = findUser(identifier, password);

    // Demo fallback — any password works for demo accounts
    if (!found) {
      found = users.find(u => u.email === identifier || u.phone === identifier);
      if (found) found = { ...found }; // allow any password in demo
    }

    // If still not found, create a guest session
    if (!found) {
      const roleMap = { citizen: 'citizen', lawyer: 'lawyer', law_firm: 'law_firm', court_officer: 'court_officer' };
      found = {
        id: `GUEST-${Date.now()}`,
        role: roleMap[fallbackRole] || 'citizen',
        name: identifier.includes('@') ? identifier.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'Guest User',
        email: identifier,
        phone: '',
        avatar: identifier.slice(0, 2).toUpperCase(),
        location: 'India',
        kycVerified: false,
        joinedDate: new Date().toISOString().split('T')[0],
      };
    }

    const session = { ...found };
    delete session.password; // never store password in session
    setUser(session);
    localStorage.setItem('ns_user', JSON.stringify(session));
    return true;
  };

  const register = (data) => {
    const newUser = {
      id: `USR-${Date.now()}`,
      ...data,
      avatar: data.name ? data.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'NU',
      kycVerified: false,
      joinedDate: new Date().toISOString().split('T')[0],
      cases: 0,
    };
    delete newUser.password;
    setUser(newUser);
    localStorage.setItem('ns_user', JSON.stringify(newUser));
    return true;
  };

  const loginWithGoogle = (role = 'citizen') => {
    const googleUser = {
      id: `GOOGLE-${Date.now()}`,
      role,
      name: 'Google User',
      email: 'user@gmail.com',
      avatar: 'GU',
      location: 'India',
      kycVerified: false,
      joinedDate: new Date().toISOString().split('T')[0],
    };
    setUser(googleUser);
    localStorage.setItem('ns_user', JSON.stringify(googleUser));
  };

  const switchDemoUser = (role) => {
    const creds = demoCredentials[role];
    if (creds) login(creds.email, creds.password);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ns_user');
  };

  const updateProfile = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('ns_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loginWithGoogle, switchDemoUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
