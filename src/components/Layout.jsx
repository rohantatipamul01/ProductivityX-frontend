import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './Layout.css'

const Layout = () => {
  const { user, logout } = useAuth()
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <h1>ProductivityX</h1>
        </div>
        <div className="navbar-menu">
          <Link
            to="/dashboard"
            className={isActive('/dashboard') ? 'nav-link active' : 'nav-link'}
          >
            Dashboard
          </Link>
          <Link
            to="/tasks"
            className={isActive('/tasks') ? 'nav-link active' : 'nav-link'}
          >
            Tasks
          </Link>
          <Link
            to="/schedule"
            className={isActive('/schedule') ? 'nav-link active' : 'nav-link'}
          >
            Schedule
          </Link>
          <Link
            to="/analytics"
            className={isActive('/analytics') ? 'nav-link active' : 'nav-link'}
          >
            Analytics
          </Link>
          <Link
            to="/reports"
            className={isActive('/reports') ? 'nav-link active' : 'nav-link'}
          >
            Reports
          </Link>
        </div>
        <div className="navbar-user">
          <span className="user-name">{user?.name}</span>
          <button onClick={logout} className="btn btn-outline">
            Logout
          </button>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout

