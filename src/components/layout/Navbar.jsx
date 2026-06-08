import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLang } from '../../context/LanguageContext';
import EmergencyMode from '../ui/EmergencyMode';
import { Bell, Menu, User, Globe, AlertTriangle, Shield, LogOut, Moon, Sun, ChevronDown, Check, Scale, Search, X } from 'lucide-react';

export default function Navbar({ onMenuToggle, sidebarOpen }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLang();
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const navigate = useNavigate();

  const roleColors = { citizen: '#0d9488', lawyer: '#7c3aed', court_officer: '#1d4ed8' };
  const roleLabels = { citizen: t('citizen'), lawyer: t('lawyer'), court_officer: t('courtOfficer') };

  return (
    <>
      <nav className="navbar">
        <button 
          className="btn btn-ghost btn-icon" 
          onClick={onMenuToggle} 
          id="navbar-menu-toggle" 
          aria-label="Toggle Navigation Menu"
          aria-expanded={sidebarOpen}
          style={{ display: window.innerWidth <= 768 ? 'flex' : 'none' }}>
          {sidebarOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>

        <Link to="/" className="navbar-brand" id="navbar-brand">
          <div className="navbar-logo" style={{ background: 'transparent' }}>
            <img src="/nyayasetu-logo.png" alt="NyayaSetu Logo" style={{ width: '28px', height: '28px', borderRadius: '6px' }} />
          </div>
          <div>
            <div className="navbar-title">{t('appName')}</div>
            <div className="navbar-subtitle">{t('appName')} • {t('tagline')}</div>
          </div>
        </Link>

        <div className="navbar-spacer" />

        <div className="navbar-actions">
          {/* Emergency Button */}
          <button
            id="navbar-emergency-btn"
            className="emergency-btn"
            onClick={() => setEmergencyOpen(true)}
            title="Emergency Rights Quick Access"
          >
            <AlertTriangle size={14} />
            {t('emergency')}
          </button>

          {/* Language & Theme - Hidden on Mobile */}
          <div className="desktop-only" style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <div style={{ position: 'relative' }}>
              <button
                id="navbar-lang-btn"
                className="btn btn-ghost btn-icon"
                onClick={() => setLangOpen(!langOpen)}
                title="Change Language"
                aria-label="Change Language"
                aria-expanded={langOpen}
                aria-haspopup="menu"
              >
                <Globe size={18} aria-hidden="true" />
              </button>
              {langOpen && (
                <div className="glass-card" style={{ position: 'absolute', right: 0, top: '110%', minWidth: 140, padding: '0.5rem', zIndex: 200, border: '1px solid var(--border-light)' }}>
                  {[['en', 'English'], ['hi', 'हिंदी'], ['mr', 'मराठी']].map(([code, label]) => (
                    <button
                      key={code}
                      id={`lang-${code}`}
                      className={`nav-item ${lang === code ? 'active' : ''}`}
                      onClick={() => { setLang(code); setLangOpen(false); }}
                      style={{ width: '100%' }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              id="navbar-theme-toggle"
              className="btn btn-ghost btn-icon"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </button>
          </div>

          {/* Notifications */}
          {user && (
            <button 
              id="navbar-notifications" 
              className="btn btn-ghost btn-icon" 
              title="Notifications" 
              aria-label="Notifications"
              style={{ position: 'relative' }} 
              onClick={() => alert("Feature coming soon")}
            >
              <Bell size={18} aria-hidden="true" />
              <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, background: '#ef4444', borderRadius: '50%' }} aria-hidden="true" />
            </button>
          )}

          {/* User Menu */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                id="navbar-user-menu"
                className="btn btn-ghost"
                onClick={() => setUserOpen(!userOpen)}
                aria-label="User Menu"
                aria-expanded={userOpen}
                aria-haspopup="menu"
                style={{ gap: '0.5rem' }}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${roleColors[user.role] || '#0d9488'}, #14b8a6)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontWeight: 700, fontSize: '0.8rem'
                }}>
                  {user.avatar}
                </div>
                <span style={{ fontSize: '0.875rem', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name?.split(' ')[0]}
                </span>
                <ChevronDown size={14} />
              </button>
              {userOpen && (
                <div className="glass-card" style={{ position: 'absolute', right: 0, top: '110%', minWidth: 200, padding: '0.5rem', zIndex: 200 }}>
                  <div style={{ padding: '0.75rem', borderBottom: '1px solid var(--border-light)', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                    <span className="badge badge-primary" style={{ marginTop: '0.375rem' }}>
                      {roleLabels[user.role] || 'Citizen'}
                    </span>
                  </div>
                  <button className="nav-item" id="navbar-profile-link" onClick={() => { navigate('/dashboard'); setUserOpen(false); }}>
                    <User size={16} /> {t('myDashboard')}
                  </button>
                  {user.isAdmin && (
                    <button className="nav-item" onClick={() => { navigate('/admin'); setUserOpen(false); }} style={{ color: 'var(--teal-600)' }}>
                      <Shield size={16} /> Admin Console
                    </button>
                  )}
                  <button className="nav-item" id="navbar-logout-btn" onClick={() => { logout(); navigate('/'); setUserOpen(false); }}
                    style={{ color: 'var(--color-danger)' }}>
                    <LogOut size={16} /> {t('logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth" id="navbar-login-btn" className="btn btn-primary btn-sm">
              {t('login')}
            </Link>
          )}
        </div>
      </nav>

      {emergencyOpen && <EmergencyMode onClose={() => setEmergencyOpen(false)} />}
    </>
  );
}
