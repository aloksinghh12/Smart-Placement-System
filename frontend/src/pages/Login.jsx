import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [roleHint, setRoleHint] = useState('student')
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMessage, setForgotMessage] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    try {
      setLoading(true)

      const response = await API.post('/auth/login', { email, password, role: roleHint })

      if (!response.data?.user) {
        throw new Error('Unexpected login response')
      }

      login(response.data, rememberMe)
      setSuccess(response.data?.message || 'Login successful')
      navigate(response.data.user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to login. Check your email and password and try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async (event) => {
    event?.preventDefault?.()
    setForgotMessage('')

    try {
      const response = await API.post('/auth/forgot-password', { email: forgotEmail })
      setForgotMessage(response.data.message)
    } catch (err) {
      setForgotMessage(err.response?.data?.message || 'Unable to process request')
    }
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-7xl place-items-center px-4 py-12 sm:px-6 lg:px-8 bg-slate-50">
      <section className="grid w-full gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel brand-hero overflow-hidden p-8 sm:p-10">
          <p className="label">Smart Placement</p>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
            Build a sharper placement pipeline.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Manage student profiles, job applications, company onboarding, and placement analytics from one system.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-700">
            <span className="chip">JWT Auth</span>
            <span className="chip">Resume Uploads</span>
            <span className="chip">Job Tracking</span>
            <span className="chip">Admin Analytics</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass-panel space-y-5 p-8 sm:p-10">
          <div>
            <p className="label">Welcome back</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Login</h2>
          </div>

          <label className="block text-sm text-slate-700">
            Login as
            <select value={roleHint} onChange={(e) => setRoleHint(e.target.value)} className="input-field mt-2">
              <option value="student">Student</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <label className="block text-sm text-slate-700">
            Email
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="input-field mt-2" placeholder="student@example.com" />
          </label>

          <label className="block text-sm text-slate-700">
            Password
            <div className="relative mt-2">
              <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} className="input-field pr-16" placeholder="Enter your password" autoComplete="current-password" />
              <button
                type="button"
                className="absolute inset-y-0 right-3 my-auto rounded-full px-2 text-slate-500 hover:text-slate-900"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </label>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-[#1a365d] focus:ring-[#1a365d]" />
            Remember me
          </label>

          {error ? <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}

          {success ? <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</p> : null}

          <button className="btn-primary w-full" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : `Login to ${roleHint === 'admin' ? 'Admin Portal' : 'Student Portal'}`}
          </button>

          <div className="space-y-2">
            <label className="block text-sm text-slate-700">
              Forgot password email
              <input value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} type="email" className="input-field mt-2" placeholder="you@example.com" />
            </label>
            <button className="btn-secondary w-full" type="button" onClick={handleForgotPassword}>
              Forgot Password
            </button>
            {forgotMessage ? <p className="text-sm text-slate-600">{forgotMessage}</p> : null}
          </div>

          <p className="text-sm text-slate-600">
            New student?{' '}
            <Link to="/register" className="font-semibold text-[#1a365d] hover:text-[#274b7b]">
              Create an account
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}