import { Link } from 'react-router-dom'
import { useTransactions } from '../context/useTransactions'
import { useState, useEffect, useMemo } from 'react'

function Dashboard() {
  const { transactions, formatCurrency } = useTransactions()
const [profile, setProfile] = useState(() => {
  const savedProfile = localStorage.getItem('paisaura_profile')
  return savedProfile ? JSON.parse(savedProfile) : { name: '' }
})

useEffect(() => {
  const updateProfile = () => {
    const savedProfile = localStorage.getItem('paisaura_profile')
    setProfile(savedProfile ? JSON.parse(savedProfile) : { name: '' })
  }

  window.addEventListener('storage', updateProfile)
  window.addEventListener('profileUpdated', updateProfile)

  return () => {
    window.removeEventListener('storage', updateProfile)
    window.removeEventListener('profileUpdated', updateProfile)
  }
}, [])

  const today = new Date()

const currentMonth = Number(
  today.toLocaleDateString('en-US', { month: 'numeric' })
) - 1

const currentYear = Number(
  today.toLocaleDateString('en-US', { year: 'numeric' })
)

  // Currency Format
const formatAmount = (amount) => {
  return formatCurrency(amount)
}

 // Total Income
const totalIncome = useMemo(() => {
  return transactions
    .filter(item => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0)
}, [transactions])

// Total Expenses
const totalExpenses = useMemo(() => {
  return transactions
    .filter(item => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0)
}, [transactions])

// Total Balance
const totalBalance = totalIncome - totalExpenses
  
// Current Month Transactions
const monthlyTransactions = useMemo(() => {
  return transactions.filter(item => {
    const date = new Date(item.date + 'T00:00:00')

    return (
      date.getMonth() === currentMonth &&
      date.getFullYear() === currentYear
    )
  })
}, [transactions, currentMonth, currentYear])

const monthlyIncome = useMemo(() => {
  return monthlyTransactions
    .filter(item => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0)
}, [monthlyTransactions])

const monthlyExpenses = useMemo(() => {
  return monthlyTransactions
    .filter(item => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0)
}, [monthlyTransactions])

const monthlySavings = monthlyIncome - monthlyExpenses

  // Current Year Transactions
const yearlyTransactions = useMemo(() => {
  return transactions.filter(item => {
    const date = new Date(item.date + 'T00:00:00')
    return date.getFullYear() === currentYear
  })
}, [transactions, currentYear])

const yearlyIncome = useMemo(() => {
  return yearlyTransactions
    .filter(item => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0)
}, [yearlyTransactions])

const yearlyExpenses = useMemo(() => {
  return yearlyTransactions
    .filter(item => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0)
}, [yearlyTransactions])

  // Recent Transactions
const recentTransactions = useMemo(() => {
  return [...transactions]
    .sort((a, b) => {
      const dateDifference = new Date(b.date) - new Date(a.date)
      return dateDifference || b.id - a.id
    })
    .slice(0, 5)
}, [transactions])

  // Chart Percentage
const { incomePercentage, expensePercentage } = useMemo(() => {

  const monthlyTotal = monthlyIncome + monthlyExpenses

  return {
    incomePercentage: monthlyTotal > 0
      ? (monthlyIncome / monthlyTotal) * 100
      : 0,

    expensePercentage: monthlyTotal > 0
      ? (monthlyExpenses / monthlyTotal) * 100
      : 0
  }

}, [monthlyIncome, monthlyExpenses])

  return (
    <div className="dashboard-page">

      {/* Header */}

      <header className="page-header">
        <div>
          <h1>Hello Welcome to Your PAISAURA ! ✨</h1>
          <p>Your Money. Your Balance. Your Peace</p>
        </div>

        <div className="dashboard-user-date">

  <h3>
    {profile.name || 'User'} 
  </h3>

  <div className="date-display">
    {today.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })}
  </div>

</div>
      </header>

      {/* Summary Cards */}

      <section className="summary-cards">

        <div className="summary-card balance-card">
          <div className="card-top">
            <span>Total Balance</span>
            <span>✧</span>
          </div>

          <h2>{formatAmount(totalBalance)}</h2>
          <p>Your available balance</p>
        </div>

        <div className="summary-card income-card">
          <div className="card-top">
            <span>Total Income</span>
            <span>↗</span>
          </div>

          <h2>{formatAmount(totalIncome)}</h2>
          <p>Money coming in</p>
        </div>

        <div className="summary-card expense-card">
          <div className="card-top">
            <span>Total Expenses</span>
            <span>↘</span>
          </div>

          <h2>{formatAmount(totalExpenses)}</h2>
          <p>Money going out</p>
        </div>

      </section>

      {/* Monthly Overview */}

      <section className="overview-section">

        <div className="section-heading">
          <div>
            <h2>Monthly Overview</h2>
            <p>Your financial activity at a glance.</p>
          </div>
        </div>

        <div className="overview-card">

          <div className="overview-item">
            <span>Income</span>
            <h3>{formatAmount(monthlyIncome)}</h3>
          </div>

          <div className="overview-item">
            <span>Expenses</span>
            <h3>{formatAmount(monthlyExpenses)}</h3>
          </div>

          <div className="overview-item">
            <span>Savings</span>
            <h3>{formatAmount(monthlySavings)}</h3>
          </div>

        </div>

      </section>

      {/* Yearly Overview */}

      <section className="overview-section">

        <div className="section-heading">
          <div>
            <h2>Yearly Overview</h2>
            <p>Your financial summary for {currentYear}.</p>
          </div>
        </div>

        <div className="overview-card">

          <div className="overview-item">
            <span>Yearly Income</span>
            <h3>{formatAmount(yearlyIncome)}</h3>
          </div>

          <div className="overview-item">
            <span>Yearly Expenses</span>
            <h3>{formatAmount(yearlyExpenses)}</h3>
          </div>

          <div className="overview-item">
            <span>Yearly Savings</span>
            <h3>{formatAmount(yearlyIncome - yearlyExpenses)}</h3>
          </div>

        </div>

      </section>

      {/* Monthly Chart */}

      <section className="overview-section">

        <div className="section-heading">
          <div>
            <h2>Income vs Expenses</h2>
            <p>Compare your income and spending this month.</p>
          </div>
        </div>

        <div className="overview-card chart-card">

          <div className="chart-item">
            <div className="chart-label">
              <span>Income</span>
              <strong>{formatAmount(monthlyIncome)}</strong>
            </div>

            <div className="chart-track">
              <div
                className="chart-fill income-fill"
                style={{ width: `${incomePercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="chart-item">
            <div className="chart-label">
              <span>Expenses</span>
              <strong>{formatAmount(monthlyExpenses)}</strong>
            </div>

            <div className="chart-track">
              <div
                className="chart-fill expense-fill"
                style={{ width: `${expensePercentage}%` }}
              ></div>
            </div>
          </div>

        </div>

      </section>

      {/* Recent Transactions */}

      <section className="recent-section">

        <div className="section-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Your latest money activities.</p>
          </div>

          <Link to="/categories" className="view-all">
            View All →
          </Link>
        </div>

        {recentTransactions.length === 0 ? (

          <div className="empty-state">
            <span>♡</span>
            <h3>No transactions yet</h3>
            <p>Your recent transactions will appear here.</p>
          </div>

        ) : (

          <div className="recent-transactions-list">

            {recentTransactions.map(item => (

              <div className="recent-transaction-item" key={item.id}>

                <div className="recent-transaction-info">
                  <h3>{item.title}</h3>
                  <p>
                    {item.category} · {new Date(item.date + 'T00:00:00').toLocaleDateString('en-IN')}
                  </p>
                </div>

                <strong className={item.type === 'income' ? 'income-text' : 'expense-text'}>
                  {item.type === 'income' ? '+' : '-'}
                  {formatAmount(item.amount)}
                </strong>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  )
}

export default Dashboard