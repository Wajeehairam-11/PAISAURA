import { NavLink } from 'react-router-dom'

function Sidebar() {
  return (
    <aside className="sidebar">

      {/* Brand Logo */}

      <div className="brand">
        <span className="brand-icon">✿</span>
        <h2>PAISAURA</h2>
      </div>

      {/* Main Menu */}

      <p className="menu-heading">MENU</p>

      <nav className="sidebar-nav">

        <NavLink to="/" end>
          <span>⌂</span>
          Dashboard
        </NavLink>

        <NavLink to="/transactions">
          <span>⇄</span>
          Transactions
        </NavLink>

        <NavLink to="/categories">
          <span>▦</span>
          History
        </NavLink>

      </nav>

      {/* Preferences */}

      <p className="menu-heading">PREFERENCES</p>

      <nav className="sidebar-nav">

        <NavLink to="/profile">
          <span>♙</span>
          Profile
        </NavLink>

        <NavLink to="/settings">
          <span>⚙</span>
          Settings
        </NavLink>

        <NavLink to="/share">
          <span>↗</span>
          Share
        </NavLink>

      </nav>

      {/* Footer */}

      <div className="sidebar-footer">
        <span>✧</span>
        <p>Let Your Money Grow</p>
      </div>

    </aside>
  )
}

export default Sidebar