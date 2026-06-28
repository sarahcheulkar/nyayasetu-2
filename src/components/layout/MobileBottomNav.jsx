import React, { useMemo, useId } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, ShieldCheck, BookOpen, Briefcase, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLang } from '../../context/LanguageContext';

const TAB_CONFIG = [
  { key: 'home',     icon: Home,        labelKey: 'home',     label: 'Home' },
  { key: 'aiTools',  icon: ShieldCheck,  labelKey: 'aiTools',  label: 'AI Tools' },
  { key: 'laws',     icon: BookOpen,     labelKey: 'laws',     label: 'Laws' },
  { key: 'services', icon: Briefcase,    labelKey: 'services', label: 'Services' },
  { key: 'profile',  icon: User,         labelKey: 'profile',  label: 'Profile' },
];

function getRouteForTab(tabKey, user) {
  switch (tabKey) {
    case 'home':     return user ? '/dashboard' : '/';
    case 'aiTools':  return '/situation';
    case 'laws':     return '/ipc-bns';
    case 'services': return '/lawyer-connect';
    case 'profile':  return user ? '/dashboard' : '/auth';
    default:         return '/';
  }
}

function isTabActive(tabKey, pathname, user) {
  const route = getRouteForTab(tabKey, user);
  if (route === '/') return pathname === '/';
  return pathname.startsWith(route);
}

export default function MobileBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { theme } = useTheme();
  const { t } = useLang();
  const styleId = useId();

  const isDark = theme === 'dark';

  const navStyle = useMemo(() => ({
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '64px',
    paddingBottom: 'env(safe-area-inset-bottom, 0px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    background: isDark
      ? 'rgba(10, 14, 26, 0.82)'
      : 'rgba(255, 255, 255, 0.82)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'}`,
    boxShadow: '0 -2px 16px rgba(0,0,0,0.08)',
  }), [isDark]);

  const hideClassName = `mobile-bottom-nav-${styleId.replace(/:/g, '')}`;

  return (
    <>
      {/* Media query to hide on desktop */}
      <style>{`
        .${hideClassName} {
          display: flex !important;
        }
        @media (min-width: 769px) {
          .${hideClassName} {
            display: none !important;
          }
        }
      `}</style>

      <nav
        className={hideClassName}
        style={navStyle}
        role="tablist"
        aria-label="Main navigation"
      >
        {TAB_CONFIG.map(({ key, icon: Icon, labelKey, label }) => {
          const active = isTabActive(key, location.pathname, user);
          const route = getRouteForTab(key, user);

          return (
            <button
              key={key}
              role="tab"
              aria-selected={active}
              aria-label={label}
              onClick={() => navigate(route)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                height: '100%',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                padding: '4px 0 2px',
                position: 'relative',
                WebkitTapHighlightColor: 'transparent',
                transition: 'color 0.2s ease',
                color: active
                  ? 'var(--saffron-500, #FF9933)'
                  : isDark
                    ? 'rgba(255,255,255,0.45)'
                    : 'rgba(0,0,0,0.4)',
              }}
            >
              {/* Active indicator dot/line */}
              <span
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '50%',
                  transform: `translateX(-50%) scaleX(${active ? 1 : 0})`,
                  width: '24px',
                  height: '3px',
                  borderRadius: '0 0 3px 3px',
                  background: 'var(--saffron-500, #FF9933)',
                  transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                aria-hidden="true"
              />

              {/* Icon */}
              <Icon
                size={22}
                strokeWidth={active ? 2.3 : 1.8}
                style={{
                  transition: 'transform 0.2s ease',
                  transform: active ? 'scale(1.08)' : 'scale(1)',
                }}
              />

              {/* Label */}
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: active ? 700 : 500,
                  marginTop: '3px',
                  letterSpacing: '0.01em',
                  lineHeight: 1,
                  transition: 'font-weight 0.2s ease',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '64px',
                }}
              >
                {(t && t(labelKey)) || label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
