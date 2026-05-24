import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    const loadAnnouncements = async () => {
      try {
        const response = await API.get('/announcements')
        setAnnouncements(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load announcements')
      }
    }

    loadAnnouncements()
  }, [])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Campus announcements</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Latest updates</h1>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>
          <div className="grid gap-4">
            {announcements.map((item) => (
              <article key={item._id} className="glass-panel p-6">
                <p className="label">Announcement</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-3 text-slate-600">{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
