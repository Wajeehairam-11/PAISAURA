import { Fragment, useState } from 'react'
import { useTransactions } from '../context/useTransactions'

function Categories() {

const {
  transactions,
  updateTransaction,
  deleteTransaction,
  formatCurrency,
  convertFromINR,
  convertToINR,
  apiTransactions,
  apiLoading,
  apiError
} = useTransactions()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selectedYear, setSelectedYear] = useState('all')
  const availableYears = [
  ...new Set(
    transactions.map((item) => item.date.slice(0, 4))
  )
].sort((a, b) => b - a)
  const [editingId, setEditingId] = useState(null)
  const [editData, setEditData] = useState({})

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      filter === 'all' || item.type === filter

      const matchesYear =
  selectedYear === 'all' ||
  item.date.startsWith(selectedYear)

    return matchesSearch && matchesFilter && matchesYear
  })

const groupedTransactions = filteredTransactions.reduce((groups, item) => {
  const year = item.date.slice(0, 4)

  if (!groups[year]) {
    groups[year] = []
  }

  groups[year].push(item)

  return groups
}, {})

  const handleEdit = (item) => {
  setEditingId(item.id)

  setEditData({
    ...item,
    amount: convertFromINR(item.amount).toFixed(2)
  })
}

 const handleUpdate = (e) => {
  e.preventDefault()

  if (Number(editData.amount) <= 0) {
    alert('Please enter a valid amount')
    return
  }

  updateTransaction(editingId, {
    ...editData,
    amount: convertToINR(editData.amount)
  })

  setEditingId(null)
  alert('Transaction updated successfully!')
}

  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this transaction?'
    )

    if (confirmDelete) {
      deleteTransaction(id)
    }
  }

  const formatAmount = (amount) => {
  return formatCurrency(amount)
}

  return (
    <div className="history-page">

      <header className="page-header">
        <div>
          <h1>Your Money History ✨</h1>
          <p>Every transaction tells a part of your financial story.</p>
        </div>
      </header>

      <section className="history-card">

        <div className="history-heading">
          <div>
            <h2>All Transactions</h2>
            <p>{transactions.length} transactions recorded</p>
          </div>
        </div>

        <div className="history-controls">

          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Transactions</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
           >
           <option value="all">All Years</option>

           {availableYears.map((year) => (
           <option key={year} value={year}>
            {year}
            </option>
            ))}
          </select>

        </div>

        {filteredTransactions.length === 0 ? (

          <div className="empty-state">
            <span>♡</span>
            <h3>No transactions found</h3>
            <p>Your financial activities will appear here.</p>
          </div>

        ) : (

          <div className="table-container">

            <table className="history-table">

              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

             <tbody>
  {Object.entries(groupedTransactions)
    .sort(([yearA], [yearB]) => Number(yearB) - Number(yearA))
    .map(([year, yearTransactions]) => (

      <Fragment key={year}>

        <tr className="year-group-row">
          <td colSpan="6">{year}</td>
        </tr>

        {yearTransactions.map((item) => (

          <tr key={item.id}>

            <td>{item.title}</td>

            <td>{item.category}</td>

            <td>{item.date}</td>

            <td>
              <span className={`transaction-badge ${item.type}`}>
                {item.type}
              </span>
            </td>

            <td className={item.type === 'income' ? 'income-text' : 'expense-text'}>
              {item.type === 'income' ? '+' : '-'}
              {formatAmount(item.amount)}
            </td>

            <td>
              <div className="action-buttons">

                <button
                  className="edit-btn"
                  onClick={() => handleEdit(item)}
                 >
                  Edit
                </button>

                <button
                  className="delete-btn"
                  onClick={() => handleDelete(item.id)}
                 >
                  Delete
             </button>

             </div>
           </td>

           </tr>

          ))}

         </Fragment>

         ))}
    </tbody>

            </table>

          </div>

        )}

      </section>

      

      {/* Mock API Sample Transactions */}

      <section className="history-card api-demo-card">

        <div className="history-heading">
          <div>
            <h2>Sample Transactions (API Demo)</h2>
            <p>Demo data fetched from PAISAURA Mock API</p>
          </div>
        </div>

        {apiLoading ? (

          <p>Loading sample transactions...</p>

        ) : apiError ? (

          <p>Unable to load sample transactions. Please try again later.</p>

        ) : apiTransactions.length === 0 ? (

          <p>No sample transactions available.</p>

        ) : (

          <div className="table-container">

            <table className="history-table">

              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>

               {apiTransactions.slice(0, 2).map((item) => (

                  <tr key={item.id}>

                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td>{item.date}</td>
                    <td>{item.type}</td>
                    <td>{item.amount}</td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </section>

      {editingId !== null && (

        <div className="edit-overlay">

          <div className="edit-modal">

            <h2>Edit Transaction</h2>

            <form onSubmit={handleUpdate}>

              <label>Transaction Title</label>

              <input
                type="text"
                value={editData.title}
                onChange={(e) => setEditData({
                  ...editData,
                  title: e.target.value
                })}
                required
              />

              <label>Category</label>

              <input
                type="text"
                value={editData.category}
                onChange={(e) => setEditData({
                  ...editData,
                  category: e.target.value
                })}
                required
              />

              <label>Amount</label>

              <input
                type="number"
                 onWheel={(e) => e.target.blur()}
                min="0.01"
                step="0.01"
                value={editData.amount}
                onChange={(e) => setEditData({
                  ...editData,
                  amount: e.target.value
                })}
                required
              />

              <label>Date</label>

              <input
                type="date"
                value={editData.date}
                onChange={(e) => setEditData({
                  ...editData,
                  date: e.target.value
                })}
                required
              />

              <label>Transaction Type</label>

              <select
                value={editData.type}
                onChange={(e) => setEditData({
                  ...editData,
                  type: e.target.value
                })}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

              <div className="modal-buttons">

                <button type="submit" className="submit-btn">
                  Save Changes
                </button>

                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  )
}

export default Categories