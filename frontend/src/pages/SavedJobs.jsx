import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import JobCard from '../components/JobCard'

export default function SavedJobs() {
  const [jobs, setJobs] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadSavedJobs = async () => {
    try {
      const response = await API.get('/jobs/saved')
      setJobs(response.data || [])
      setError('')
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'Unable to load saved jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSavedJobs()
  }, [])

  const toggleSavedJob = async (jobId) => {
    try {
      await API.delete(`/jobs/${jobId}/save`)
      await loadSavedJobs()
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Unable to remove saved job')
    }
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Saved jobs</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Jobs you bookmarked</h1>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            {loading ? (
              <>
                <div className="glass-panel h-52 animate-pulse" />
                <div className="glass-panel h-52 animate-pulse" />
              </>
            ) : jobs.length === 0 ? (
              <div className="glass-panel p-6 text-slate-600">You have not saved any jobs yet.</div>
            ) : (
              jobs.map((job) => <JobCard key={job._id} job={job} saved onSaveToggle={toggleSavedJob} />)
            )}
          </div>
        </section>
      </main>
    </div>
  )
}