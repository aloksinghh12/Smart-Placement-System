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

  const validateLoginForm = () => {
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setError('Email is required')
      return false
    }

    if (!/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(trimmedEmail)) {
      setError('Enter a valid email address')
      return false
    }

    if (!password.trim()) {
      setError('Password is required')
      return false
    }

    return true
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!validateLoginForm()) {
      return
    }

    try {
      setLoading(true)

      const response = await API.post('/auth/login', { email: email.trim(), password, role: roleHint })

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

    if (!/^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(forgotEmail.trim())) {
      setForgotMessage('Enter a valid email address')
      return
    }

    try {
      const response = await API.post('/auth/forgot-password', { email: forgotEmail.trim() })
      setForgotMessage(response.data.message)
    } catch (err) {
      setForgotMessage(err.response?.data?.message || 'Unable to process request')
    }
  }

  return (
    <main className="login-shell">
      <section className="login-grid">
        <div className="login-hero">
          <p className="login-hero-kicker">Smart Placement</p>
          <h1 className="mt-4 login-hero-title">
            Build a sharper
            <br />
            placement
            <br />
            pipeline.
          </h1>
          <p className="mt-5 login-hero-copy">
            Manage student profiles, applications, company onboarding and placement analytics from one system.
          </p>
          <div className="mt-8 login-pills">
            <span className="login-pill">JWT Auth</span>
            <span className="login-pill">Resume Uploads</span>
            <span className="login-pill">Job Tracking</span>
            <span className="login-pill">Admin Analytics</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="login-card">
          <div className="login-card-inner">
            <div>
              <p className="login-hero-kicker text-[0.68rem] text-[#cbd5e1]">Welcome back</p>
              <h2 className="mt-3 login-heading">Login</h2>
              <p className="mt-2 login-subheading">Access your student or admin workspace with a secure session.</p>
            </div>

            <label className="login-field-label">
              Login role
              <select value={roleHint} onChange={(e) => setRoleHint(e.target.value)} className="input-field mt-2 bg-[rgba(255,255,255,0.04)] text-slate-100" aria-label="Select account type">
                <option value="student">Student</option>
                <option value="admin">Admin</option>
              </select>
            </label>

            <label className="login-field-label">
              Email
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" className="input-field mt-2 bg-[rgba(255,255,255,0.04)] text-slate-100 placeholder:text-slate-400" placeholder="student@example.com" required autoComplete="email" />
            </label>

            <label className="login-field-label">
              Password
              <div className="relative mt-2">
                <input value={password} onChange={(e) => setPassword(e.target.value)} type={showPassword ? 'text' : 'password'} className="input-field pr-16 bg-[rgba(255,255,255,0.04)] text-slate-100 placeholder:text-slate-400" placeholder="Enter your password" autoComplete="current-password" required />
                <button
                  type="button"
                  className="absolute inset-y-0 right-3 my-auto rounded-full px-2 text-slate-300 hover:text-white"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-4">
              <label className="flex items-center gap-2 text-sm text-slate-200">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 rounded border-slate-500 bg-slate-800 text-[color:var(--brand-primary)] focus:ring-[color:var(--brand-primary)]" />
                Remember me
              </label>
              <button className="text-sm font-semibold text-[color:var(--brand-accent)] hover:text-white" type="button" onClick={handleForgotPassword}>
                Forgot password?
              </button>
            </div>

            <div className="space-y-2">
              <label className="login-support-text block">
                Forgot password email
                <input value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} type="email" className="input-field mt-2 bg-[rgba(255,255,255,0.04)] text-slate-100 placeholder:text-slate-400" placeholder="you@example.com" />
              </label>
              {forgotMessage ? <p className="text-sm text-slate-300">{forgotMessage}</p> : null}
            </div>

            {error ? <p className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}

            {success ? <p className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">{success}</p> : null}

            <button className="login-split-button w-full" type="submit" disabled={loading}>
              {loading ? 'Logging in...' : `Login to ${roleHint === 'admin' ? 'Admin Portal' : 'Student Portal'}`}
            </button>

            <p className="text-sm text-slate-300">
              New student?{' '}
              <Link to="/register" className="font-semibold login-link">
                Create an account
              </Link>
            </p>
          </div>
        </form>
      </section>
    </main>
  )
}