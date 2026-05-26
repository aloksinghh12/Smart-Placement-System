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
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6 sm:p-8">
            <p className="label">Student dashboard</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Placement overview</h1>
            <p className="mt-3 max-w-3xl text-slate-600">
              Track your placement journey, monitor application status, and keep your profile ready for recruiters.
            </p>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {loading
              ? Array.from({ length: 7 }).map((_, index) => (
                  <div key={index} className="glass-panel animate-pulse p-5">
                    <div className="h-4 w-24 rounded bg-slate-200" />
                    <div className="mt-3 h-8 w-16 rounded bg-slate-200" />
                  </div>
                ))
              : [
                  ...cards.map((card) => (
                    <div key={card.label} className="glass-panel p-5">
                      <p className="text-sm text-slate-500">{card.label}</p>
                      <p className="mt-3 text-3xl font-bold text-slate-900">{card.value}</p>
                    </div>
                  )),
                  <div key="best-match" className="glass-panel p-5">
                    <p className="text-sm text-slate-500">Best match</p>
                    <p className="mt-3 text-3xl font-bold text-slate-900">{dashboard.bestMatch?.score || 0}%</p>
                    <p className="mt-2 text-sm text-slate-600">{dashboard.bestMatch?.job?.title || 'No matched job yet'}</p>
                  </div>
                ]}
          </div>

          <div className="glass-panel p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="label">Recent applications</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Applied jobs history</h2>
              </div>
              <Link to="/jobs" className="btn-secondary">
                Browse Jobs
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {loading ? (
                <div className="space-y-3">
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
                </div>
              ) : (dashboard.recentApplications || []).length === 0 ? (
                <p className="text-slate-500">No applications yet.</p>
              ) : (
                dashboard.recentApplications.map((application) => (
                  <div key={application._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-slate-900">{application.job?.title}</h3>
                        <p className="text-sm text-slate-500">{application.job?.company?.name}</p>
                      </div>
                      <span className="chip">{application.status}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-panel p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="label">Placement drives</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">Upcoming drives</h2>
              </div>
              <Link to="/drives" className="btn-secondary">
                View All
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {loading ? (
                <div className="space-y-3">
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
                </div>
              ) : drives.length === 0 ? (
                <p className="text-slate-500">No upcoming drives right now.</p>
              ) : (
                drives.map((drive) => (
                  <div key={drive._id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold text-slate-900">{drive.companyName}</h3>
                      <span className="chip">{drive.status}</span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{new Date(drive.driveDate).toLocaleDateString()} · {drive.location || 'TBD'}</p>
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