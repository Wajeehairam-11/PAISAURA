import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.jsx'

const updateSW = registerSW({
  immediate: true,

  onNeedRefresh() {
    const answer = window.confirm(
      'A new PAISAURA update is available. Would you like to update now?'
    )

    if (answer) {
      updateSW(true)
    }
  },

  onOfflineReady() {
    console.log('PAISAURA is ready to work offline!')
  },

  onRegisterError(error) {
    console.error('PAISAURA service worker registration failed:', error)
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)