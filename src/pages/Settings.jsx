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
  isCurrencyAvailable,
  formatCurrency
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

  // Export Word Report
const handleWordExport = async () => {

  const {
    Document,
    Packer,
    Paragraph,
    TextRun,
    Table,
    TableRow,
    TableCell,
    WidthType,
    HeadingLevel,
    AlignmentType
  } = await import('docx')

  const profile = JSON.parse(
    localStorage.getItem('paisaura_profile') || '{}'
  )

  // Overall Financial Summary
  const totalIncome = transactions
    .filter(item => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0)

  const totalExpenses = transactions
    .filter(item => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0)

  const totalBalance = totalIncome - totalExpenses

  // Group Transactions Year-wise
  const groupedTransactions = transactions.reduce((groups, item) => {

    const year = item.date.slice(0, 4)

    if (!groups[year]) {
      groups[year] = []
    }

    groups[year].push(item)

    return groups

  }, {})

  const yearSections = Object.entries(groupedTransactions)
    .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
    .flatMap(([year, yearTransactions]) => {

      const yearlyIncome = yearTransactions
        .filter(item => item.type === 'income')
        .reduce((total, item) => total + Number(item.amount), 0)

      const yearlyExpenses = yearTransactions
        .filter(item => item.type === 'expense')
        .reduce((total, item) => total + Number(item.amount), 0)

      const yearlyBalance = yearlyIncome - yearlyExpenses

      const transactionRows = [

        new TableRow({
          children: ['Title', 'Category', 'Date', 'Type', 'Amount'].map(
            heading => new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: heading,
                      bold: true
                    })
                  ]
                })
              ]
            })
          )
        }),

        ...yearTransactions.map(item =>
          new TableRow({
            children: [
              item.title,
              item.category,
              item.date,
              item.type,
              formatCurrency(Number(item.amount))
            ].map(value =>
              new TableCell({
                children: [
                  new Paragraph(String(value))
                ]
              })
            )
          })
        )

      ]

      return [

        new Paragraph({
          text: year,
          heading: HeadingLevel.HEADING_1
        }),

        new Paragraph(`Total Income: ${formatCurrency(yearlyIncome)}`),

        new Paragraph(`Total Expenses: ${formatCurrency(yearlyExpenses)}`),

        new Paragraph(`Total Balance: ${formatCurrency(yearlyBalance)}`),

        new Paragraph({ text: '' }),

        new Table({
          width: {
            size: 100,
            type: WidthType.PERCENTAGE
          },
          rows: transactionRows
        }),

        new Paragraph({ text: '' })

      ]

    })

  const doc = new Document({

    sections: [{
      children: [

        new Paragraph({
          text: 'PAISAURA',
          heading: HeadingLevel.TITLE,
          alignment: AlignmentType.CENTER
        }),

        new Paragraph({
          text: 'Financial Report',
          alignment: AlignmentType.CENTER
        }),

        new Paragraph({
          text: `Name: ${profile.name || 'Not provided'}`
        }),

        new Paragraph({ text: '' }),

        new Paragraph({
          text: 'Overall Financial Summary',
          heading: HeadingLevel.HEADING_1
        }),

        new Paragraph(`Total Income: ${formatCurrency(totalIncome)}`),

        new Paragraph(`Total Expenses: ${formatCurrency(totalExpenses)}`),

        new Paragraph(`Total Balance: ${formatCurrency(totalBalance)}`),

        new Paragraph({ text: '' }),

        new Paragraph({
          text: 'Year-wise Transaction History',
          heading: HeadingLevel.HEADING_1
        }),

        ...(yearSections.length > 0
          ? yearSections
          : [new Paragraph('No transactions recorded yet.')])

      ]
    }]

  })

  const blob = await Packer.toBlob(doc)

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = 'PAISAURA-Financial-Report.docx'
  link.click()

  setTimeout(() => URL.revokeObjectURL(url), 1000)

  setMessage('Your Word report has been downloaded successfully!')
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

        <div className="settings-download-section">

  <div className="settings-download-item">
    <h3>Financial Report</h3>
    <p>Download your financial summary and transaction history in Word format.</p>

    <button
      className="settings-action-btn"
      onClick={handleWordExport}
    >
      Download Report (Word) ↓
    </button>
  </div>

  <div className="settings-download-item">
    <h3>Data Backup</h3>
    <p>Download a complete backup of your PAISAURA data in JSON format.</p>

    <button
      className="settings-action-btn"
      onClick={handleExport}
    >
      Download Backup (JSON) ↓
    </button>
  </div>

</div>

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