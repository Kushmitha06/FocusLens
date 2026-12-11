import './styles/theme.css'
import './styles/polish.css'
import AuthGate from './pages/Auth'
import { useEffect, useState } from 'react'
import { apiRequest } from './services/api'
import FocusRoom from './pages/FocusRoom'
import Analytics, { StudyActivity } from './pages/Analytics'
import {
  ScanEye, LayoutDashboard, Timer, BarChart3,
  Target, History, Clock, Zap, Bell,
  ArrowRight, Plus, Sparkles
} from 'lucide-react'
import {
  WeeklyGoals,
  WeeklyGoalCard,
  StudyHistory
} from './pages/Progress'

export default function App() {
  return <AuthGate Workspace={Workspace} />
}

function Workspace({ user, onLogout }) {
  
const [page, setPage] = useState('Dashboard')
const [darkMode, setDarkMode] = useState(() => {
  return localStorage.getItem('focuslens.theme') === 'dark'
})

function toggleTheme() {
  const nextTheme = !darkMode

  setDarkMode(nextTheme)

  localStorage.setItem(
    'focuslens.theme',
    nextTheme ? 'dark' : 'light'
  )
}
const [sessions, setSessions] = useState([])
const [weeklyGoal, setWeeklyGoal] = useState(0)
const [workspaceLoading, setWorkspaceLoading] = useState(true)
const [workspaceError, setWorkspaceError] = useState('')

useEffect(() => {
  let cancelled = false

  apiRequest('/workspace')
    .then(data => {
      if (!cancelled) {
        setSessions(data.sessions)
        setWeeklyGoal(data.weeklyGoal)
      }
    })
    .catch(error => {
      if (!cancelled) {
        setWorkspaceError(error.message)
      }
    })
    .finally(() => {
      if (!cancelled) {
        setWorkspaceLoading(false)
      }
    })

  return () => {
    cancelled = true
  }
}, [user.id])

useEffect(() => {
  window.scrollTo(0, 0)
}, [page])

async function saveSession(session) {
  const data = await apiRequest(
    '/sessions',
    'POST',
    session
  )

  setSessions(previous => [
    data.session,
    ...previous.filter(item => item.id !== data.session.id)
  ])

  return data.session
}

async function saveWeeklyGoal(hours) {
  const data = await apiRequest(
    '/goals',
    'PUT',
    { hours }
  )

  setWeeklyGoal(data.weeklyGoal)

  return data.weeklyGoal
}

if (workspaceLoading) {
  return (
    <div className="auth-loading">
      <ScanEye size={45} />
      <h2>FocusLens.</h2>
      <p>Loading your study workspace...</p>
    </div>
  )
}

if (workspaceError) {
  return (
    <div className="auth-loading" role="alert">
      <ScanEye size={45} />
      <h2>Unable to load your workspace</h2>
      <p>{workspaceError}</p>

      <button
        className="focus-primary"
        onClick={() => window.location.reload()}
      >
        Try again
      </button>

      <button
        className="focus-secondary"
        onClick={onLogout}
      >
        Sign out
      </button>
    </div>
  )
}

const totalStudy = sessions.reduce(
  (sum, s) => sum + s.totalMs, 0
)

const totalFocus = sessions.reduce(
  (sum, s) => sum + s.focusMs, 0
)

const totalDistractions = sessions.reduce(
  (sum, s) => sum + s.distractions.length, 0
)

const averageScore = totalStudy
  ? (totalFocus / totalStudy * 100).toFixed(1) + '%'
  : '—'

function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remaining = seconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  if (minutes > 0) {
    return `${minutes}m ${remaining}s`
  }

  return `${seconds}s`
}

  const navigation = [
    { name: 'Dashboard', icon: LayoutDashboard, ready: true },
    { name: 'Focus Room', icon: Timer, ready: true },
    { name: 'Analytics', icon: BarChart3, ready: true },
    { name: 'Weekly Goals', icon: Target, ready: true },
    { name: 'Study History', icon: History, ready: true },
  ]

  const stats = [
  {
    name: 'Study Time',
    value: formatDuration(totalStudy),
    icon: Clock,
    color: 'purple'
  },
  {
    name: 'Focused Time',
    value: formatDuration(totalFocus),
    icon: Zap,
    color: 'green'
  },
  {
    name: 'Focus Score',
    value: averageScore,
    icon: Target,
    color: 'orange'
  },
  {
    name: 'Distractions',
    value: totalDistractions,
    icon: Bell,
    color: 'pink'
  },
]

  return (
    <div className={`app-layout ${darkMode ? 'dark-mode' : ''}`}>

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ScanEye size={25} />
          </div>
          <div>
            <h2>FocusLens<span>.</span></h2>
            <small>Find your focus.</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav aria-label="Main navigation">
          {navigation.map(({ name, icon: Icon, ready }) => (
            <button
              key={name}
              disabled={!ready}
              aria-current={page === name ? 'page' : undefined}
              className={`nav-item ${page === name ? 'active' : ''}`}
              onClick={() => setPage(name)}
            >
              <Icon size={20} />
              <span>{name}</span>
              {!ready && <small>Soon</small>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Sparkles size={21} />
          <h4>Progress, not perfection.</h4>
          <p>Small steps create powerful habits.</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">
  WELCOME, {user.name.toUpperCase()}
</p>
            <h2>{page}</h2>
          </div>
          <div className="account-controls">
            <button
  type="button"
  className="theme-toggle"
  onClick={toggleTheme}
  title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
>
  {darkMode ? '☀ Light mode' : '☾ Dark mode'}
</button>
  <div className="avatar">
    {user.name.charAt(0).toUpperCase()}
  </div>

  <div className="account-name">
    <strong>{user.name}</strong>
    <small>Student account</small>
  </div>

  <button
    className="logout-button"
    onClick={() => {
      if (localStorage.getItem(`focuslens.activeSession.${user.id}`)) {
        window.alert('Please end your active study session before signing out.')
        return
      }

      onLogout()
    }}
  >
    Sign out
  </button>
</div>
        </header>

        {page === 'Dashboard' ? (
          <>
            <section className="hero">
              <div className="hero-content">
                <span className="hero-tag">
                  <Sparkles size={15} /> YOUR FOCUS JOURNEY
                </span>
                <h1>Great things begin<br />with a little focus.</h1>
                <p>
                  Understand your distractions, build better
                  study habits and make every minute count.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setPage('Focus Room')}
                >
                  <Plus size={19} /> Start a focus session
                  <ArrowRight size={18} />
                </button>
              </div>

              <div className="hero-art" aria-hidden="true">
                <div className="orbit orbit-one"></div>
                <div className="orbit orbit-two"></div>
                <div className="hero-symbol">
                  <ScanEye size={82} strokeWidth={1.3} />
                </div>
              </div>
            </section>

            <div className="section-heading">
              <h2>Your focus overview</h2>
              <p>All sessions</p>
            </div>

            <section className="stats-grid">
              {stats.map(({ name, value, icon: Icon, color }) => (
                <article className="stat-card" key={name}>
                  <div className={`stat-icon ${color}`}>
                    <Icon size={22} />
                  </div>
                  <p>{name}</p>
                  <h2>{value}</h2>
                </article>
              ))}
            </section>

            <section className="bottom-grid">
              <article className="panel">
                <h3>Study activity</h3>
                <p className="muted">Your progress over the week</p>
                <StudyActivity sessions={sessions} dark={darkMode} />
              </article>

              <article className="panel">
                <h3>Weekly goal</h3>
                <p className="muted">Build a consistent study routine</p>
                <WeeklyGoalCard
  sessions={sessions}
  goal={weeklyGoal}
  onOpen={() => setPage('Weekly Goals')}
/>
              </article>
            </section>
          </>
        ) : page === 'Analytics' ? (
  <Analytics sessions={sessions} dark={darkMode} />
) : page === 'Weekly Goals' ? (
  <WeeklyGoals
    sessions={sessions}
    goal={weeklyGoal}
    onSave={saveWeeklyGoal}
  />
) : page === 'Study History' ? (
  <StudyHistory sessions={sessions} />
) : (
  <FocusRoom
  userId={user.id}
  onComplete={saveSession}
  onBack={() => setPage('Dashboard')}
/>
)}

        <footer className="footer">
          FocusLens © 2026 · Study smarter, not longer.
        </footer>
      </main>
    </div>
  )
}