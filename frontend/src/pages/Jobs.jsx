import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import JobCard from '../components/JobCard'

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [savedJobs, setSavedJobs] = useState([])
  const [search, setSearch] = useState('')
  const [skill, setSkill] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadData = async () => {
    try {
      const [jobsResponse, applicationsResponse, savedJobsResponse] = await Promise.all([
        API.get('/jobs', { params: { search, skill, location, eligibleOnly: true } }),
        API.get('/student/applications'),
        API.get('/jobs/saved')
      ])

      setJobs(jobsResponse.data)
      setApplications(applicationsResponse.data)
      setSavedJobs(savedJobsResponse.data)
      setError('')
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'Unable to load jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const apply = async (jobId) => {
    try {
      await API.post(`/jobs/${jobId}/apply`, {})
      await loadData()
    } catch (applyError) {
      setError(applyError.response?.data?.message || 'Unable to apply for the job')
    }
  }

  const toggleSavedJob = async (jobId) => {
    try {
      const isSaved = savedJobs.some((job) => job._id === jobId)

      if (isSaved) {
        await API.delete(`/jobs/${jobId}/save`)
      } else {
        await API.post(`/jobs/${jobId}/save`)
      }

      await loadData()
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Unable to update saved jobs')
    }
  }

  const appliedMap = new Map(applications.map((application) => [application.job?._id, application.status]))
  const savedJobIds = new Set(savedJobs.map((job) => job._id))

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="section-card">
            <p className="label">Job portal</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Search and apply for jobs</h1>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <input className="input-field" placeholder="Search title or company" value={search} onChange={(e) => setSearch(e.target.value)} />
              <input className="input-field" placeholder="Filter by skill" value={skill} onChange={(e) => setSkill(e.target.value)} />
              <input className="input-field" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button className="btn-primary" onClick={loadData}>
                Search
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setSearch('')
                  setSkill('')
                  setLocation('')
                  setTimeout(loadData, 0)
                }}
              >
                Reset
              </button>
              <Link to="/saved-jobs" className="btn-secondary">
                View Saved Jobs
              </Link>
            </div>
            {error ? <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            {loading ? (
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="glass-panel animate-pulse p-5">
                  <div className="h-5 w-32 rounded bg-slate-200" />
                  <div className="mt-4 h-4 w-20 rounded bg-slate-200" />
                  <div className="mt-4 h-20 rounded-2xl bg-slate-200" />
                </div>
              ))
            ) : jobs.length === 0 ? (
              <div className="empty-state">No matching jobs found. Try adjusting your filters.</div>
            ) : (
              jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  status={appliedMap.get(job._id)}
                  onApply={apply}
                  saved={savedJobIds.has(job._id)}
                  onSaveToggle={toggleSavedJob}
                />
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}