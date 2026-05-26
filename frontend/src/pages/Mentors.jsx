import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Mentors() {
  const [mentors, setMentors] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    const loadMentors = async () => {
      try {
        const response = await API.get('/mentors')
        setMentors(response.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load mentors')
      }
    }

    loadMentors()
  }, [])

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="section-card">
            <p className="label">Alumni mentorship</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Mentors and alumni</h1>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {mentors.map((mentor) => (
              <article key={mentor._id} className="glass-panel p-6">
                <h2 className="text-xl font-semibold text-slate-900">{mentor.name}</h2>
                <p className="mt-2 text-slate-600">{mentor.company}</p>
                <p className="text-slate-600">{mentor.role}</p>
                {mentor.linkedin ? (
                  <a className="mt-3 inline-flex text-sm font-semibold text-blue-700" href={mentor.linkedin} target="_blank" rel="noreferrer">
                    LinkedIn Profile
                  </a>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
