import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import NotificationBell from './NotificationBell'
import ThemeToggle from './ThemeToggle'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { connected } = useNotifications()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 backdrop-blur-xl" style={{ backgroundColor: 'var(--brand-card)' }}>
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-start justify-between gap-4 lg:block">
          <p className="label">Smart Placement</p>
          <h1 className="text-base font-semibold text-slate-900 sm:text-lg">Placement Management System</h1>
          <p className="mt-1 text-xs text-slate-500">{connected ? 'Realtime alerts active' : 'Realtime alerts reconnecting'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:justify-end">
          <NotificationBell />
          <ThemeToggle />
          {user && (
            <div className="hidden rounded-2xl border border-[#c09230]/30 bg-[#c09230]/10 px-3 py-2 text-sm text-slate-700 md:block">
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