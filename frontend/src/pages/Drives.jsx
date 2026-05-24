import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export default function Drives() {
  const [drives, setDrives] = useState([])
  const [error, setError] = useState('')

  const loadDrives = async () => {
    try {
      const response = await API.get('/drives')
      setDrives(response.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load drives')
    }
  }

  useEffect(() => {
    loadDrives()
  }, [])

  const registerDrive = async (driveId) => {
    try {
      await API.post(`/drives/${driveId}/register`)
      await loadDrives()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to register for drive')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Placement drives</p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Upcoming campus drives</h1>
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {drives.map((drive) => (
              <article key={drive._id} className="glass-panel p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-xl font-semibold text-slate-900">{drive.companyName}</h2>
                  <span className="chip">{drive.status}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{new Date(drive.driveDate).toLocaleDateString()}</p>
                <p className="mt-3 text-slate-700">{drive.description || 'No description provided'}</p>
                <p className="mt-3 text-sm text-slate-600">Eligibility: {drive.eligibilityCriteria || 'As per company norms'}</p>
                <p className="mt-1 text-sm text-slate-600">Location: {drive.location || 'TBD'}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button className="btn-primary" type="button" onClick={() => registerDrive(drive._id)}>
                    Register
                  </button>
                  {drive.registrationLink ? (
                    <a className="btn-secondary" href={drive.registrationLink} target="_blank" rel="noreferrer">
                      Open Link
                    </a>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
