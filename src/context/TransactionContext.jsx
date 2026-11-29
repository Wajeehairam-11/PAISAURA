import { useState, useEffect } from 'react'
import { TransactionContext } from './TransactionContextValue'

export function TransactionProvider({ children }) {

  const [transactions, setTransactions] = useState(() => {
    const savedData = localStorage.getItem('paisaura_transactions')
    return savedData ? JSON.parse(savedData) : []
  })

  // Selected Currency
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('paisaura_currency') || 'INR'
  })

  // Exchange Rates
  const [rates, setRates] = useState({ INR: 1 })
  const [ratesLoading, setRatesLoading] = useState(true)
  const [ratesError, setRatesError] = useState(false)
// Mock API Transactions
const [apiTransactions, setApiTransactions] = useState([])
const [apiLoading, setApiLoading] = useState(true)
const [apiError, setApiError] = useState(false)

  // Save Transactions
  useEffect(() => {
    localStorage.setItem(
      'paisaura_transactions',
      JSON.stringify(transactions)
    )
  }, [transactions])

  // Save Currency Preference
  useEffect(() => {
    localStorage.setItem('paisaura_currency', currency)
  }, [currency])

  // Fetch Exchange Rates
  useEffect(() => {

    const fetchRates = async () => {

      try {
        setRatesLoading(true)
        setRatesError(false)

        const savedRates = localStorage.getItem('paisaura_rates')

        if (savedRates) {
          const parsedRates = JSON.parse(savedRates)

          if (
            parsedRates.rates &&
            parsedRates.rates.INR === 1 &&
            Date.now() - parsedRates.savedAt < 24 * 60 * 60 * 1000
          ) {
            setRates(parsedRates.rates)
            return
          }
        }

        const response = await fetch(
          'https://open.er-api.com/v6/latest/INR'
        )

        if (!response.ok) {
          throw new Error('Unable to fetch exchange rates')
        }

        const data = await response.json()

        if (
          data.result !== 'success' ||
          !data.rates ||
          data.rates.INR !== 1
        ) {
          throw new Error('Exchange rate service unavailable')
        }

        setRates(data.rates)

        localStorage.setItem(
          'paisaura_rates',
          JSON.stringify({
            rates: data.rates,
            savedAt: Date.now()
          })
        )

      } catch (error) {

        console.error('Currency conversion error:', error)

        const savedRates = localStorage.getItem('paisaura_rates')

        if (savedRates) {
          const parsedRates = JSON.parse(savedRates)

          if (parsedRates.rates && parsedRates.rates.INR === 1) {
            setRates(parsedRates.rates)
          } else {
            setRatesError(true)
          }
        } else {
          setRatesError(true)
        }

      } finally {
        setRatesLoading(false)
      }
    }

    fetchRates()

  }, [])

  // Fetch Mock API Transactions
useEffect(() => {

  const fetchTransactions = async () => {

    try {
      setApiLoading(true)
      setApiError(false)

      const response = await fetch(
        'https://6b0bc60c4c1437f1e51457fc.mockapi.io/api/transactions'
      )

      if (!response.ok) {
        throw new Error('Unable to fetch transactions')
      }

      const data = await response.json()

      setApiTransactions(data)

    } catch (error) {

      console.error('Mock API Error:', error)
      setApiError(true)

    } finally {

      setApiLoading(false)

    }
  }

  fetchTransactions()

}, [])

  // Check Currency Availability
  const isCurrencyAvailable = Boolean(rates[currency])

  // Convert INR to Selected Currency
  const convertFromINR = (amount) => {

    if (!isCurrencyAvailable) {
      return null
    }

    return Number(amount) * rates[currency]
  }

  // Convert Selected Currency to INR
  const convertToINR = (amount) => {

    if (!isCurrencyAvailable) {
      return null
    }

    return Number(amount) / rates[currency]
  }

  // Format Currency
  const formatCurrency = (amount) => {

    if (!isCurrencyAvailable) {
      return 'Exchange rate unavailable'
    }

    const convertedAmount = convertFromINR(amount)

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      maximumFractionDigits: 2
    }).format(convertedAmount)

  }

  const addTransaction = (transaction) => {
    setTransactions((prev) => [
      ...prev,
      { ...transaction, id: Date.now() }
    ])
  }

  const updateTransaction = (id, updatedData) => {
    setTransactions((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, ...updatedData } : item
      )
    )
  }

  const deleteTransaction = (id) => {
    setTransactions((prev) =>
      prev.filter((item) => item.id !== id)
    )
  }

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        apiTransactions,
        apiLoading,
        apiError,
        currency,
        setCurrency,
        rates,
        ratesLoading,
        ratesError,
        isCurrencyAvailable,
        convertFromINR,
        convertToINR,
        formatCurrency
      }}
    >
      {children}
    </TransactionContext.Provider>
  )
}
