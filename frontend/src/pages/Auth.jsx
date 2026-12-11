
import { useEffect, useState } from 'react'
import {
  ScanEye, Eye, EyeOff, ArrowRight,
  ShieldCheck, Sparkles
} from 'lucide-react'
import './Auth.css'

async function apiRequest(path, method = 'GET', body) {
  const response = await fetch(`/api/auth/${path}`, {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'X-FocusLens-Request': '1'
    },
    ...(body ? { body: JSON.stringify(body) } : {})
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.')
  }

  return data
}

function Auth({ onSuccess }) {
  const [register, setRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await apiRequest(
        register ? 'register' : 'login',
        'POST',
        register
          ? { name, email, password }
          : { email, password }
      )

      onSuccess(data.user)
    } catch (err) {
      setError(
        err instanceof TypeError
          ? 'Unable to connect. Please check if the backend is running.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  function switchMode() {
    setRegister(!register)
    setError('')
    setPassword('')
    setShowPassword(false)
  }

  return (
    <div className="auth-layout">

      <section className="auth-brand-panel">

        <div className="auth-brand">
          <div className="auth-logo">
            <ScanEye size={28} />
          </div>
          <strong>FocusLens.</strong>
        </div>

        <div className="auth-illustration" aria-hidden="true">
          <div className="auth-orbit orbit-large"></div>
          <div className="auth-orbit orbit-small"></div>
          <div className="auth-symbol">
            <ScanEye size={105} strokeWidth={1.2} />
          </div>
        </div>

        <div className="auth-brand-content">
          <span className="auth-tag">
            <Sparkles size={15} /> FIND YOUR FOCUS
          </span>

          <h1>
            A little focus.
            <br />
            A lot of possibility.
          </h1>

          <p>
            Understand your distractions, develop better habits
            and make every study session meaningful.
          </p>
        </div>

        <div className="auth-brand-footer">
          STUDY SMARTER, NOT LONGER.
        </div>

      </section>

      <main className="auth-form-panel">

        <div className="auth-form-container">

          <p className="auth-eyebrow">YOUR FOCUS JOURNEY</p>

          <h1>
            {register ? 'Create your account.' : 'Welcome back.'}
          </h1>

          <p className="auth-description">
            {register
              ? 'Start building a healthier relationship with studying.'
              : 'Sign in to continue your study journey.'}
          </p>

          <form onSubmit={handleSubmit}>

            {register && (
              <>
                <label htmlFor="auth-name">Full name</label>
                <input
                  id="auth-name"
                  autoComplete="name"
                  placeholder="Enter your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  maxLength={100}
                  required
                />
              </>
            )}

            <label htmlFor="auth-email">Email address</label>

            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              maxLength={255}
              required
            />

            <label htmlFor="auth-password">Password</label>

            <div className="password-field">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={
                  register ? 'new-password' : 'current-password'
                }
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={register ? 8 : undefined}
                maxLength={128}
                required
              />

              <button
                type="button"
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword
                  ? <EyeOff size={19} />
                  : <Eye size={19} />}
              </button>
            </div>

            {register && (
              <p className="password-hint">
                Use at least 8 characters.
              </p>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : register
                  ? 'Create account'
                  : 'Sign in'}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="auth-switch">
            <span>
              {register
                ? 'Already have an account?'
                : 'New to FocusLens?'}
            </span>

            <button
              type="button"
              disabled={loading}
              onClick={switchMode}
            >
              {register ? 'Sign in' : 'Create account'}
            </button>
          </div>

          <div className="auth-privacy">
            <ShieldCheck size={18} />
            <span>Your account password is stored as a secure hash.</span>
          </div>

        </div>
      </main>
    </div>
  )
}

export default function AuthGate({ Workspace }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false

    apiRequest('me')
      .then(data => {
        if (!cancelled) setUser(data.user)
      })
      .catch(() => {
        if (!cancelled) {
          setError('Unable to connect to the FocusLens backend.')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [attempt])

  async function logout() {
    try {
      await apiRequest('logout', 'POST')
      setUser(null)
    } catch {
      window.alert('Unable to sign out. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="auth-loading">
        <ScanEye size={45} />
        <h2>FocusLens.</h2>
        <p>Preparing your workspace...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="auth-loading" role="alert">
        <ScanEye size={45} />
        <h2>Connection unavailable</h2>
        <p>{error}</p>
        <button
          className="focus-primary"
          onClick={() => {
            setLoading(true)
            setError('')
            setAttempt(n => n + 1)
          }}
        >
          Try again
        </button>
      </div>
    )
  }

  if (!user) {
    return <Auth onSuccess={setUser} />
  }

  return (
    <Workspace
      key={user.id}
      user={user}
      onLogout={logout}
    />
  )
}
