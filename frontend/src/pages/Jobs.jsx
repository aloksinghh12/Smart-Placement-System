import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import JobCard from '../components/JobCard'

export default function Jobs() {
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [search, setSearch] = useState('')
  const [skill, setSkill] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')

  const loadData = async () => {
    try {
      const [jobsResponse, applicationsResponse] = await Promise.all([
        API.get('/jobs', { params: { search, skill, location, eligibleOnly: true } }),
        API.get('/student/applications')
      ])

      setJobs(jobsResponse.data)
      setApplications(applicationsResponse.data)
      setError('')
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'Unable to load jobs')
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

  const appliedMap = new Map(applications.map((application) => [application.job?._id, application.status]))

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Job portal</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Search and apply for jobs</h1>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <input className="input-field" placeholder="Search title or company" value={search} onChange={(e) => setSearch(e.target.value)} />
              <input className="input-field" placeholder="Filter by skill" value={skill} onChange={(e) => setSkill(e.target.value)} />
              <input className="input-field" placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="mt-4 flex gap-3">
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
            </div>
            {error ? <p className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="grid gap-5 xl:grid-cols-2">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} status={appliedMap.get(job._id)} onApply={apply} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}