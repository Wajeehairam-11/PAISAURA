import { useState } from 'react'
import { useTransactions } from '../context/useTransactions'

function Settings() {

  const {
  transactions,
  currency,
  setCurrency,
  rates,
  ratesLoading,
  ratesError,
  isCurrencyAvailable
} = useTransactions()

  const [showConfirmation, setShowConfirmation] = useState(false)
  const [message, setMessage] = useState('')

const currencies = Object.keys(rates).sort()

  // Currency Names
  const getCurrencyName = (code) => {

    try {
      return new Intl.DisplayNames(['en'], {
        type: 'currency'
      }).of(code)
    } catch {
      return code
    }

  }

  // Export Transactions
  const handleExport = () => {

    const profile = JSON.parse(
      localStorage.getItem('paisaura_profile') || '{}'
    )

    const data = {
      app: 'PAISAURA',
      profile,
      transactions,
      currency
    }

    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: 'application/json' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'paisaura-data.json'
    link.click()

    URL.revokeObjectURL(url)

    setMessage('Your data has been exported successfully!')
  }

  // Clear All Data
  const handleClearData = () => {

    localStorage.removeItem('paisaura_transactions')
    localStorage.removeItem('paisaura_profile')

    setShowConfirmation(false)
    window.location.reload()

  }

  return (

    <div className="settings-page">

      <header className="page-header">
        <div>
          <h1>Settings ⚙️</h1>
          <p>Manage your PAISAURA preferences and data.</p>
        </div>
      </header>

      {/* Currency Settings */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <span>🌍</span>

          <div>
            <h2>Currency Preference</h2>
            <p>Select your preferred currency for the entire application.</p>
          </div>
        </div>

        <div className="currency-select-box">

          <label htmlFor="currency">Choose Currency</label>

          <select
  id="currency"
  value={currency}
  onChange={(e) => setCurrency(e.target.value)}
  disabled={ratesLoading || currencies.length === 0}
>
  {currencies.map((code) => (
    <option key={code} value={code}>
      {code} - {getCurrencyName(code)}
    </option>
  ))}
</select>

{ratesError && (
  <p className="currency-error">
    Exchange rates could not be loaded.
    Please check your internet connection and refresh the page.
  </p>
)}

{!ratesLoading && !isCurrencyAvailable && (
  <p className="currency-error">
    Selected currency is currently unavailable.
    Please refresh the page to try again.
  </p>
)}

          {ratesLoading && (
            <p>Loading available currencies...</p>
          )}

          {!ratesLoading && currencies.length === 0 && (
            <p>Currency list unavailable. Please check your internet connection.</p>
          )}

          <p className="currency-note">
            All transaction amounts will be converted automatically
            using the available exchange rates.
          </p>

        </div>

      </section>

      {/* Data Export */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <span>⇩</span>

          <div>
            <h2>Export Your Data</h2>
            <p>Download a backup of your personal data and transactions.</p>
          </div>
        </div>

        <button
          className="settings-action-btn"
          onClick={handleExport}
        >
          Download Data ↓
        </button>

      </section>

      {/* Data Management */}

      <section className="settings-card">

        <div className="settings-card-heading">
          <span>⌫</span>

          <div>
            <h2>Data Management</h2>
            <p>Manage your saved application data.</p>
          </div>
        </div>

        <div className="settings-option">
          <span>Total Transactions</span>
          <strong>{transactions.length}</strong>
        </div>

        {!showConfirmation ? (

          <button
            className="clear-data-btn"
            onClick={() => setShowConfirmation(true)}
          >
            Clear All Data
          </button>

        ) : (

          <div className="delete-confirmation">

            <p>
              Are you sure? This will permanently delete your
              saved profile and all transactions from this browser.
            </p>

            <button onClick={handleClearData}>
              Yes, Clear Data
            </button>

            <button onClick={() => setShowConfirmation(false)}>
              Cancel
            </button>

          </div>

        )}

      </section>

      {message && (
        <p className="settings-message">{message}</p>
      )}

      <div className="settings-footer">
        <p>PAISAURA</p>
        <span>Let Your Money Grow ✨</span>
      </div>

    </div>

  )

}

export default Settings