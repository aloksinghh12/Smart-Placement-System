import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const statusOptions = ['Pending', 'Shortlisted', 'Interview', 'Selected', 'Rejected']

export default function ManageApplications() {
  const [applications, setApplications] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadApplications = async () => {
    try {
      const response = await API.get('/admin/applications')
      setApplications(response.data)
      setError('')
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'Unable to load applications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadApplications()
  }, [])

  const updateStatus = async (applicationId, status) => {
    try {
      await API.put(`/admin/application-status/${applicationId}`, { status })
      await loadApplications()
    } catch (updateError) {
      setError(updateError.response?.data?.message || 'Unable to update status')
    }
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Applicants</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Manage applications</h1>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="glass-panel overflow-x-auto p-6">
            <table className="min-w-full text-left text-sm text-slate-700">
              <thead className="text-slate-500">
                <tr>
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Job</th>
                  <th className="py-3 pr-4">Company</th>
                  <th className="py-3 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td className="py-6 text-slate-500" colSpan="4">
                      Loading applications...
                    </td>
                  </tr>
                ) : applications.length === 0 ? (
                  <tr>
                    <td className="py-6 text-slate-500" colSpan="4">
                      No applications have been submitted yet.
                    </td>
                  </tr>
                ) : (
                  applications.map((application) => (
                  <tr key={application._id} className="border-t border-slate-200">
                    <td className="py-3 pr-4 text-slate-900">{application.student?.userId?.name}</td>
                    <td className="py-3 pr-4">{application.job?.title}</td>
                    <td className="py-3 pr-4">{application.job?.company?.name}</td>
                    <td className="py-3 pr-4">
                      <select
                        className="input-field max-w-xs"
                        value={application.status}
                        onChange={(event) => updateStatus(application._id, event.target.value)}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}