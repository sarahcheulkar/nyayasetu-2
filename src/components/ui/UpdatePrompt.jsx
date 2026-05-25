import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';

export default function UpdatePrompt({ registration }) {
  const { theme } = useTheme();
  const [showBanner, setShowBanner] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    if (!registration) return;

    // If there's already a waiting worker, show immediately
    if (registration.waiting) {
      setShowBanner(true);
      requestAnimationFrame(() => setAnimateIn(true));
    }

    // Listen for a new worker entering the waiting state
    const onStateChange = () => {
      if (registration.waiting) {
        setShowBanner(true);
        requestAnimationFrame(() => setAnimateIn(true));
      }
    };

    // When a new service worker is installing, track its state
    const onUpdateFound = () => {
      const newWorker = registration.installing;
      if (newWorker) {
        newWorker.addEventListener('statechange', onStateChange);
      }
    };

    registration.addEventListener('updatefound', onUpdateFound);

    // Listen for controller change → means the new SW took over, reload
    let reloading = false;
    const onControllerChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };

    if (navigator.serviceWorker) {
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    }

    return () => {
      registration.removeEventListener('updatefound', onUpdateFound);
      if (navigator.serviceWorker) {
        navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      }
    };
  }, [registration]);

  const handleUpdate = useCallback(() => {
    if (!registration?.waiting) return;
    registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    // The controllerchange listener above will trigger the reload
  }, [registration]);

  const handleDismiss = useCallback(() => {
    setAnimateIn(false);
    setTimeout(() => setShowBanner(false), 350);
  }, []);

  if (!showBanner) return null;

  const isDark = theme === 'dark';

  const styles = {
    overlay: {
      position: 'fixed',
      top: '16px',
      left: '50%',
      transform: `translateX(-50%) translateY(${animateIn ? '0' : '-30px'})`,
      opacity: animateIn ? 1 : 0,
      transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
      zIndex: 10000,
      width: 'calc(100% - 32px)',
      maxWidth: '480px',
      pointerEvents: 'auto',
    },
    card: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '14px 18px',
      borderRadius: '14px',
      background: isDark
        ? 'rgba(10, 14, 26, 0.8)'
        : 'rgba(255, 255, 255, 0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: `1px solid ${isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)'}`,
      boxShadow: isDark
        ? '0 8px 32px rgba(0,0,0,0.5)'
        : '0 8px 32px rgba(0,0,0,0.12)',
      color: isDark ? '#f0f0f0' : '#1a1a2e',
      flexWrap: 'wrap',
    },
    icon: {
      fontSize: '24px',
      flexShrink: 0,
      lineHeight: 1,
    },
    message: {
      flex: 1,
      fontSize: '14px',
      fontWeight: 600,
      margin: 0,
      minWidth: '160px',
      lineHeight: 1.4,
      color: 'var(--text-primary, inherit)',
    },
    actions: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      flexShrink: 0,
    },
    updateBtn: {
      padding: '8px 20px',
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
    laterBtn: {
      padding: '8px 16px',
      border: `1.5px solid ${isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)'}`,
      borderRadius: '10px',
      background: 'transparent',
      color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)',
      fontWeight: 600,
      fontSize: '13px',
      cursor: 'pointer',
      whiteSpace: 'nowrap',
      transition: 'background 0.15s ease, border-color 0.15s ease',
    },
  };

  return (
    <div style={styles.overlay} role="alert" aria-live="assertive">
      <div style={styles.card}>
        {/* Icon */}
        <span style={styles.icon} aria-hidden="true">🔄</span>

        {/* Message */}
        <p style={styles.message}>
          A new version of NyayaSetu is available!
        </p>

        {/* Actions */}
        <div style={styles.actions}>
          <button
            style={styles.updateBtn}
            onClick={handleUpdate}
            onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.95)')}
            onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            aria-label="Update NyayaSetu now"
          >
            Update Now
          </button>
          <button
            style={styles.laterBtn}
            onClick={handleDismiss}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = isDark
                ? 'rgba(255,255,255,0.05)'
                : 'rgba(0,0,0,0.03)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
            aria-label="Update later"
          >
            Later
          </button>
        </div>
      </div>
    </div>
  );
}
