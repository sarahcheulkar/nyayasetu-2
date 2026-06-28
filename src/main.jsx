import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/index.css'
import ErrorBoundary from './components/layout/ErrorBoundary.jsx'

// ── PWA Service Worker Registration ──
// vite-plugin-pwa handles the heavy lifting; we import its virtual module
// to wire up the update prompt flow.
import { registerSW } from 'virtual:pwa-register'

import './i18n';

function Fallback({ error, resetErrorBoundary }) {
  return (
    <div role="alert" style={{ padding: '20px', color: 'red' }}>
      <h2>Something went wrong:</h2>
      <pre>{error.message}</pre>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  );
}

const updateSW = registerSW({
  onNeedRefresh() {
    // Dispatch a custom event so our UpdatePrompt component can react
    window.dispatchEvent(new CustomEvent('sw-update-available'))
  },
  onOfflineReady() {
    console.log('[PWA] App ready for offline use ✅')
  },
  onRegisteredSW(swUrl, registration) {
    // Check for updates every 60 minutes
    if (registration) {
      setInterval(() => {
        registration.update()
      }, 60 * 60 * 1000)
    }
  }
})

// Expose updateSW globally so UpdatePrompt can trigger the update
window.__updateSW = updateSW

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary FallbackComponent={Fallback}>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
