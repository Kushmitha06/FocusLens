import {
  getDistractionInsights,
  getSessionFeedback
} from '../utils/insights'
import { useEffect, useState } from 'react'
import {
  Timer, Play, Pause, Square, Smartphone,
  Globe, MessagesSquare, Brain, Ellipsis,
  CheckCircle2, ArrowLeft, Zap
} from 'lucide-react'
import './FocusRoom.css'


const categories = [
  { name: 'Phone', icon: Smartphone },
  { name: 'Social Media', icon: Globe },
  { name: 'Talking', icon: MessagesSquare },
  { name: 'Mind Wandering', icon: Brain },
  { name: 'Other', icon: Ellipsis },
]

function formatTime(ms) {
  const seconds = Math.floor(ms / 1000)
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = seconds % 60

  const time = `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
  return hours ? `${hours}:${time}` : time
}

function readSession(storageKey) {
  try {
    return JSON.parse(localStorage.getItem(storageKey))
  } catch {
    return null
  }
}

function getTimes(session, now) {
  if (!session) return { focusMs: 0, distractionMs: 0 }

  const elapsed = Math.max(0, now - session.changedAt)

  return {
    focusMs: session.focusMs +
      (session.mode === 'focus' ? elapsed : 0),
    distractionMs: session.distractionMs +
      (session.mode === 'distraction' ? elapsed : 0),
  }
}

export default function FocusRoom({ userId, onComplete, onBack }) {
  const storageKey = `focuslens.activeSession.${userId}`
  const [subject, setSubject] = useState('')
  const [topic, setTopic] = useState('')
  const [duration, setDuration] = useState(25)
const [active, setActive] = useState(
  () => readSession(storageKey)
)
  const [now, setNow] = useState(Date.now)
  const [summary, setSummary] = useState(null)
  const [saving, setSaving] = useState(false)
  const [immersive, setImmersive] = useState(false)
const [saveError, setSaveError] = useState('')

  const mode = active?.mode

  useEffect(() => {
  if (!immersive) return

  function handleEscape(event) {
    if (event.key === 'Escape') {
      setImmersive(false)
    }
  }

  window.addEventListener('keydown', handleEscape)

  return () => {
    window.removeEventListener('keydown', handleEscape)
  }
}, [immersive])

  useEffect(() => {
    if (!mode || mode === 'paused') return

    const interval = setInterval(() => {
      setNow(Date.now())
    }, 250)

    return () => clearInterval(interval)
  }, [mode])

  function saveActive(session) {
    setActive(session)
    if (session) {
      localStorage.setItem(storageKey, JSON.stringify(session))
    } else {
      localStorage.removeItem(storageKey)
    }
  }

  function startSession(e) {
    e.preventDefault()

    if (!subject.trim()) return

    const time = Date.now()

    setNow(time)
    setSummary(null)

    saveActive({
      id: crypto.randomUUID(),
      subject: subject.trim(),
      topic: topic.trim(),
      plannedMinutes: Number(duration),
      startedAt: time,
      changedAt: time,
      focusMs: 0,
      distractionMs: 0,
      mode: 'focus',
      category: null,
      distractions: [],
    })
  }

  function changeMode(nextMode, category = null) {
    if (!active) return

    const time = Date.now()
    const times = getTimes(active, time)

    const distractions = [...active.distractions]

    if (active.mode === 'distraction' && distractions.length) {
      const last = distractions.length - 1
      distractions[last] = {
        ...distractions[last],
        durationMs: Math.max(0, time - active.changedAt),
      }
    }

    if (nextMode === 'distraction') {
      distractions.push({
        category,
        startedAt: time,
        durationMs: 0,
      })
    }

    setNow(time)

    saveActive({
      ...active,
      ...times,
      mode: nextMode,
      changedAt: time,
      category,
      distractions,
    })
  }

  
async function persistResult(result) {
  if (saving) return

  setSaving(true)
  setSaveError('')

  try {
    const savedSession = await onComplete(result)

    saveActive(null)
setImmersive(false)
setSummary(savedSession)
  } catch (error) {
    setSaveError(error.message)
  } finally {
    setSaving(false)
  }
}

async function endSession() {
  if (!active || saving) return

  if (!window.confirm(
    'End this study session and save your progress?'
  )) {
    return
  }

  const time = Date.now()
  const times = getTimes(active, time)
  const distractions = [...active.distractions]

  if (active.mode === 'distraction' && distractions.length) {
    const last = distractions.length - 1

    distractions[last] = {
      ...distractions[last],
      durationMs: Math.max(0, time - active.changedAt)
    }
  }

  const totalMs = times.focusMs + times.distractionMs

  const result = {
    ...active,
    ...times,
    distractions,
    totalMs,
    endedAt: time,
    mode: 'completed',
    focusScore: totalMs
      ? Math.round(times.focusMs / totalMs * 1000) / 10
      : null
  }

  setNow(time)

  saveActive({
    ...active,
    ...times,
    distractions,
    changedAt: time,
    mode: 'paused',
    category: null,
    pendingResult: result
  })

  await persistResult(result)
}

if (active?.pendingResult) {
  return (
    <section className="panel session-summary">
      <div className="summary-icon">
        <CheckCircle2 size={42} />
      </div>

      <h1>
        {saving
          ? 'Saving your progress...'
          : 'Your session is ready to save.'}
      </h1>

      <p className="muted">
        Your recorded study time is preserved on this device
        until it is successfully saved.
      </p>

      {saveError && (
        <div
          className="auth-error"
          role="alert"
          style={{ marginTop: 20 }}
        >
          {saveError}
        </div>
      )}

      <div className="focus-actions">
        <button
          className="focus-primary"
          disabled={saving}
          onClick={() => persistResult(active.pendingResult)}
        >
          {saving ? 'Saving...' : 'Save session'}
        </button>
      </div>
    </section>
  )
}



  if (summary) {
    const insights = getDistractionInsights(
  summary.distractions
)

const focusPercent = summary.totalMs
  ? summary.focusMs / summary.totalMs * 100
  : 0

const distractionPercent = summary.totalMs
  ? summary.distractionMs / summary.totalMs * 100
  : 0
    return (
      <section className="panel session-summary">
        <div className="summary-icon">
          <CheckCircle2 size={42} />
        </div>

        <p className="eyebrow">SESSION COMPLETED</p>
        <h1>Well done. You showed up!</h1>
        <p className="muted">{summary.subject} · {summary.topic || 'Study session'}</p>

        <div className="score-display">
          {summary.focusScore ?? '—'}
          {summary.focusScore !== null && <span>%</span>}
        </div>

        <h3>Your focus score</h3>

        <div className="session-metrics">
          <div>
            <small>Study time</small>
            <h2>{formatTime(summary.totalMs)}</h2>
          </div>
          <div>
            <small>Focused time</small>
            <h2>{formatTime(summary.focusMs)}</h2>
          </div>
          <div>
            <small>Distractions</small>
            <h2>{summary.distractions.length}</h2>
          </div>
        </div>

<section className="session-insight-card">

  <h3>Understand your session</h3>

  <p className="insight-feedback">
    {getSessionFeedback(
      summary.focusScore,
      summary.distractions.length
    )}
  </p>

  <div
    className="session-breakdown-bar"
    role="img"
    aria-label={`Focused ${focusPercent.toFixed(1)} percent, distracted ${distractionPercent.toFixed(1)} percent`}
  >
    <div
      className="breakdown-focused"
      style={{ width: `${focusPercent}%` }}
    />

    <div
      className="breakdown-distracted"
      style={{ width: `${distractionPercent}%` }}
    />
  </div>

  <div className="breakdown-legend">
    <span>
      <i className="focus-dot" />
      Focused: {focusPercent.toFixed(1)}%
    </span>

    <span>
      <i className="distraction-dot" />
      Distracted: {distractionPercent.toFixed(1)}%
    </span>
  </div>

  <div className="insight-detail">
    <span>Planned study duration</span>
    <strong>{summary.plannedMinutes} min</strong>
  </div>

  <div className="insight-detail">
    <span>Actual study duration</span>
    <strong>{formatTime(summary.totalMs)}</strong>
  </div>

  <div className="insight-detail">
    <span>Time spent distracted</span>
    <strong>{formatTime(summary.distractionMs)}</strong>
  </div>

</section>

<section className="session-insight-card">

  <h3>What interrupted your focus?</h3>

  {insights.breakdown.length ? (
    insights.breakdown.map(item => (
      <div
        className="insight-detail"
        key={item.category}
      >
        <div>
          <strong>{item.category}</strong>
          <p className="muted">
            {item.count} {item.count === 1
              ? 'interruption'
              : 'interruptions'}
          </p>
        </div>

        <strong>{formatTime(item.durationMs)}</strong>
      </div>
    ))
  ) : (
    <p className="insight-feedback">
      No distractions were recorded in this session.
    </p>
  )}

</section>

<section className="session-advice">

  <h3>Make your next session better</h3>

  {insights.recommendations.length ? (
    insights.recommendations.map(item => (
      <div key={item.category}>
        <strong>{item.category}</strong>
        <p>{item.message}</p>
      </div>
    ))
  ) : (
    <p>
      Keep following the study routine that worked
      for you. Remember to take regular breaks.
    </p>
  )}

</section>


        <p className="summary-note">
          Every session helps you understand your study habits better.
          Your focus score is based on the distractions you recorded.
        </p>

        <div className="focus-actions">
          <button className="focus-secondary" onClick={onBack}>
            <ArrowLeft size={18} /> Dashboard
          </button>

          <button className="focus-primary" onClick={() => setSummary(null)}>
            Start another session
          </button>
        </div>
      </section>
    )
  }

  if (!active) {
    return (
      <section className="panel session-setup">
        <div className="setup-icon">
          <Timer size={32} />
        </div>

        <h1>Make time for what matters.</h1>
        <p className="muted">
          Create a study session and give yourself space to focus.
        </p>

        <form onSubmit={startSession}>
          <label htmlFor="subject">What are you studying?</label>
          <input
            id="subject"
            placeholder="e.g. Artificial Intelligence"
            value={subject}
            onChange={e => setSubject(e.target.value)}
            required
            maxLength={100}
          />

          <label htmlFor="topic">Topic (optional)</label>
          <input
            id="topic"
            placeholder="e.g. Neural Networks"
            value={topic}
            onChange={e => setTopic(e.target.value)}
            maxLength={100}
          />

          <label htmlFor="duration">Study duration (minutes)</label>

          <div className="duration-options">
            {[15, 25, 45, 60].map(min => (
              <button
                type="button"
                key={min}
                aria-pressed={Number(duration) === min}
                className={Number(duration) === min ? 'selected' : ''}
                onClick={() => setDuration(min)}
              >
                {min} min
              </button>
            ))}
          </div>

          <input
            id="duration"
            type="number"
            min="1"
            max="480"
            value={duration}
            onChange={e => setDuration(e.target.value)}
            required
          />

          <button type="submit" className="focus-primary full-width">
            <Play size={19} /> Begin focus session
          </button>
        </form>
      </section>
    )
  }

  const { focusMs, distractionMs } = getTimes(active, now)
  const totalMs = focusMs + distractionMs
  const progress = Math.min(100, totalMs / (active.plannedMinutes * 60000) * 100)

  return (
    <div className={`focus-room ${immersive ? 'immersive' : ''}`}>
      <section className="panel timer-panel">
        <div className="immersive-toolbar">
  <span className="immersive-label">
    {immersive ? 'IMMERSIVE FOCUS MODE' : 'YOUR STUDY SPACE'}
  </span>

  <button
    type="button"
    className="immersive-toggle"
    aria-pressed={immersive}
    onClick={() => {
      setImmersive(!immersive)
      window.scrollTo(0, 0)
    }}
  >
    {immersive
      ? '↙ Exit immersive mode'
      : '⛶ Enter immersive mode'}
  </button>
</div>

{immersive && (
  <p className="immersive-hint">
    Just you and your goals. Press Esc to exit immersive mode.
  </p>
)}

        <p className="eyebrow">CURRENT STUDY SESSION</p>
        <h1>{active.subject}</h1>
        <p className="muted">{active.topic || 'Personal study session'}</p>

        <div className={`timer-status ${active.mode}`} role="status">
          {active.mode === 'focus'
            ? '● Focusing'
            : active.mode === 'paused'
              ? '● Session paused'
              : `● Distraction: ${active.category}`}
        </div>

        <div
          className="timer-ring"
          style={{
            background: `conic-gradient(
              ${active.mode === 'distraction' ? '#d97706' : '#7655d6'}
              ${progress}%, var(--focus-track, #ede9fc) 0
            )`
          }}
        >
          <div className="timer-inner">
            <p>TIME ELAPSED</p>
            <h1>{formatTime(totalMs)}</h1>
            <small>{active.plannedMinutes}-minute goal</small>
          </div>
        </div>

        {progress >= 100 && (
          <p className="goal-achieved">Your planned duration is complete!</p>
        )}

        <div className="focus-actions">
          {active.mode === 'focus' && (
            <button
              className="focus-primary"
              onClick={() => changeMode('paused')}
            >
              <Pause size={18} /> Pause
            </button>
          )}

          {active.mode !== 'focus' && (
            <button
              className="focus-primary"
              onClick={() => changeMode('focus')}
            >
              <Play size={18} />
              {active.mode === 'distraction' ? 'Back to focus' : 'Resume'}
            </button>
          )}

          <button className="focus-secondary" onClick={endSession}>
            <Square size={16} /> End session
          </button>
        </div>

        <div className="live-metrics">
          <div>
            <Zap size={18} />
            <span>Focused: {formatTime(focusMs)}</span>
          </div>
          <div>
            <Timer size={18} />
            <span>Distracted: {formatTime(distractionMs)}</span>
          </div>
        </div>
      </section>

      <section className="panel distraction-panel">
        <h3>Something distracted you?</h3>
        <p className="muted">
          Record an interruption, then select Back to focus when you return.
        </p>

        <div className="distraction-grid">
          {categories.map(({ name, icon: Icon }) => (
            <button
              key={name}
              disabled={active.mode !== 'focus'}
              onClick={() => changeMode('distraction', name)}
            >
              <Icon size={25} />
              <span>{name}</span>
            </button>
          ))}
        </div>

        <p className="distraction-count" role="status">
          {active.distractions.length} distractions recorded
        </p>
      </section>
    </div>
  )
}
