import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'

import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Profile from './pages/Profile'
import Settings from './pages/Settings'
import { TransactionProvider } from './context/TransactionContext'
import Share from './pages/Share'

import './App.css'

function App() {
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

        </main>

      </div>
     </TransactionProvider>
    </BrowserRouter>
  )
}

export default App