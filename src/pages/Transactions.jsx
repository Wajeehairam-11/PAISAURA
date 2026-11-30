import { useState, useRef, useEffect, useCallback } from 'react'
import { useTransactions } from '../context/useTransactions'

function Transactions() {

const titleInputRef = useRef(null)

useEffect(() => {
  titleInputRef.current?.focus()
}, [])

  const {
    addTransaction,
    currency,
    convertToINR,
    isCurrencyAvailable,
    ratesLoading
  } = useTransactions()

  const [isSaving, setIsSaving] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    type: 'expense'
  })

  const categories = [
    'Food',
    'Shopping',
    'Travel',
    'Bills',
    'Healthcare',
    'Education',
    'Entertainment',
    'Salary',
    'Business',
    'Other'
  ]

  const handleChange = useCallback((e) => {
  const { name, value } = e.target

  setFormData(prev => ({
    ...prev,
    [name]: value
  }))
}, [])

  const handleSubmit = useCallback((e) => {
    e.preventDefault()

    if (Number(formData.amount) <= 0) {
      alert('Please enter a valid amount')
      return
    }

    if (currency !== 'INR' && (ratesLoading || !isCurrencyAvailable)) {
      alert('Exchange rate unavailable. Please try again later.')
      return
    }

    const amountInINR = convertToINR(formData.amount)

    if (amountInINR === null || !Number.isFinite(amountInINR)) {
      alert('Unable to convert amount. Please try again.')
      return
    }

    setIsSaving(true)

    addTransaction({
      ...formData,
      amount: amountInINR
    })

    setFormData({
      title: '',
      category: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      type: 'expense'
    })

    setTimeout(() => {
      setIsSaving(false)
    }, 800)
 }, [
  formData,
  currency,
  ratesLoading,
  isCurrencyAvailable,
  convertToINR,
  addTransaction
])

  return (
    <div className="transactions-page">

      <header className="page-header">
        <div>
          <h1>Manage Your Money ✨</h1>
          <p>Every little step brings you closer to financial peace.</p>
        </div>
      </header>

      <section className="transaction-form-card">

        <div className="form-heading">
          <h2>Add New Transaction</h2>
          <p>Record your income and expenses effortlessly.</p>
        </div>

        <form
          onSubmit={handleSubmit}
          onKeyDown={(e) => {
          if (
             e.key === 'Enter' &&
             e.target.tagName !== 'SELECT' &&
             e.target.type !== 'button'
           ) {
           e.preventDefault()
           e.currentTarget.requestSubmit()
           }
         }}
        >

          <div className="form-group">
            <label>Transaction Title</label>

            <input
            ref={titleInputRef}
              type="text"
              name="title"
              placeholder="e.g. Monthly Salary, Grocery Shopping"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}

            </select>
          </div>

          <div className="form-group">
            <label>Amount ({currency})</label>

            <input
              type="number"
              name="amount"
              placeholder="Enter Amount"
              value={formData.amount}
              onChange={handleChange}
              onWheel={(e) => e.target.blur()}
              min="0.01"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label>Date</label>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Transaction Type</label>

            <div className="transaction-type">

              <button
                type="button"
                className={formData.type === 'income' ? 'type-btn income-selected' : 'type-btn'}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setFormData({
                  ...formData,
                  type: 'income'
                })}
              >
                ↗ Income
              </button>

              <button
                type="button"
                className={formData.type === 'expense' ? 'type-btn expense-selected' : 'type-btn'}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setFormData({
                  ...formData,
                  type: 'expense'
                })}
              >
                ↘ Expense
              </button>

            </div>
          </div>

          <button
            type="submit"
            className="submit-btn"
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Done ✓'}
          </button>

        </form>

      </section>

    </div>
  )
}

export default Transactions