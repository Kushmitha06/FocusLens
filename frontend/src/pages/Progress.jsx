
import { useState } from 'react'
import {
  Target, Trophy, Clock, Search,
  History, CalendarDays, CheckCircle2
} from 'lucide-react'
import './Progress.css'

function formatTime(ms) {
  const seconds = Math.floor(ms / 1000)

  if (seconds < 60) return `${seconds}s`

  const minutes = Math.floor(seconds / 60)

  if (minutes < 60) return `${minutes}m ${seconds % 60}s`

  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

function getWeekProgress(sessions, goal) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (start.getDay() + 6) % 7)

  const end = new Date(start)
  end.setDate(end.getDate() + 7)

  const weeklySessions = sessions.filter(session => {
    const date = new Date(session.endedAt)
    return date >= start && date < end
  })

  const focusedMs = weeklySessions.reduce(
    (sum, session) => sum + session.focusMs, 0
  )

  const goalMs = goal * 3600000

  return {
    focusedMs,
    remaining: Math.max(0, goalMs - focusedMs),
    percentage: goalMs
      ? Math.min(100, focusedMs / goalMs * 100)
      : 0,
    completed: goalMs > 0 && focusedMs >= goalMs,
    sessions: weeklySessions.length
  }
}

export function WeeklyGoalCard({ sessions, goal, onOpen }) {
  const progress = getWeekProgress(sessions, goal)

  if (!goal) {
    return (
      <div className="empty-state">
        <Target size={36} />
        <h4>No goal set yet</h4>
        <p>Take the first step towards consistent studying.</p>
        <button className="focus-primary" onClick={onOpen}>
          Set a weekly goal
        </button>
      </div>
    )
  }

  return (
    <div className="dashboard-goal">
      <div className="goal-progress-label">
        <span>Weekly focused time</span>
        <strong>{progress.percentage.toFixed(1)}%</strong>
      </div>

      <div
        className="goal-progress-track"
        role="progressbar"
        aria-label="Weekly goal progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress.percentage)}
      >
        <div style={{ width: `${progress.percentage}%` }} />
      </div>

      <div className="goal-progress-label">
        <span>{formatTime(progress.focusedMs)} completed</span>
        <strong>{goal}h target</strong>
      </div>

      <p className="goal-message">
        {progress.completed
          ? 'Congratulations! Your weekly goal is complete.'
          : `${formatTime(progress.remaining)} remaining this week.`}
      </p>

      <button className="focus-secondary" onClick={onOpen}>
        Manage goal
      </button>
    </div>
  )
}

export function WeeklyGoals({ sessions, goal, onSave }) {
  const [hours, setHours] = useState(goal || 10)
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
const [saveError, setSaveError] = useState('')

  const progress = getWeekProgress(sessions, goal)

  
async function saveGoal(e) {
  e.preventDefault()

  const value = Number(hours)

  if (!Number.isInteger(value) || value < 1 || value > 168) {
    return
  }

  setSaving(true)
  setSaved(false)
  setSaveError('')

  try {
    await onSave(value)
    setSaved(true)
  } catch (error) {
    setSaveError(error.message)
  } finally {
    setSaving(false)
  }
}


  return (
    <div className="progress-page">

      <section className="analytics-heading">
        <p className="eyebrow">BUILD BETTER HABITS</p>
        <h1>Small steps. Big progress.</h1>
        <p>Set realistic goals and celebrate your consistency.</p>
      </section>

      <div className="goals-layout">

        <section className="panel goal-main">

          <div className="setup-icon">
            <Target size={32} />
          </div>

          <h2>Your weekly focus goal</h2>
          <p className="muted">
            Progress resets each Monday. Your target stays the same.
          </p>

          <div
            className="goal-ring"
            role="progressbar"
            aria-label="Weekly focus goal"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress.percentage)}
            style={{
              background: `conic-gradient(
                #7655d6 ${progress.percentage}%,
                var(--focus-track, #ede9fc) 0
              )`
            }}
          >
            <div className="goal-ring-inner">
              <Target size={26} />
              <h1>{progress.percentage.toFixed(1)}%</h1>
              <p>Goal completed</p>
            </div>
          </div>

          <h3>
            {formatTime(progress.focusedMs)} / {goal || 0}h
          </h3>

          <p className="muted">Focused study time this week</p>

          {progress.completed && (
            <div className="goal-success" role="status">
              <Trophy size={22} />
              Amazing! You achieved your weekly target.
            </div>
          )}

        </section>

        <section className="panel goal-settings">

          <h3>Set your study target</h3>

          <p className="muted">
            Choose a weekly goal that fits your schedule.
          </p>

          <form onSubmit={saveGoal}>

            <label htmlFor="weekly-hours">
              Focused hours per week
            </label>

            <div className="goal-options">
              {[5, 10, 15, 20].map(value => (
                <button
                  type="button"
                  key={value}
                  className={Number(hours) === value ? 'selected' : ''}
                  aria-pressed={Number(hours) === value}
                  onClick={() => {
                    setHours(value)
                    setSaved(false)
                  }}
                >
                  {value}h
                </button>
              ))}
            </div>

            <input
              id="weekly-hours"
              type="number"
              min="1"
              max="168"
              step="1"
              required
              value={hours}
              onChange={e => {
                setHours(e.target.value)
                setSaved(false)
              }}
            />

            <button
  className="focus-primary full-width"
  type="submit"
  disabled={saving}
>
  {saving ? 'Saving...' : 'Save weekly goal'}
</button>

{saveError && (
  <div className="auth-error" role="alert">
    {saveError}
  </div>
)}

            {saved && (
              <div className="goal-success" role="status">
                <CheckCircle2 size={18} />
                Your weekly goal has been saved.
              </div>
            )}

          </form>

          <div className="goal-tip">
            <Trophy size={22} />
            <h4>Consistency matters more than intensity.</h4>
            <p>
              Choose a manageable target and increase it gradually.
            </p>
          </div>

        </section>
      </div>

      <div className="analytics-overview goal-stat-grid">

        <article className="panel analytics-stat">
          <div className="stat-icon purple">
            <Clock size={22} />
          </div>
          <p>Focused this week</p>
          <h2>{formatTime(progress.focusedMs)}</h2>
        </article>

        <article className="panel analytics-stat">
          <div className="stat-icon orange">
            <Target size={22} />
          </div>
          <p>Remaining target</p>
          <h2>{goal ? formatTime(progress.remaining) : '—'}</h2>
        </article>

        <article className="panel analytics-stat">
          <div className="stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <p>Sessions this week</p>
          <h2>{progress.sessions}</h2>
        </article>

      </div>
    </div>
  )
}

export function StudyHistory({ sessions }) {
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('recent')

  const filtered = sessions.filter(session =>
    `${session.subject} ${session.topic || ''}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'score') {
      return (b.focusScore ?? -1) - (a.focusScore ?? -1)
    }

    if (sort === 'duration') {
      return b.totalMs - a.totalMs
    }

    return b.endedAt - a.endedAt
  })

  return (
    <div className="progress-page">

      <section className="analytics-heading">
        <p className="eyebrow">LOOK HOW FAR YOU HAVE COME</p>
        <h1>Your study journey.</h1>
        <p>Every session is a step towards better focus.</p>
      </section>

      <section className="panel">

        <div className="history-heading">
          <div>
            <h3>Completed sessions</h3>
            <p className="muted">
              {sessions.length} sessions recorded
            </p>
          </div>
          <History size={24} color="#7655d6" />
        </div>

        <div className="history-toolbar">

          <div className="history-search">
            <Search size={18} aria-hidden="true" />
            <input
              aria-label="Search study sessions"
              placeholder="Search subjects or topics..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Sort study sessions"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="recent">Most recent</option>
            <option value="score">Highest focus score</option>
            <option value="duration">Longest session</option>
          </select>

        </div>

        {sorted.length ? (
          <div className="history-list">

            {sorted.map(session => (
              <details className="history-session" key={session.id}>

                <summary>

                  <div className="history-title">
                    <strong>{session.subject}</strong>
                    <p>{session.topic || 'Study session'}</p>

                    <small>
                      <CalendarDays size={13} />
                      {new Date(session.endedAt).toLocaleString()}
                    </small>
                  </div>

                  <div className="history-duration">
                    <small>Study time</small>
                    <strong>{formatTime(session.totalMs)}</strong>
                  </div>

                  <div className="history-duration">
                    <small>Focus score</small>
                    <strong className="history-score">
                      {session.focusScore == null
                        ? '—'
                        : `${session.focusScore}%`}
                    </strong>
                  </div>

                  <span className="history-expand">Details</span>

                </summary>

                <div className="history-details">

                  <div className="session-metrics">
                    <div>
                      <small>Focused time</small>
                      <h2>{formatTime(session.focusMs)}</h2>
                    </div>
                    <div>
                      <small>Distracted time</small>
                      <h2>{formatTime(session.distractionMs)}</h2>
                    </div>
                    <div>
                      <small>Planned duration</small>
                      <h2>{session.plannedMinutes}m</h2>
                    </div>
                  </div>

                  <h4>Distraction records</h4>

                  {session.distractions.length ? (
                    session.distractions.map((item, i) => (
                      <div className="history-distraction" key={i}>
                        <span>{item.category}</span>
                        <strong>{formatTime(item.durationMs)}</strong>
                      </div>
                    ))
                  ) : (
                    <p className="muted">No distractions recorded.</p>
                  )}

                </div>
              </details>
            ))}

          </div>
        ) : (
          <div className="empty-state">
            <History size={36} />
            <h4>
              {search ? 'No matching sessions' : 'Your journey starts here'}
            </h4>
            <p>
              {search
                ? 'Try searching for another subject.'
                : 'Complete a focus session to build your history.'}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
