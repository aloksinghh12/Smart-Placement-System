import { useEffect, useMemo, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const recommendationOptions = ['Strongly Recommend', 'Recommend', 'Neutral', 'Do Not Recommend']

export default function InterviewFeedback() {
  const [interviews, setInterviews] = useState([])
  const [form, setForm] = useState({ interviewId: '', rating: 5, recommendation: 'Recommend', comments: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadInterviews = async () => {
      try {
        const response = await API.get('/interview')
        setInterviews(response.data || [])
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Unable to load interview list')
      } finally {
        setLoading(false)
      }
    }

    loadInterviews()
  }, [])

  const selectedInterview = useMemo(() => interviews.find((item) => item._id === form.interviewId), [form.interviewId, interviews])

  const submitFeedback = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      const response = await API.post('/feedback/interview', {
        interviewId: form.interviewId,
        rating: Number(form.rating),
        recommendation: form.recommendation,
        comments: form.comments
      })

      setMessage(response.data?.message || 'Interview feedback submitted')
      setForm({ interviewId: '', rating: 5, recommendation: 'Recommend', comments: '' })
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Unable to submit feedback')
    }
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Interview feedback</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Share your interview experience</h1>
            <p className="mt-3 text-slate-600">Your feedback helps improve recruiter quality and preparation support.</p>
            {message ? <p className="mt-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p> : null}
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <form className="glass-panel space-y-5 p-6" onSubmit={submitFeedback}>
            <label className="block text-sm text-slate-700">
              Interview
              <select className="input-field mt-2" value={form.interviewId} onChange={(event) => setForm({ ...form, interviewId: event.target.value })} required disabled={loading}>
                <option value="">Select interview</option>
                {loading ? <option>Loading interviews...</option> : interviews.map((interview) => (
                  <option key={interview._id} value={interview._id}>
                    {interview.jobId?.title || 'Interview'} · {new Date(interview.date).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="block text-sm text-slate-700">
                Rating
                <input className="input-field mt-2" type="number" min="1" max="5" value={form.rating} onChange={(event) => setForm({ ...form, rating: event.target.value })} required />
              </label>

              <label className="block text-sm text-slate-700">
                Recommendation
                <select className="input-field mt-2" value={form.recommendation} onChange={(event) => setForm({ ...form, recommendation: event.target.value })}>
                  {recommendationOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-sm text-slate-700">
              Comments
              <textarea className="input-field mt-2 min-h-32" value={form.comments} onChange={(event) => setForm({ ...form, comments: event.target.value })} placeholder="Describe the interview process, preparation, and outcome." />
            </label>

            {selectedInterview ? (
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">Selected interview</p>
                <p className="mt-1">{selectedInterview.jobId?.title || 'Interview'} at {selectedInterview.jobId?.company?.name || 'Company'}</p>
              </div>
            ) : <p className="text-sm text-slate-500">Choose an interview to attach your feedback.</p>}

            <button type="submit" className="btn-primary">
              Submit Feedback
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}