import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

const DISMISS_KEY = 'ns_pwa_dismissed';
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const isIOS = () => {
  if (typeof navigator === 'undefined') return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
};

const isStandalone = () => {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
};

const isDismissedRecently = () => {
  try {
    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (!dismissed) return false;
    const dismissedAt = parseInt(dismissed, 10);
    return Date.now() - dismissedAt < DISMISS_DURATION_MS;
  } catch {
    return false;
  }
};

export default function PWAInstallPrompt() {
  const { theme } = useTheme();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOSDevice, setIsIOSDevice] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const timeoutRef = useRef(null);

  // Listen for beforeinstallprompt
  useEffect(() => {
    if (isStandalone() || isDismissedRecently()) return;

    if (isIOS()) {
      setIsIOSDevice(true);
      setShowBanner(true);
      requestAnimationFrame(() => setAnimateIn(true));
      return;
    }

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
      requestAnimationFrame(() => setAnimateIn(true));
    };

    window.addEventListener('beforeinstallprompt', handler);

    // Listen for successful install
    const installedHandler = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      timeoutRef.current = setTimeout(() => {
        setAnimateIn(false);
        setTimeout(() => setShowBanner(false), 350);
      }, 2000);
    };
    window.addEventListener('appinstalled', installedHandler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
      window.removeEventListener('appinstalled', installedHandler);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    try {
      deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === 'accepted') {
        setInstalled(true);
        timeoutRef.current = setTimeout(() => {
          setAnimateIn(false);
          setTimeout(() => setShowBanner(false), 350);
        }, 2000);
      }
    } catch (err) {
      console.error('Install prompt error:', err);
    }
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  const handleDismiss = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_KEY, Date.now().toString());
    } catch {}
    setAnimateIn(false);
    setTimeout(() => setShowBanner(false), 350);
  }, []);

  if (!showBanner) return null;

  const isDark = theme === 'dark';

  const styles = {
    overlay: {
      position: 'fixed',
      bottom: '90px',
      left: '50%',
      transform: `translateX(-50%) translateY(${animateIn ? '0' : '40px'})`,
      opacity: animateIn ? 1 : 0,
      transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
      zIndex: 9999,
      width: 'calc(100% - 32px)',
      maxWidth: '420px',
      pointerEvents: 'auto',
    },
    card: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '16px',
      borderRadius: '16px',
      background: isDark
        ? 'rgba(10, 14, 26, 0.75)'
        : 'rgba(255, 255, 255, 0.8)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
      boxShadow: isDark
        ? '0 8px 32px rgba(0,0,0,0.5)'
        : '0 8px 32px rgba(0,0,0,0.12)',
      color: isDark ? '#f0f0f0' : '#1a1a2e',
    },
    icon: {
      fontSize: '36px',
      flexShrink: 0,
      lineHeight: 1,
    },
    textGroup: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontSize: '15px',
      fontWeight: 700,
      margin: 0,
      color: 'var(--text-primary, inherit)',
      lineHeight: 1.3,
    },
    subtitle: {
      fontSize: '12.5px',
      margin: '3px 0 0',
      opacity: 0.75,
      lineHeight: 1.4,
      color: 'var(--text-primary, inherit)',
    },
    actions: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      flexShrink: 0,
    },
    installBtn: {
      padding: '8px 18px',
      border: 'none',
      borderRadius: '10px',
      background: 'var(--saffron-500, #FF9933)',
      color: '#fff',
      fontWeight: 700,
      fontSize: '13px',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      boxShadow: '0 2px 8px rgba(255,153,51,0.3)',
    },
    dismissBtn: {
      width: '32px',
      height: '32px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: 'none',
      borderRadius: '50%',
      background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
      color: isDark ? 'rgba(255,255,255,0.6)' : 'rgba(0,0,0,0.4)',
      fontSize: '16px',
      cursor: 'pointer',
      flexShrink: 0,
      transition: 'background 0.15s ease',
    },
    installedText: {
      fontSize: '14px',
      fontWeight: 600,
      color: 'var(--green-500, #138808)',
      whiteSpace: 'nowrap',
    },
  };

  return (
    <div style={styles.overlay} role="alert" aria-live="polite">
      <div style={styles.card}>
        {/* App Icon */}
        <span style={styles.icon} aria-hidden="true">⚖️</span>

        {/* Text Content */}
        <div style={styles.textGroup}>
          {installed ? (
            <p style={{ ...styles.title, color: 'var(--green-500, #138808)' }}>
              ✅ Installed!
            </p>
          ) : (
            <>
              <p style={styles.title}>NyayaSetu</p>
              <p style={styles.subtitle}>
                {isIOSDevice
                  ? 'Tap Share → Add to Home Screen to install'
                  : 'Install for offline access & quick launch'}
              </p>
            </>
          )}
        </div>

        {/* Actions */}
        {!installed && (
          <div style={styles.actions}>
            {!isIOSDevice && (
              <button
                style={styles.installBtn}
                onClick={handleInstall}
                onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.95)')}
                onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                aria-label="Install NyayaSetu app"
              >
                Install
              </button>
            )}
            <button
              style={styles.dismissBtn}
              onClick={handleDismiss}
              aria-label="Dismiss install prompt"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
