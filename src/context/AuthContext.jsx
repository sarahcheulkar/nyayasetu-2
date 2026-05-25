// ── AuthContext with Firebase Authentication ──
// NyayaSetu — Hybrid auth: Firebase Auth + demo mode fallback
import { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../firebase/config';
import { findUser, users, demoCredentials } from '../data/users';

// Lazy-load Firebase auth functions to avoid import crashes
let signInWithEmailAndPassword, createUserWithEmailAndPassword,
    signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged,
    fbUpdateProfile, googleProvider;

const loadFirebaseAuth = async () => {
  try {
    const mod = await import('firebase/auth');
    signInWithEmailAndPassword = mod.signInWithEmailAndPassword;
    createUserWithEmailAndPassword = mod.createUserWithEmailAndPassword;
    signInWithPopup = mod.signInWithPopup;
    GoogleAuthProvider = mod.GoogleAuthProvider;
    signOut = mod.signOut;
    onAuthStateChanged = mod.onAuthStateChanged;
    fbUpdateProfile = mod.updateProfile;
    googleProvider = new GoogleAuthProvider();
    return true;
  } catch (e) {
    console.error('[Auth] Failed to load Firebase Auth module:', e);
    return false;
  }
};

// Lazy-load Firestore helpers
let Collections = null;
const loadCollections = async () => {
  try {
    Collections = await import('../firebase/collections');
    return true;
  } catch (e) {
    console.error('[Auth] Failed to load Firestore collections:', e);
    return false;
  }
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Start with localStorage user so the page isn't blank
    try {
      const stored = localStorage.getItem('ns_user');
      return stored ? JSON.parse(stored) : null;
    } catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState('demo');

  // ── Initialize Firebase Auth listener ──
  useEffect(() => {
    let unsubscribe = null;

    const initAuth = async () => {
      // Only setup Firebase if auth instance exists
      if (!auth) {
        console.log('[Auth] No Firebase auth instance, using demo mode');
        setLoading(false);
        return;
      }

      const authLoaded = await loadFirebaseAuth();
      await loadCollections();

      if (!authLoaded || !onAuthStateChanged) {
        console.log('[Auth] Firebase Auth not available, using demo mode');
        setLoading(false);
        return;
      }

      try {
        unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            let profile = null;

            // Try to get Firestore profile
            if (Collections) {
              try {
                profile = await Collections.getUserProfile(firebaseUser.uid);
              } catch (e) {
                console.warn('[Auth] Could not fetch Firestore profile:', e);
              }
            }

            if (!profile) {
              profile = {
                name: firebaseUser.displayName || 'User',
                email: firebaseUser.email || '',
                phone: firebaseUser.phoneNumber || '',
                role: 'citizen',
                avatar: (firebaseUser.displayName || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
                photoURL: firebaseUser.photoURL || null,
                location: 'India',
                kycVerified: false,
                joinedDate: new Date().toISOString().split('T')[0],
              };

              // Try to save to Firestore
              if (Collections) {
                try {
                  await Collections.createUserProfile(firebaseUser.uid, profile);
                } catch (e) {
                  console.warn('[Auth] Could not save profile to Firestore:', e);
                }
              }
            }

            const session = { id: firebaseUser.uid, firebaseUid: firebaseUser.uid, ...profile };
            setUser(session);
            setAuthMode('firebase');
            localStorage.setItem('ns_user', JSON.stringify(session));
          } else {
            // No Firebase user — keep any demo session from localStorage
            const stored = localStorage.getItem('ns_user');
            if (stored) {
              try {
                const parsed = JSON.parse(stored);
                if (parsed && parsed.id) {
                  setUser(parsed);
                  setAuthMode('demo');
                }
              } catch {}
            }
          }
          setLoading(false);
        });
      } catch (e) {
        console.error('[Auth] onAuthStateChanged error:', e);
        setLoading(false);
      }
    };

    initAuth();
    return () => { if (unsubscribe) unsubscribe(); };
  }, []);

  // ── Login ──
  const login = async (identifier, password, fallbackRole = 'citizen') => {
    // Try Firebase first
    if (auth && signInWithEmailAndPassword) {
      try {
        await signInWithEmailAndPassword(auth, identifier, password);
        return { success: true };
      } catch (e) {
        console.log('[Auth] Firebase login failed:', e.code);
      }
    }

    // Demo fallback
    let found = findUser(identifier, password);
    if (!found) {
      found = users.find(u => u.email === identifier || u.phone === identifier);
      if (found) found = { ...found };
    }
    if (!found) {
      found = {
        id: `DEMO-${Date.now()}`,
        role: fallbackRole,
        name: identifier.includes('@')
          ? identifier.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
          : 'Guest User',
        email: identifier, phone: '', avatar: identifier.slice(0, 2).toUpperCase(),
        location: 'India', kycVerified: false,
        joinedDate: new Date().toISOString().split('T')[0],
      };
    }
    const session = { ...found, id: found.id || `DEMO-${Date.now()}` };
    delete session.password;
    setUser(session);
    setAuthMode('demo');
    localStorage.setItem('ns_user', JSON.stringify(session));
    return { success: true, demo: true };
  };

  // ── Register ──
  const register = async (data) => {
    if (auth && createUserWithEmailAndPassword) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, data.email, data.password);
        if (fbUpdateProfile) {
          await fbUpdateProfile(cred.user, { displayName: data.name });
        }
        if (Collections) {
          await Collections.createUserProfile(cred.user.uid, {
            name: data.name, email: data.email, phone: data.phone || '',
            role: data.role || 'citizen',
            avatar: data.name ? data.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'NU',
            location: data.location || 'India', kycVerified: false,
            joinedDate: new Date().toISOString().split('T')[0],
            ...(data.role === 'lawyer' && { barCouncilId: data.barCouncilId || '' }),
            ...(data.role === 'law_firm' && { firmRegNumber: data.firmRegNumber || '' }),
            ...(data.role === 'court_officer' && { govEmployeeId: data.govEmployeeId || '' }),
          });
        }
        return { success: true };
      } catch (e) {
        console.log('[Auth] Firebase register failed:', e.code);
      }
    }

    // Demo fallback
    const newUser = {
      id: `DEMO-${Date.now()}`, ...data,
      avatar: data.name ? data.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'NU',
      kycVerified: false, joinedDate: new Date().toISOString().split('T')[0],
    };
    delete newUser.password;
    setUser(newUser);
    setAuthMode('demo');
    localStorage.setItem('ns_user', JSON.stringify(newUser));
    return { success: true, demo: true };
  };

  // ── Google Login ──
  const loginWithGoogle = async (role = 'citizen') => {
    if (auth && signInWithPopup && googleProvider) {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        if (Collections) {
          let profile = await Collections.getUserProfile(result.user.uid);
          if (!profile) {
            await Collections.createUserProfile(result.user.uid, {
              name: result.user.displayName || 'Google User',
              email: result.user.email, role,
              avatar: (result.user.displayName || 'GU').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
              photoURL: result.user.photoURL, location: 'India',
              kycVerified: false, joinedDate: new Date().toISOString().split('T')[0],
            });
          }
        }
        return { success: true };
      } catch (e) {
        console.error('[Auth] Google sign-in failed:', e);
      }
    }
    // Demo fallback
    const googleUser = {
      id: `DEMO-GOOGLE-${Date.now()}`, role,
      name: 'Google User', email: 'user@gmail.com', avatar: 'GU',
      location: 'India', kycVerified: false,
      joinedDate: new Date().toISOString().split('T')[0],
    };
    setUser(googleUser);
    setAuthMode('demo');
    localStorage.setItem('ns_user', JSON.stringify(googleUser));
    return { success: true, demo: true };
  };

  // ── Demo Switch ──
  const switchDemoUser = (role) => {
    const creds = demoCredentials[role];
    if (creds) login(creds.email, creds.password, role);
  };

  // ── Logout ──
  const logout = async () => {
    if (auth && signOut) {
      try { await signOut(auth); } catch (e) { console.log('[Auth] signOut error:', e); }
    }
    setUser(null);
    setAuthMode('demo');
    localStorage.removeItem('ns_user');
  };

  // ── Update Profile ──
  const updateProfile = async (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('ns_user', JSON.stringify(updated));
    if (authMode === 'firebase' && user?.firebaseUid && Collections) {
      try { await Collections.updateUserProfile(user.firebaseUid, updates); } catch (e) {
        console.error('[Auth] Firestore profile sync failed:', e);
      }
    }
  };

  // ── Always render Provider (never block children) ──
  return (
    <AuthContext.Provider value={{
      user, login, register, logout, loginWithGoogle,
      switchDemoUser, updateProfile, authMode,
      isFirebase: authMode === 'firebase',
      loading,
    }}>
      {loading ? (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          height: '100vh', background: '#0a0e1a',
          color: '#FF9933', fontSize: '1.2rem',
          fontFamily: 'Inter, sans-serif',
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚖️</div>
            <div>Loading NyayaSetu...</div>
          </div>
        </div>
      ) : children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
