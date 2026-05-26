import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import NotificationBell from './NotificationBell'
import ThemeToggle from './ThemeToggle'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { connected } = useNotifications()

  return (
    <header className="sticky top-0 z-30 border-b backdrop-blur-xl" style={{ backgroundColor: 'var(--brand-card)', borderColor: 'var(--brand-border)' }}>
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-4">
        <div className="flex items-start justify-between gap-4 lg:block">
          <p className="label">Smart Placement</p>
          <h1 className="text-lg font-semibold text-slate-900 sm:text-xl">Placement Management System</h1>
          <p className="mt-1 text-xs text-slate-500">{connected ? 'Realtime alerts active' : 'Realtime alerts reconnecting'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:justify-end">
          <NotificationBell />
          <ThemeToggle />
          {user && (
            <div className="soft-surface hidden rounded-2xl px-3 py-2 text-sm md:block">
              {user.name} · {user.role}
            </div>
          )}
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="btn-secondary px-4 py-2" aria-label="Go to home dashboard">
            Home
          </Link>
          <button onClick={logout} className="btn-primary px-4 py-2" aria-label="Logout from account">
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}