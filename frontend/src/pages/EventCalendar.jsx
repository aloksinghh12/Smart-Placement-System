import { useEffect, useMemo, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const formatDate = (value) => {
  if (!value) return 'TBD'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'TBD' : date.toLocaleDateString()
}

export default function EventCalendar() {
  const [drives, setDrives] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadCalendar = async () => {
      try {
        const response = await API.get('/drives')
        setDrives(Array.isArray(response.data) ? response.data : [])
        setError('')
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Unable to load placement events')
      } finally {
        setLoading(false)
      }
    }

    loadCalendar()
  }, [])

  const upcomingEvents = useMemo(() => {
    return [...drives]
      .filter((drive) => drive.driveDate)
      .sort((left, right) => new Date(left.driveDate) - new Date(right.driveDate))
  }, [drives])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Placement calendar</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Upcoming placement events</h1>
            <p className="mt-3 max-w-3xl text-slate-600">Track placement drives and important dates in one place so nothing slips through.</p>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="glass-panel p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900">Drive timeline</h2>
              <span className="chip">{upcomingEvents.length} events</span>
            </div>

            <div className="mt-5 space-y-4">
              {loading ? (
                Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="rounded-3xl border border-slate-200 bg-slate-100 p-5 animate-pulse">
                    <div className="h-4 w-32 rounded bg-slate-200" />
                    <div className="mt-4 h-6 w-48 rounded bg-slate-200" />
                    <div className="mt-4 h-12 rounded-2xl bg-slate-200" />
                  </div>
                ))
              ) : upcomingEvents.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 text-slate-600">No placement events have been scheduled yet.</div>
              ) : (
                upcomingEvents.map((drive) => (
                  <article key={drive._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="label">{formatDate(drive.driveDate)}</p>
                        <h3 className="mt-2 text-lg font-semibold text-slate-900">{drive.companyName}</h3>
                      </div>
                      <span className="chip">{drive.status || 'Upcoming'}</span>
                    </div>
                    <p className="mt-3 text-sm text-slate-600">{drive.description || 'No description provided.'}</p>
                    <p className="mt-2 text-sm text-slate-600">Location: {drive.location || 'TBD'}</p>
                    <p className="mt-1 text-sm text-slate-600">Eligibility: {drive.eligibilityCriteria || 'As per company norms'}</p>
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
