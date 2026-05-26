import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'

const passwordRules = [
  { key: 'length', label: 'Minimum 8 characters', test: (value) => value.length >= 8 },
  { key: 'upper', label: 'One uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { key: 'lower', label: 'One lowercase letter', test: (value) => /[a-z]/.test(value) },
  { key: 'number', label: 'One number', test: (value) => /\d/.test(value) },
  { key: 'special', label: 'One special character', test: (value) => /[^A-Za-z0-9]/.test(value) }
]

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [college, setCollege] = useState('')
  const [branch, setBranch] = useState('')
  const [skills, setSkills] = useState('')
  const [phone, setPhone] = useState('')
  const [profileImage, setProfileImage] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const passwordStatus = passwordRules.map((rule) => ({ ...rule, valid: rule.test(password) }))
  const passwordScore = passwordStatus.filter((rule) => rule.valid).length
  const passwordStrength = passwordScore <= 2 ? 'Weak' : passwordScore <= 4 ? 'Medium' : 'Strong'
  const emailPattern = /^[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}$/

  const validateForm = () => {
    const nextErrors = {}
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    const trimmedCollege = college.trim()
    const trimmedBranch = branch.trim()
    const trimmedSkills = skills.trim()

    if (!trimmedName) nextErrors.name = 'Full name is required'
    if (!trimmedEmail) nextErrors.email = 'Email is required'
    else if (!emailPattern.test(trimmedEmail)) nextErrors.email = 'Enter a valid email'
    if (!password.trim()) nextErrors.password = 'Password is required'
    if (!trimmedCollege) nextErrors.college = 'College name is required'
    if (!trimmedBranch) nextErrors.branch = 'Branch is required'
    if (!trimmedSkills) nextErrors.skills = 'Skills are required'

    const failedPasswordRule = passwordRules.find((rule) => !rule.test(password))
    if (password.trim() && failedPasswordRule) {
      nextErrors.password = 'Password must include uppercase, lowercase, number, special character, and be at least 8 characters'
    }

    setFieldErrors(nextErrors)
    return nextErrors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const nextErrors = validateForm()
    if (Object.keys(nextErrors).length > 0) {
      setError(Object.values(nextErrors)[0])
      return
    }

    try {
      setLoading(true)

      const response = await API.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        college: college.trim(),
        branch: branch.trim(),
        skills: skills.trim(),
        phone: phone.trim(),
        profileImage: profileImage.trim(),
        profilePicture: profileImage.trim()
      })

      if (!response.data?.user) {
        throw new Error('Unexpected registration response')
      }

      login(response.data)
      setSuccess(response.data?.message || 'Registration successful')
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to register')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-shell grid min-h-screen place-items-center px-4 py-8 sm:px-6 lg:px-8">
      <form onSubmit={handleSubmit} className="page-section w-full max-w-xl space-y-5">
        <div>
          <p className="label">Student registration</p>
          <h1 className="page-title mt-2 text-3xl font-bold">Create your account</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--brand-muted)' }}>* Required</p>
        </div>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          Full name *
          <input name="name" value={name} onChange={(e) => setName(e.target.value)} onBlur={validateForm} className="input-field mt-2" aria-invalid={Boolean(fieldErrors.name)} required autoComplete="name" />
          {fieldErrors.name ? <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p> : null}
        </label>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          Email *
          <input name="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={validateForm} type="email" className="input-field mt-2" aria-invalid={Boolean(fieldErrors.email)} required autoComplete="email" />
          {fieldErrors.email ? <p className="mt-1 text-xs text-rose-600">{fieldErrors.email}</p> : null}
        </label>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          Password *
          <div className="relative mt-2">
            <input name="password" value={password} onChange={(e) => setPassword(e.target.value)} onBlur={validateForm} type={showPassword ? 'text' : 'password'} className="input-field pr-16" aria-invalid={Boolean(fieldErrors.password)} autoComplete="new-password" required aria-describedby="password-requirements" />
            <button
              type="button"
              className="absolute inset-y-0 right-2 my-auto rounded-full px-2.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
              onClick={() => setShowPassword((current) => !current)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {fieldErrors.password ? <p className="mt-1 text-xs text-rose-600">{fieldErrors.password}</p> : null}
        </label>

        <div id="password-requirements" className="surface-card-compact p-3 sm:p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold" style={{ color: 'var(--brand-text)' }}>Password requirements</p>
            <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--brand-muted)' }}>{passwordStrength}</p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {passwordStatus.map((rule) => (
              <div key={rule.key} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm ${rule.valid ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-white text-slate-600'}`}>
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border text-[10px] font-bold" aria-hidden="true">
                  {rule.valid ? '✓' : '✕'}
                </span>
                <span>{rule.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <div className="h-2 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
              <div className={`h-full transition-all ${passwordStrength === 'Weak' ? 'w-1/3 bg-rose-500' : passwordStrength === 'Medium' ? 'w-2/3 bg-amber-500' : 'w-full bg-emerald-600'}`} />
            </div>
          </div>
        </div>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          College Name *
          <input name="college" value={college} onChange={(e) => setCollege(e.target.value)} onBlur={validateForm} className="input-field mt-2" aria-invalid={Boolean(fieldErrors.college)} required autoComplete="organization" />
          {fieldErrors.college ? <p className="mt-1 text-xs text-rose-600">{fieldErrors.college}</p> : null}
        </label>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          Branch *
          <input name="branch" value={branch} onChange={(e) => setBranch(e.target.value)} onBlur={validateForm} className="input-field mt-2" aria-invalid={Boolean(fieldErrors.branch)} required />
          {fieldErrors.branch ? <p className="mt-1 text-xs text-rose-600">{fieldErrors.branch}</p> : null}
        </label>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          Skills *
          <input name="skills" value={skills} onChange={(e) => setSkills(e.target.value)} onBlur={validateForm} className="input-field mt-2" aria-invalid={Boolean(fieldErrors.skills)} placeholder="JavaScript, React, SQL" required />
          {fieldErrors.skills ? <p className="mt-1 text-xs text-rose-600">{fieldErrors.skills}</p> : <p className="mt-1 text-xs text-slate-500">Comma separated skills</p>}
        </label>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          Phone
          <input name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field mt-2" inputMode="tel" autoComplete="tel" />
          <p className="mt-1 text-xs text-slate-500">Optional</p>
        </label>

        <label className="block text-sm" style={{ color: 'var(--brand-text)' }}>
          Profile image URL
          <input name="profileImage" value={profileImage} onChange={(e) => setProfileImage(e.target.value)} className="input-field mt-2" type="url" autoComplete="url" />
          <p className="mt-1 text-xs text-slate-500">Optional</p>
        </label>

        {error ? <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p> : null}
        {success ? <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{success}</p> : null}

        <button className="btn-primary w-full" type="submit" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>

        <p className="text-sm" style={{ color: 'var(--brand-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold" style={{ color: 'var(--brand-primary)' }}>
            Login here
          </Link>
        </p>
      </form>
    </main>
  )
}