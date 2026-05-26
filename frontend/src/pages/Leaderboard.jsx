import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Leaderboard() {
  const [entries, setEntries] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const response = await API.get('/leaderboard')
        setEntries(response.data)
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Unable to load leaderboard')
      } finally {
        setLoading(false)
      }
    }

    loadLeaderboard()
  }, [])

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="min-w-0 flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Leaderboard</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Placement performance ranking</h1>
            <p className="mt-3 text-slate-600">Ranked by placement outcomes, application activity, and academic profile.</p>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="glass-panel overflow-hidden p-0">
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-6">
                  <div className="h-10 animate-pulse rounded-2xl bg-slate-100" />
                  <div className="mt-4 h-24 animate-pulse rounded-2xl bg-slate-100" />
                </div>
              ) : (
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Rank</th>
                    <th className="px-6 py-4">Student</th>
                    <th className="px-6 py-4">College</th>
                    <th className="px-6 py-4">Applications</th>
                    <th className="px-6 py-4">Selected</th>
                    <th className="px-6 py-4">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.length === 0 ? (
                    <tr>
                      <td className="px-6 py-6 text-slate-500" colSpan="6">
                        No leaderboard entries yet.
                      </td>
                    </tr>
                  ) : (
                    entries.map((entry, index) => (
                      <tr key={entry.studentId} className="border-t border-slate-200">
                        <td className="px-6 py-4 font-semibold text-slate-900">{index + 1}</td>
                        <td className="px-6 py-4 text-slate-900">{entry.name}</td>
                        <td className="px-6 py-4 text-slate-600">{entry.college || 'N/A'}</td>
                        <td className="px-6 py-4 text-slate-600">{entry.applications}</td>
                        <td className="px-6 py-4 text-slate-600">{entry.selected}</td>
                        <td className="px-6 py-4 font-semibold text-[#1a365d]">{entry.score}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
