import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [college, setCollege] = useState('')
  const [branch, setBranch] = useState('')
  const [skills, setSkills] = useState('')
  const [phone, setPhone] = useState('')
  const [profilePicture, setProfilePicture] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useAuth()

  const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!passwordPattern.test(password)) {
      setError('Password must be 8+ characters and include uppercase, lowercase, number, and special character')
      return
    }

    try {
      const response = await API.post('/auth/register', { name, email, password, college, branch, skills, phone, profilePicture })
      login(response.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to register')
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-7xl place-items-center px-4 py-12 sm:px-6 lg:px-8 bg-slate-50">
      <form onSubmit={handleSubmit} className="glass-panel w-full max-w-xl space-y-5 p-8 sm:p-10">
        <div>
          <p className="label">Student registration</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Create your account</h1>
        </div>

        <label className="block text-sm text-slate-700">
          Full name
          <input value={name} onChange={(e) => setName(e.target.value)} className="input-field mt-2" />
        </label>

        <label className="block text-sm text-slate-700">
          Email
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="input-field mt-2" />
        </label>

        <label className="block text-sm text-slate-700">
          Password
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" className="input-field mt-2" />
        </label>

        <label className="block text-sm text-slate-700">
          College
          <input value={college} onChange={(e) => setCollege(e.target.value)} className="input-field mt-2" />
        </label>

        <label className="block text-sm text-slate-700">
          Branch
          <input value={branch} onChange={(e) => setBranch(e.target.value)} className="input-field mt-2" />
        </label>

        <label className="block text-sm text-slate-700">
          Skills (comma separated)
          <input value={skills} onChange={(e) => setSkills(e.target.value)} className="input-field mt-2" />
        </label>

        <label className="block text-sm text-slate-700">
          Phone number
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field mt-2" />
        </label>

        <label className="block text-sm text-slate-700">
          Profile image URL (optional)
          <input value={profilePicture} onChange={(e) => setProfilePicture(e.target.value)} className="input-field mt-2" />
        </label>

        {error ? <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}

        <button className="btn-primary w-full" type="submit">
          Register
        </button>

        <p className="text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-700 hover:text-blue-800">
            Login here
          </Link>
        </p>
      </form>
    </main>
  )
}