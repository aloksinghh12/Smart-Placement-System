import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <div>
          <p className="label">Smart Placement</p>
          <h1 className="text-lg font-semibold text-slate-900">Placement Management System</h1>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden rounded-2xl border border-[#c09230]/30 bg-[#c09230]/10 px-4 py-2 text-sm text-slate-700 sm:block">
              {user.name} · {user.role}
            </div>
          )}
          <Link to={user?.role === 'admin' ? '/admin' : '/dashboard'} className="btn-secondary">
            Home
          </Link>
          <button onClick={logout} className="btn-primary">
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}