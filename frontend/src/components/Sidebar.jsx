import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const linkStyle = ({ isActive }) =>
  `rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-[#1a365d] text-white' : 'text-slate-700 hover:bg-slate-100'}`

export default function Sidebar() {
  const { user } = useAuth()

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/jobs', label: 'Jobs' },
    { to: '/drives', label: 'Drives' },
    { to: '/announcements', label: 'Announcements' },
    { to: '/interviews', label: 'Interviews' },
    { to: '/mentors', label: 'Mentors' },
    { to: '/assistant', label: 'Assistant' },
    { to: '/leaderboard', label: 'Leaderboard' },
    { to: '/profile', label: 'Profile' }
  ]

  const adminLinks = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/applications', label: 'Applications' },
    { to: '/jobs', label: 'Job Board' },
    { to: '/leaderboard', label: 'Leaderboard' }
  ]

  const links = user?.role === 'admin' ? adminLinks : studentLinks

  return (
    <aside className="glass-panel h-fit w-full shrink-0 p-4 lg:w-[280px]">
      <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <p className="label">Logged in as</p>
        <h2 className="mt-1 break-words text-xl font-semibold text-slate-900">{user?.name}</h2>
        <p className="break-words text-sm text-slate-600">{user?.email}</p>
      </div>
      <nav className="space-y-2">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={linkStyle}>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}