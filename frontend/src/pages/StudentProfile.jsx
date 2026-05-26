import { useEffect, useState } from 'react'
import API from '../services/api'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

const emptyEducation = { institution: '', degree: '', year: '', percentage: '' }

export default function StudentProfile() {
  const [form, setForm] = useState({
    name: '',
    headline: '',
    phone: '',
    college: '',
    branch: '',
    about: '',
    skills: '',
    linkedin: '',
    github: '',
    education: [emptyEducation]
  })
  const [resume, setResume] = useState(null)
  const [profileImage, setProfileImage] = useState(null)
  const [profilePreview, setProfilePreview] = useState('')
  const [parsedResume, setParsedResume] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await API.get('/user/profile')
        if (response.data) {
          setForm({
            name: response.data.name || '',
            headline: response.data.headline || '',
            phone: response.data.phone || '',
            college: response.data.college || '',
            branch: response.data.branch || '',
            cgpa: response.data.cgpa || '',
            backlogs: response.data.backlogs || 0,
            about: response.data.about || '',
            skills: (response.data.skills || []).join(', '),
            linkedin: response.data.linkedin || '',
            github: response.data.github || '',
            education: response.data.education?.length ? response.data.education : [emptyEducation]
          })
          setProfilePreview(response.data.profilePicture || '')
        }
      } catch (loadError) {
        setError(loadError.response?.data?.message || 'Unable to load profile')
      }
    }

    loadProfile()
  }, [])

  const updateEducation = (index, key, value) => {
    setForm((current) => {
      const next = [...current.education]
      next[index] = { ...next[index], [key]: value }
      return { ...current, education: next }
    })
  }

  const addEducationRow = () => setForm((current) => ({ ...current, education: [...current.education, emptyEducation] }))

  const removeEducationRow = (index) =>
    setForm((current) => ({
      ...current,
      education: current.education.length === 1 ? [emptyEducation] : current.education.filter((_, itemIndex) => itemIndex !== index)
    }))

  const saveProfile = async () => {
    try {
      await API.put('/student/profile', {
        name: form.name,
        ...form,
        skills: form.skills,
        education: JSON.stringify(form.education.filter((row) => row.institution || row.degree || row.year || row.percentage))
      })
      await API.put('/user/profile', {
        name: form.name,
        phone: form.phone,
        college: form.college,
        branch: form.branch,
        cgpa: form.cgpa,
        backlogs: form.backlogs,
        skills: form.skills,
        headline: form.headline,
        about: form.about,
        linkedin: form.linkedin,
        github: form.github,
        education: JSON.stringify(form.education.filter((row) => row.institution || row.degree || row.year || row.percentage))
      })
      setError('')
      setMessage('Profile saved successfully')
    } catch (saveError) {
      setError(saveError.response?.data?.message || 'Unable to save profile')
      setMessage('')
    }
  }

  const uploadProfileImage = async () => {
    try {
      const formData = new FormData()
      formData.append('profileImage', profileImage)
      const response = await API.post('/user/profile-image', formData)
      setProfilePreview(response.data.profilePicture || '')
      setError('')
      setMessage('Profile image uploaded successfully')
    } catch (uploadError) {
      setError(uploadError.response?.data?.message || 'Unable to upload profile image')
      setMessage('')
    }
  }

  const uploadResume = async () => {
    try {
      const formData = new FormData()
      formData.append('resume', resume)
      const response = await API.post('/resume/upload', formData)
      setParsedResume(response.data.parsed || null)
      setError('')
      setMessage('Resume uploaded successfully')
    } catch (uploadError) {
      setError(uploadError.response?.data?.message || 'Unable to upload resume')
      setMessage('')
    }
  }

  const parseResume = async () => {
    try {
      const response = await API.get('/resume/parse')
      setParsedResume(response.data.parsed || null)
      setMessage('Resume parsed successfully')
      setError('')
    } catch (parseError) {
      setError(parseError.response?.data?.message || 'Unable to parse resume')
      setMessage('')
    }
  }

  return (
    <div className="page-shell">
      <Navbar />
      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <Sidebar />
        <section className="flex-1 space-y-6">
          <div className="section-card">
            <p className="label">Student profile</p>
            <h1 className="mt-2 text-[clamp(1.75rem,2.4vw,2.5rem)] font-semibold text-slate-900">Build a strong placement profile</h1>
            <p className="mt-3 max-w-3xl text-slate-600">Keep your education, resume, and contact details up to date so recruiters see a complete profile.</p>
            {message ? <p className="mt-3 text-sm text-teal-700">{message}</p> : null}
            {error ? <p className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
          </div>

          <div className="glass-panel space-y-5 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Personal details</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <input className="input-field" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input-field" placeholder="Headline" value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} />
              <input className="input-field" placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <input className="input-field" placeholder="College" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
              <input className="input-field" placeholder="Branch" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} />
              <input className="input-field" placeholder="CGPA" value={form.cgpa || ''} onChange={(e) => setForm({ ...form, cgpa: e.target.value })} />
              <input className="input-field" placeholder="Backlogs" type="number" value={form.backlogs || 0} onChange={(e) => setForm({ ...form, backlogs: e.target.value })} />
              <input className="input-field" placeholder="LinkedIn profile" value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
              <input className="input-field" placeholder="GitHub profile" value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} />
            </div>

            <textarea className="input-field min-h-28" placeholder="About you" value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} />
            <input className="input-field" placeholder="Skills, separated by commas" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} />

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-slate-900">Education</h2>
                <button type="button" className="btn-secondary" onClick={addEducationRow}>
                  Add row
                </button>
              </div>
              {form.education.map((row, index) => (
                <div key={index} className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-4">
                  <input className="input-field" placeholder="Institution" value={row.institution} onChange={(e) => updateEducation(index, 'institution', e.target.value)} />
                  <input className="input-field" placeholder="Degree" value={row.degree} onChange={(e) => updateEducation(index, 'degree', e.target.value)} />
                  <input className="input-field" placeholder="Year" value={row.year} onChange={(e) => updateEducation(index, 'year', e.target.value)} />
                  <div className="flex gap-3">
                    <input className="input-field flex-1" placeholder="Percentage" value={row.percentage} onChange={(e) => updateEducation(index, 'percentage', e.target.value)} />
                    <button type="button" className="btn-secondary" onClick={() => removeEducationRow(index)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn-primary" onClick={saveProfile}>
                Save Profile
              </button>
            </div>
          </div>

          <div className="glass-panel space-y-4 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Resume</h2>
            <input type="file" className="text-sm text-slate-600" onChange={(event) => setResume(event.target.files?.[0] || null)} />
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn-primary" onClick={uploadResume}>
                Upload + Parse Resume
              </button>
              <button type="button" className="btn-secondary" onClick={parseResume}>
                Parse Existing Resume
              </button>
            </div>
            {parsedResume ? (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">Parsed resume insights</p>
                <p className="mt-2">Skills: {(parsedResume.skills || []).join(', ') || 'None found'}</p>
                <p>CGPA: {parsedResume.cgpa || 'N/A'}</p>
                <p>Emails: {(parsedResume.emails || []).join(', ') || 'N/A'}</p>
                <p>Phones: {(parsedResume.phones || []).join(', ') || 'N/A'}</p>
              </div>
            ) : <p className="text-sm text-slate-500">Upload a resume to see parsed insights here.</p>}
          </div>

          <div className="glass-panel space-y-4 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Profile image</h2>
            {profilePreview ? <img src={profilePreview} alt="Profile" className="h-24 w-24 rounded-2xl object-cover" /> : null}
            <input type="file" className="text-sm text-slate-600" onChange={(event) => setProfileImage(event.target.files?.[0] || null)} />
            <button type="button" className="btn-primary px-4 py-2" onClick={uploadProfileImage}>
              Upload Profile Image
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}