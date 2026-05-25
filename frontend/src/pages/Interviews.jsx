import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Interviews() {
  const [interviews, setInterviews] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadInterviews = async () => {
      try {
        const response = await API.get('/interview')
        setInterviews(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load interviews')
      } finally {
        setLoading(false)
      }
    }

    loadInterviews()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Interview schedule</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Upcoming interviews</h1>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>
          <div className="grid gap-4">
            {loading ? (
              <div className="space-y-4">
                <div className="h-28 animate-pulse rounded-3xl bg-slate-100" />
                <div className="h-28 animate-pulse rounded-3xl bg-slate-100" />
              </div>
            ) : interviews.length === 0 ? (
              <div className="glass-panel p-6 text-slate-600">No interviews scheduled yet.</div>
            ) : (
              interviews.map((item) => (
                <article key={item._id} className="glass-panel p-6">
                  <h2 className="text-xl font-semibold text-slate-900">{item.jobId?.title || 'Interview'}</h2>
                  <p className="mt-2 text-slate-600">Date: {new Date(item.date).toLocaleDateString()} at {item.time}</p>
                  <p className="mt-1 text-slate-600">Meeting link: {item.meetingLink || 'To be shared'}</p>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
