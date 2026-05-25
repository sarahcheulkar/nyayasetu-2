import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/index.css'

// ── PWA Service Worker Registration ──
// vite-plugin-pwa handles the heavy lifting; we import its virtual module
// to wire up the update prompt flow.
import { registerSW } from 'virtual:pwa-register'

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
    <App />
  </React.StrictMode>,
)
