import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'

import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import { TransactionProvider } from './context/TransactionContext'
import Share from './pages/Share'
import Footer from './components/Footer'
import { sendInstallationNotification } from './lib/notifications'
import './App.css'

function App() {

  useEffect(() => {

    const getPlatform = () => {
      const ua = navigator.userAgent

      if (/Android/i.test(ua)) return 'Android'
      if (/iPhone|iPad|iPod/i.test(ua)) return 'iOS'
      if (/Windows/i.test(ua)) return 'Windows'
      if (/Mac/i.test(ua)) return 'Mac'
      return 'Other'
    }

    const getBrowser = () => {
      const ua = navigator.userAgent

      if (/Edg/i.test(ua)) return 'Edge'
      if (/Chrome/i.test(ua)) return 'Chrome'
      if (/Firefox/i.test(ua)) return 'Firefox'
      if (/Safari/i.test(ua)) return 'Safari'
      return 'Other'
    }

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      navigator.standalone === true

    // First time app opens in installed mode
    if (
      isStandalone &&
      !localStorage.getItem('paisaura_first_open_sent')
    ) {
      sendInstallationNotification({
        event_type: 'first_open',
        platform: getPlatform(),
        browser: getBrowser(),
      })
        .then(() => {
          localStorage.setItem('paisaura_first_open_sent', 'true')
        })
        .catch((error) => {
          console.error('First open notification error:', error)
        })
    }

    // When user successfully installs the app
    const handleAppInstalled = () => {

      if (localStorage.getItem('paisaura_install_sent')) return

      sendInstallationNotification({
        event_type: 'install',
        platform: getPlatform(),
        browser: getBrowser(),
      })
        .then(() => {
          localStorage.setItem('paisaura_install_sent', 'true')
        })
        .catch((error) => {
          console.error('Installation notification error:', error)
        })

    }

    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('appinstalled', handleAppInstalled)
    }

  }, [])

  return (
    <BrowserRouter>
      <TransactionProvider>

        <div className="app-container">

          <Sidebar />

          <main className="main-content">

            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/share" element={<Share />} />
            </Routes>

            <Footer />

          </main>
        </div>

      </TransactionProvider>
    </BrowserRouter>
  )
}

export default App