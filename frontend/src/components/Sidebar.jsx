import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const linkStyle = ({ isActive }) =>
  `rounded-2xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-[#1a365d] text-white' : 'text-slate-700 hover:bg-slate-100'}`

export default function Sidebar() {
  const { user } = useAuth()
  const [expanded, setExpanded] = useState(false)

  const studentLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/jobs', label: 'Jobs' },
    { to: '/saved-jobs', label: 'Saved Jobs' },
    { to: '/progress', label: 'Progress Tracker' },
    { to: '/feedback', label: 'Interview Feedback' },
    { to: '/calendar', label: 'Event Calendar' },
    { to: '/interview-prep', label: 'Interview Prep' },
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
    <aside className="glass-panel h-fit w-full shrink-0 p-4 lg:w-[280px]" aria-label="Main navigation">
      <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <p className="label">Logged in as</p>
        <h2 className="mt-1 break-words text-lg font-semibold text-slate-900 sm:text-xl">{user?.name}</h2>
        <p className="break-words text-sm text-slate-600">{user?.email}</p>
      </div>
      <div className="mb-3 flex items-center justify-between lg:hidden">
        <p className="text-sm font-semibold text-slate-700">Navigation</p>
        <button type="button" className="btn-secondary px-3 py-2 text-sm" onClick={() => setExpanded((current) => !current)} aria-expanded={expanded}>
          {expanded ? 'Hide' : 'Show'}
        </button>
      </div>
      <nav className={`${expanded ? 'grid' : 'hidden'} gap-2 lg:grid`}>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={linkStyle} onClick={() => setExpanded(false)}>
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}