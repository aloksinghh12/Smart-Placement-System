import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const emptyCompany = { name: '', industry: '', location: '', website: '', description: '' }
const emptyJob = { title: '', description: '', skills: '', location: '', employmentType: 'Full-time', salary: '', deadline: '', company: '' }
const emptyDrive = { companyName: '', driveDate: '', eligibilityCriteria: '', description: '', registrationLink: '', location: '', status: 'Upcoming' }
const emptyAdmin = { name: '', email: '', password: '' }
const emptyAnnouncement = { title: '', description: '' }
const emptyInterview = { studentId: '', jobId: '', date: '', time: '', meetingLink: '' }

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState({ totals: {}, statusBreakdown: [] })
  const [monitoring, setMonitoring] = useState({ activeUsers: 0, apiHealth: 'unknown', dbStatus: {}, totalUploads: 0, recentErrors: [] })
  const [feedbackAnalytics, setFeedbackAnalytics] = useState({ totalFeedback: 0, interviewFeedback: 0, averageRating: '0.0', recentFeedback: [] })
  const [activityLogs, setActivityLogs] = useState([])
  const [students, setStudents] = useState([])
  const [companies, setCompanies] = useState([])
  const [jobs, setJobs] = useState([])
  const [drives, setDrives] = useState([])
  const [companyForm, setCompanyForm] = useState(emptyCompany)
  const [jobForm, setJobForm] = useState(emptyJob)
  const [editingJobId, setEditingJobId] = useState('')
  const [driveForm, setDriveForm] = useState(emptyDrive)
  const [editingDriveId, setEditingDriveId] = useState('')
  const [adminForm, setAdminForm] = useState(emptyAdmin)
  const [announcementForm, setAnnouncementForm] = useState(emptyAnnouncement)
  const [interviewForm, setInterviewForm] = useState(emptyInterview)
  const [announcements, setAnnouncements] = useState([])
  const [interviews, setInterviews] = useState([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const loadData = async () => {
    try {
      const [analyticsResponse, monitoringResponse, feedbackResponse, activityResponse, studentsResponse, companiesResponse, jobsResponse, drivesResponse, announcementsResponse, interviewsResponse] = await Promise.all([
        API.get('/admin/analytics'),
        API.get('/admin/monitoring'),
        API.get('/feedback/analytics'),
        API.get('/admin/activity'),
        API.get('/admin/students'),
        API.get('/admin/companies'),
        API.get('/jobs'),
        API.get('/drives'),
        API.get('/announcements'),
        API.get('/interview')
      ])

      setAnalytics(analyticsResponse.data)
  setMonitoring(monitoringResponse.data)
  setFeedbackAnalytics(feedbackResponse.data)
  setActivityLogs(activityResponse.data || [])
      setStudents(studentsResponse.data)
      setCompanies(companiesResponse.data)
      setJobs(jobsResponse.data || [])
      setDrives(drivesResponse.data || [])
      setAnnouncements(announcementsResponse.data || [])
      setInterviews(interviewsResponse.data || [])
      setJobForm((current) => ({ ...current, company: current.company || companiesResponse.data[0]?._id || '' }))
      setError('')
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'Unable to load admin dashboard')
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const addCompany = async () => {
    try {
      await API.post('/admin/company', companyForm)
      setCompanyForm(emptyCompany)
      setNotice('Company added successfully')
      setError('')
      await loadData()
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Unable to add company')
    }
  }

  const addJob = async () => {
    try {
      if (editingJobId) {
        await API.put(`/jobs/${editingJobId}`, { ...jobForm, jobType: jobForm.employmentType })
      } else {
        await API.post('/jobs', { ...jobForm, jobType: jobForm.employmentType })
      }
      setJobForm({ ...emptyJob, company: companies[0]?._id || '' })
      setEditingJobId('')
      setNotice(editingJobId ? 'Job updated successfully' : 'Job added successfully')
      setError('')
      await loadData()
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Unable to add job')
    }
  }

  const editJob = (job) => {
    setEditingJobId(job._id)
    setJobForm({
      title: job.title || '',
      description: job.description || '',
      skills: (job.skillsRequired || job.skills || []).join(', '),
      location: job.location || '',
      employmentType: job.jobType || job.employmentType || 'Full-time',
      salary: job.salary || '',
      deadline: job.deadline ? new Date(job.deadline).toISOString().slice(0, 10) : '',
      company: job.company?._id || ''
    })
  }

  const deleteJob = async (jobId) => {
    try {
      await API.delete(`/jobs/${jobId}`)
      setNotice('Job deleted successfully')
      await loadData()
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || 'Unable to delete job')
    }
  }

  const saveDrive = async () => {
    try {
      if (editingDriveId) {
        await API.put(`/drives/${editingDriveId}`, driveForm)
      } else {
        await API.post('/drives', driveForm)
      }
      setDriveForm(emptyDrive)
      setEditingDriveId('')
      setNotice(editingDriveId ? 'Drive updated successfully' : 'Drive created successfully')
      await loadData()
    } catch (driveError) {
      setError(driveError.response?.data?.message || 'Unable to save drive')
    }
  }

  const editDrive = (drive) => {
    setEditingDriveId(drive._id)
    setDriveForm({
      companyName: drive.companyName || '',
      driveDate: drive.driveDate ? new Date(drive.driveDate).toISOString().slice(0, 10) : '',
      eligibilityCriteria: drive.eligibilityCriteria || '',
      description: drive.description || '',
      registrationLink: drive.registrationLink || '',
      location: drive.location || '',
      status: drive.status || 'Upcoming'
    })
  }

  const deleteDrive = async (driveId) => {
    try {
      await API.delete(`/drives/${driveId}`)
      setNotice('Drive deleted successfully')
      await loadData()
    } catch (driveError) {
      setError(driveError.response?.data?.message || 'Unable to delete drive')
    }
  }

  const createAdmin = async () => {
    try {
      await API.post('/admin/create-admin', adminForm)
      setAdminForm(emptyAdmin)
      setNotice('Admin created successfully')
      setError('')
      await loadData()
    } catch (adminError) {
      setError(adminError.response?.data?.message || 'Unable to create admin')
    }
  }

  const createAnnouncement = async () => {
    try {
      await API.post('/announcements', announcementForm)
      setAnnouncementForm(emptyAnnouncement)
      setNotice('Announcement posted successfully')
      await loadData()
    } catch (announcementError) {
      setError(announcementError.response?.data?.message || 'Unable to post announcement')
    }
  }

  const createInterview = async () => {
    try {
      await API.post('/interview', interviewForm)
      setInterviewForm(emptyInterview)
      setNotice('Interview scheduled successfully')
      await loadData()
    } catch (interviewError) {
      setError(interviewError.response?.data?.message || 'Unable to schedule interview')
    }
  }

  const exportPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text('Placement Report', 14, 20)
    doc.setFontSize(12)
    doc.text(`Students: ${analytics.totals?.studentCount || 0}`, 14, 35)
    doc.text(`Companies: ${analytics.totals?.companyCount || 0}`, 14, 43)
    doc.text(`Jobs: ${analytics.totals?.jobCount || 0}`, 14, 51)
    doc.text(`Applications: ${analytics.totals?.applicationCount || 0}`, 14, 59)
    doc.save('placement-report.pdf')
  }

  const exportExcel = () => {
    const rows = [
      { Metric: 'Students', Value: analytics.totals?.studentCount || 0 },
      { Metric: 'Companies', Value: analytics.totals?.companyCount || 0 },
      { Metric: 'Jobs', Value: analytics.totals?.jobCount || 0 },
      { Metric: 'Applications', Value: analytics.totals?.applicationCount || 0 },
      { Metric: 'Users', Value: analytics.totals?.userCount || 0 }
    ]
    const sheet = XLSX.utils.json_to_sheet(rows)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, sheet, 'Report')
    XLSX.writeFile(workbook, 'placement-report.xlsx')
  }

  const chartData = analytics.statusBreakdown?.length
    ? analytics.statusBreakdown
    : [
        { name: 'Pending', value: 0 },
        { name: 'Shortlisted', value: 0 },
        { name: 'Interview', value: 0 },
        { name: 'Selected', value: 0 },
        { name: 'Rejected', value: 0 }
      ]

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="min-w-0 flex-1 space-y-6">
          <div className="glass-panel p-6">
            <p className="label">Admin dashboard</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Placement analytics and management</h1>
            {notice ? <p className="mt-3 text-sm text-teal-700">{notice}</p> : null}
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
            <div className="mt-4 flex flex-wrap gap-3">
              <button className="btn-secondary" type="button" onClick={exportPdf}>
                Export PDF
              </button>
              <button className="btn-secondary" type="button" onClick={exportExcel}>
                Export Excel
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[
              ['Students', analytics.totals?.studentCount || 0],
              ['Companies', analytics.totals?.companyCount || 0],
              ['Jobs', analytics.totals?.jobCount || 0],
              ['Applications', analytics.totals?.applicationCount || 0],
              ['Users', analytics.totals?.userCount || 0]
            ].map(([label, value]) => (
              <div key={label} className="glass-panel p-5">
                <p className="text-sm text-slate-500">{label}</p>
                <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="glass-panel p-6">
              <h2 className="text-xl font-semibold text-slate-900">Application status chart</h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 16 }} />
                    <Bar dataKey="value" radius={[12, 12, 0, 0]}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={['#1a365d', '#c09230', '#334155', '#64748b', '#94a3b8'][index % 5]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="glass-panel p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-slate-900">Manage applications</h2>
                <Link to="/admin/applications" className="btn-secondary">
                  Open table
                </Link>
              </div>
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Review student applications, shortlist candidates, and track interviews from one control panel.
              </div>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Add company</h2>
              <input className="input-field" placeholder="Company name" value={companyForm.name} onChange={(e) => setCompanyForm({ ...companyForm, name: e.target.value })} />
              <input className="input-field" placeholder="Industry" value={companyForm.industry} onChange={(e) => setCompanyForm({ ...companyForm, industry: e.target.value })} />
              <input className="input-field" placeholder="Location" value={companyForm.location} onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })} />
              <input className="input-field" placeholder="Website" value={companyForm.website} onChange={(e) => setCompanyForm({ ...companyForm, website: e.target.value })} />
              <textarea className="input-field min-h-28" placeholder="Description" value={companyForm.description} onChange={(e) => setCompanyForm({ ...companyForm, description: e.target.value })} />
              <button className="btn-primary" type="button" onClick={addCompany}>
                Save Company
              </button>
            </div>

            <div className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Add job posting</h2>
              <input className="input-field" placeholder="Title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} />
              <textarea className="input-field min-h-28" placeholder="Description" value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} />
              <input className="input-field" placeholder="Skills (comma separated)" value={jobForm.skills} onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })} />
              <div className="grid gap-3 md:grid-cols-2">
                <input className="input-field" placeholder="Location" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} />
                <input className="input-field" placeholder="Salary" value={jobForm.salary} onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })} />
                <input className="input-field" placeholder="Deadline (YYYY-MM-DD)" value={jobForm.deadline} onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })} />
                <select className="input-field" value={jobForm.employmentType} onChange={(e) => setJobForm({ ...jobForm, employmentType: e.target.value })}>
                  <option>Full-time</option>
                  <option>Internship</option>
                  <option>Part-time</option>
                </select>
              </div>
              <select className="input-field" value={jobForm.company} onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}>
                <option value="">Select company</option>
                {companies.map((company) => (
                  <option key={company._id} value={company._id}>
                    {company.name}
                  </option>
                ))}
              </select>
              <button className="btn-primary" type="button" onClick={addJob}>
                {editingJobId ? 'Update Job' : 'Save Job'}
              </button>
            </div>
          </div>

          <div className="glass-panel p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-slate-900">Manage jobs</h2>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm text-slate-700">
                <thead className="text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Title</th>
                    <th className="py-3 pr-4">Company</th>
                    <th className="py-3 pr-4">Type</th>
                    <th className="py-3 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job._id} className="border-t border-slate-200">
                      <td className="py-3 pr-4 text-slate-900">{job.title}</td>
                      <td className="py-3 pr-4">{job.company?.name || 'N/A'}</td>
                      <td className="py-3 pr-4">{job.jobType || job.employmentType || 'N/A'}</td>
                      <td className="py-3 pr-4">
                        <div className="flex gap-2">
                          <button className="btn-secondary" type="button" onClick={() => editJob(job)}>
                            Edit
                          </button>
                          <button className="btn-secondary" type="button" onClick={() => deleteJob(job._id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Placement drives</h2>
              <input className="input-field" placeholder="Company name" value={driveForm.companyName} onChange={(e) => setDriveForm({ ...driveForm, companyName: e.target.value })} />
              <input className="input-field" placeholder="Drive date" type="date" value={driveForm.driveDate} onChange={(e) => setDriveForm({ ...driveForm, driveDate: e.target.value })} />
              <input className="input-field" placeholder="Eligibility criteria" value={driveForm.eligibilityCriteria} onChange={(e) => setDriveForm({ ...driveForm, eligibilityCriteria: e.target.value })} />
              <textarea className="input-field min-h-28" placeholder="Description" value={driveForm.description} onChange={(e) => setDriveForm({ ...driveForm, description: e.target.value })} />
              <input className="input-field" placeholder="Registration link" value={driveForm.registrationLink} onChange={(e) => setDriveForm({ ...driveForm, registrationLink: e.target.value })} />
              <input className="input-field" placeholder="Location" value={driveForm.location} onChange={(e) => setDriveForm({ ...driveForm, location: e.target.value })} />
              <select className="input-field" value={driveForm.status} onChange={(e) => setDriveForm({ ...driveForm, status: e.target.value })}>
                <option>Upcoming</option>
                <option>Open</option>
                <option>Closed</option>
                <option>Completed</option>
              </select>
              <button className="btn-primary" type="button" onClick={saveDrive}>
                {editingDriveId ? 'Update Drive' : 'Save Drive'}
              </button>
            </div>

            <div className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Create admin user</h2>
              <input className="input-field" placeholder="Admin name" value={adminForm.name} onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })} />
              <input className="input-field" placeholder="Admin email" type="email" value={adminForm.email} onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })} />
              <input className="input-field" placeholder="Admin password" type="password" value={adminForm.password} onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })} />
              <button className="btn-primary" type="button" onClick={createAdmin}>
                Create Admin
              </button>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Post announcement</h2>
              <input className="input-field" placeholder="Title" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })} />
              <textarea className="input-field min-h-28" placeholder="Description" value={announcementForm.description} onChange={(e) => setAnnouncementForm({ ...announcementForm, description: e.target.value })} />
              <button className="btn-primary" type="button" onClick={createAnnouncement}>Post Announcement</button>
            </div>

            <div className="glass-panel space-y-4 p-6">
              <h2 className="text-xl font-semibold text-slate-900">Schedule interview</h2>
              <input className="input-field" placeholder="Student ID" value={interviewForm.studentId} onChange={(e) => setInterviewForm({ ...interviewForm, studentId: e.target.value })} />
              <input className="input-field" placeholder="Job ID" value={interviewForm.jobId} onChange={(e) => setInterviewForm({ ...interviewForm, jobId: e.target.value })} />
              <div className="grid gap-3 md:grid-cols-2">
                <input className="input-field" type="date" value={interviewForm.date} onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })} />
                <input className="input-field" placeholder="Time" value={interviewForm.time} onChange={(e) => setInterviewForm({ ...interviewForm, time: e.target.value })} />
              </div>
              <input className="input-field" placeholder="Meeting link" value={interviewForm.meetingLink} onChange={(e) => setInterviewForm({ ...interviewForm, meetingLink: e.target.value })} />
              <button className="btn-primary" type="button" onClick={createInterview}>Schedule Interview</button>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="glass-panel p-6">
              <h2 className="text-xl font-semibold text-slate-900">Announcements</h2>
              <div className="mt-4 space-y-3">
                {announcements.map((item) => (
                  <div key={item._id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel p-6">
              <h2 className="text-xl font-semibold text-slate-900">Interview schedules</h2>
              <div className="mt-4 space-y-3">
                {interviews.map((item) => (
                  <div key={item._id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-semibold text-slate-900">{item.jobId?.title || 'Interview'}</p>
                    <p className="mt-1 text-sm text-slate-600">{new Date(item.date).toLocaleDateString()} · {item.time}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.meetingLink || 'Meeting link pending'}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-slate-900">Manage drives</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm text-slate-700">
                <thead className="text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Company</th>
                    <th className="py-3 pr-4">Drive Date</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {drives.map((drive) => (
                    <tr key={drive._id} className="border-t border-slate-200">
                      <td className="py-3 pr-4 text-slate-900">{drive.companyName}</td>
                      <td className="py-3 pr-4">{new Date(drive.driveDate).toLocaleDateString()}</td>
                      <td className="py-3 pr-4">{drive.status}</td>
                      <td className="py-3 pr-4">
                        <div className="flex gap-2">
                          <button className="btn-secondary" type="button" onClick={() => editDrive(drive)}>
                            Edit
                          </button>
                          <button className="btn-secondary" type="button" onClick={() => deleteDrive(drive._id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="glass-panel p-6">
              <h2 className="text-xl font-semibold text-slate-900">System monitoring</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Active users</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{monitoring.activeUsers || 0}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">API health</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{monitoring.apiHealth || 'unknown'}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">DB status</p>
                  <p className="mt-2 text-lg font-semibold text-slate-900">{monitoring.dbStatus?.label || 'unknown'}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total uploads</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{monitoring.totalUploads || 0}</p>
                </div>
              </div>
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                Security remains enforced through JWT cookies, rate limiting, role checks, and upload validation.
              </div>
              <div className="mt-4 space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-[#1a365d]">Recent errors</h3>
                {monitoring.recentErrors?.length ? (
                  monitoring.recentErrors.map((item, index) => (
                    <div key={`${item.createdAt}-${index}`} className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                      <p className="font-semibold">{item.source}</p>
                      <p className="mt-1">{item.message}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No recent server errors.</p>
                )}
              </div>
            </div>

            <div className="glass-panel p-6">
              <h2 className="text-xl font-semibold text-slate-900">Interview feedback analytics</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total feedback</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{feedbackAnalytics.totalFeedback || 0}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Interview feedback</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{feedbackAnalytics.interviewFeedback || 0}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Average rating</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{feedbackAnalytics.averageRating || '0.0'}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Recent entries</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">{feedbackAnalytics.recentFeedback?.length || 0}</p>
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {feedbackAnalytics.recentFeedback?.length ? (
                  feedbackAnalytics.recentFeedback.map((entry) => (
                    <article key={entry.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="font-semibold text-slate-900">{entry.studentName}</p>
                        <span className="chip">{entry.feedbackType}</span>
                      </div>
                      <p className="mt-2">{entry.companyName} · Rating {entry.rating}/5</p>
                      <p className="mt-1">{entry.recommendation || 'No recommendation provided'}</p>
                    </article>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No feedback submissions yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-slate-900">Students</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm text-slate-700">
                <thead className="text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Name</th>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Skills</th>
                    <th className="py-3 pr-4">Resume</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student._id} className="border-t border-slate-200">
                      <td className="py-3 pr-4 text-slate-900">{student.userId?.name}</td>
                      <td className="py-3 pr-4">{student.userId?.email}</td>
                      <td className="py-3 pr-4">{(student.skills || []).join(', ') || '—'}</td>
                      <td className="py-3 pr-4">{student.resume ? 'Uploaded' : 'Pending'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-slate-900">Audit logs</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full text-left text-sm text-slate-700">
                <thead className="text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Actor</th>
                    <th className="py-3 pr-4">Action</th>
                    <th className="py-3 pr-4">Entity</th>
                    <th className="py-3 pr-4">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {activityLogs.map((log) => (
                    <tr key={log._id} className="border-t border-slate-200">
                      <td className="py-3 pr-4 text-slate-900">{log.actorId?.name || 'Unknown'}</td>
                      <td className="py-3 pr-4">{log.action}</td>
                      <td className="py-3 pr-4">{log.entityType || '—'}</td>
                      <td className="py-3 pr-4">{new Date(log.createdAt).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}