import { useEffect, useMemo, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const timeline = [
  { key: 'registered', label: 'Registered' },
  { key: 'resumeUploaded', label: 'Resume uploaded' },
  { key: 'applied', label: 'Applied' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interview', label: 'Interview' },
  { key: 'selected', label: 'Selected' }
]

export default function ProgressTracker() {
  const [profile, setProfile] = useState(null)
  const [applications, setApplications] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const [profileResponse, applicationsResponse] = await Promise.all([
          API.get('/student/profile'),
          API.get('/student/applications')
        ])
        setProfile(profileResponse.data)
        setApplications(applicationsResponse.data || [])
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Unable to load progress tracker')
      } finally {
        setLoading(false)
      }
    }

    loadProgress()
  }, [])

  const progressState = useMemo(() => {
    const statuses = applications.map((item) => item.status)
    const hasResume = Boolean(profile?.resume || profile?.resumeUrl)

    return {
      registered: true,
      resumeUploaded: hasResume,
      applied: applications.length > 0,
      shortlisted: statuses.some((status) => ['Shortlisted', 'Interview', 'Selected'].includes(status)),
      interview: statuses.some((status) => ['Interview', 'Selected'].includes(status)),
      selected: statuses.some((status) => status === 'Selected')
    }
  }, [applications, profile])

  const completedCount = timeline.filter((step) => progressState[step.key]).length

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="section-card">
            <p className="label">Placement progress</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Track your journey</h1>
            <p className="mt-3 text-slate-600">Follow the placement milestones from registration through final selection.</p>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="section-card">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">Completion</p>
                <h2 className="mt-1 text-[clamp(1.25rem,1.8vw,1.5rem)] font-semibold text-slate-900">{completedCount}/6 milestones complete</h2>
              </div>
              <div className="chip">{completedCount === 6 ? 'Placement ready' : 'In progress'}</div>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {loading
                ? Array.from({ length: 6 }).map((_, index) => (
                    <div key={index} className="loading-state animate-pulse">
                      <div className="h-4 w-24 rounded bg-slate-200" />
                      <div className="mt-4 h-6 w-28 rounded bg-slate-200" />
                      <div className="mt-4 h-16 rounded-2xl bg-slate-200" />
                    </div>
                  ))
                : timeline.map((step) => {
                    const completed = progressState[step.key]

                    return (
                      <article key={step.key} className={`rounded-3xl border p-5 ${completed ? 'border-[color:var(--brand-primary)]/30 bg-[color:var(--brand-primary)]/5' : 'border-slate-200 bg-slate-50'}`}>
                        <p className="label">{step.label}</p>
                        <h3 className="mt-2 text-lg font-semibold text-slate-900">{completed ? 'Completed' : 'Pending'}</h3>
                        <p className="mt-2 text-sm text-slate-600">
                          {step.key === 'registered' && 'Your account is active and ready for placement actions.'}
                          {step.key === 'resumeUploaded' && 'Upload a resume so recruiters can review your profile.'}
                          {step.key === 'applied' && 'Apply to jobs that match your skills and preferences.'}
                          {step.key === 'shortlisted' && 'Your application has moved to the shortlist stage.'}
                          {step.key === 'interview' && 'Interview scheduling and preparation are underway.'}
                          {step.key === 'selected' && 'You have been selected for placement.'}
                        </p>
                      </article>
                    )
                  })}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}