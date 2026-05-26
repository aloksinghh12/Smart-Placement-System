import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Dashboard() {
  const [dashboard, setDashboard] = useState({ stats: {}, recentApplications: [] })
  const [drives, setDrives] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [dashboardResponse, drivesResponse] = await Promise.all([API.get('/student/dashboard'), API.get('/drives')])
        setDashboard(dashboardResponse.data)
        setDrives(drivesResponse.data.slice(0, 3))
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Unable to load dashboard')
      } finally {
        setLoading(false)
      }
    }

    loadDashboard()
  }, [])

  const cards = [
    { label: 'Applied', value: dashboard.stats?.applied || 0 },
    { label: 'Pending', value: dashboard.stats?.pending || 0 },
    { label: 'Shortlisted', value: dashboard.stats?.shortlisted || 0 },
    { label: 'Interview', value: dashboard.stats?.interview || 0 },
    { label: 'Selected', value: dashboard.stats?.selected || 0 },
    { label: 'Rejected', value: dashboard.stats?.rejected || 0 }
  ]

  return (
    <div className="page-shell">
      <Navbar />
      <main className="page-content flex flex-col gap-6 lg:flex-row">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="page-section">
            <p className="label">Student dashboard</p>
            <h1 className="page-title mt-2">Placement overview</h1>
            <p className="page-subtitle mt-3">
              Track your placement journey, monitor application status, and keep your profile ready for recruiters.
            </p>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {loading
              ? Array.from({ length: 7 }).map((_, index) => (
                  <div key={index} className="surface-card animate-pulse">
                    <div className="h-4 w-24 rounded bg-slate-200/70" />
                    <div className="mt-3 h-8 w-16 rounded bg-slate-200/70" />
                  </div>
                ))
              : [
                  ...cards.map((card) => (
                    <div key={card.label} className="surface-card">
                      <p className="status-copy">{card.label}</p>
                      <p className="mt-3 text-3xl font-bold" style={{ color: 'var(--brand-text)' }}>{card.value}</p>
                    </div>
                  )),
                  <div key="best-match" className="surface-card">
                    <p className="status-copy">Best match</p>
                    <p className="mt-3 text-3xl font-bold" style={{ color: 'var(--brand-text)' }}>{dashboard.bestMatch?.score || 0}%</p>
                    <p className="mt-2 text-sm" style={{ color: 'var(--brand-muted)' }}>{dashboard.bestMatch?.job?.title || 'No matched job yet'}</p>
                  </div>
                ]}
          </div>

          <div className="page-section">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="label">Recent applications</p>
                <h2 className="section-heading mt-2">Applied jobs history</h2>
              </div>
              <Link to="/jobs" className="btn-secondary">
                Browse Jobs
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {loading ? (
                <div className="space-y-3">
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100/70" />
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100/70" />
                </div>
              ) : (dashboard.recentApplications || []).length === 0 ? (
                <p className="muted-text">No applications yet.</p>
              ) : (
                dashboard.recentApplications.map((application) => (
                  <div key={application._id} className="surface-card-compact">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold" style={{ color: 'var(--brand-text)' }}>{application.job?.title}</h3>
                        <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>{application.job?.company?.name}</p>
                      </div>
                      <span className="chip">{application.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="page-section">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="label">Placement drives</p>
                <h2 className="section-heading mt-2">Upcoming drives</h2>
              </div>
              <Link to="/drives" className="btn-secondary">
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {loading ? (
                <div className="space-y-3">
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100/70" />
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100/70" />
                </div>
              ) : drives.length === 0 ? (
                <p className="muted-text">No upcoming drives right now.</p>
              ) : (
                drives.map((drive) => (
                  <div key={drive._id} className="surface-card-compact">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold" style={{ color: 'var(--brand-text)' }}>{drive.companyName}</h3>
                      <span className="chip">{drive.status}</span>
                    </div>
                    <p className="mt-1 text-sm" style={{ color: 'var(--brand-muted)' }}>{new Date(drive.driveDate).toLocaleDateString()} · {drive.location || 'TBD'}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}