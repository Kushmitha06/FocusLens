import { getDistractionInsights } from '../utils/insights'
import 'chart.js/auto'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Lightbulb, BarChart3, Target } from 'lucide-react'
import './Analytics.css'

const categories = [
  'Phone',
  'Social Media',
  'Talking',
  'Mind Wandering',
  'Other'
]

const colors = [
  '#7655d6',
  '#a78bfa',
  '#f2b66d',
  '#5cbba5',
  '#a7afbf'
]


function minutes(ms) {
  return Math.round(ms / 60000 * 100) / 100
}

function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000)
  if (seconds < 60) return `${seconds}s`

  const mins = Math.floor(seconds / 60)
  return `${Math.floor(mins / 60)}h ${mins % 60}m`
}

function dateKey(value) {
  const date = new Date(value)

  return [
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  ].join('-')
}

export function StudyActivity({ sessions, dark = false }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))

    const daily = sessions.filter(
      s => dateKey(s.endedAt) === dateKey(date)
    )

    return {
      label: date.toLocaleDateString('en-US', {
        weekday: 'short'
      }),
      total: minutes(
        daily.reduce((sum, s) => sum + s.totalMs, 0)
      ),
      focus: minutes(
        daily.reduce((sum, s) => sum + s.focusMs, 0)
      )
    }
  })

  const data = {
    labels: days.map(day => day.label),
    datasets: [
      {
        label: 'Study time',
        data: days.map(day => day.total),
        backgroundColor: '#7655d6',
        borderRadius: 5,
        maxBarThickness: 28
      },
      {
        label: 'Focused time',
        data: days.map(day => day.focus),
        backgroundColor: '#c4b5fd',
        borderRadius: 5,
        maxBarThickness: 28
      }
    ]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          color: dark ? '#b0aec4' : '#626277',
          padding: 20
        }
      },
      tooltip: {
        callbacks: {
          label: context =>
            `${context.dataset.label}: ${context.parsed.y} min`
        }
      }
    },
    scales: {
  y: {
    beginAtZero: true,
    ticks: {
      color: dark ? '#b0aec4' : '#626277'
    },
    title: {
      display: true,
      text: 'Minutes',
      color: dark ? '#b0aec4' : '#626277'
    },
    grid: {
      color: dark ? '#303044' : '#eeeef5'
    }
  },
  x: {
    ticks: {
      color: dark ? '#b0aec4' : '#626277'
    },
    grid: {
      display: false
    }
  }
}
  }

  if (!days.some(day => day.total > 0)) {
    return (
      <div className="empty-state">
        <BarChart3 size={36} />
        <h4>No recent activity yet</h4>
        <p>Complete a session to see your progress.</p>
      </div>
    )
  }

  return (
    <>
      <div className="activity-chart">
        <Bar
          data={data}
          options={options}
          role="img"
          aria-label="Study and focused minutes over the last seven days"
        />
      </div>

      <details className="chart-details">
        <summary>View activity data</summary>
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Study (min)</th>
              <th>Focus (min)</th>
            </tr>
          </thead>
          <tbody>
            {days.map(day => (
              <tr key={day.label}>
                <td>{day.label}</td>
                <td>{day.total}</td>
                <td>{day.focus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

export default function Analytics({ sessions, dark = false }) {
  const distractions = sessions.flatMap(
    session => session.distractions || []
  )

  const counts = categories.map(
    category => distractions.filter(
      item => item.category === category
    ).length
  )
const totalDistractions = distractions.length
  const insights = getDistractionInsights(distractions)

const topCategory = insights.topCategories.length
  ? insights.topCategories.join(', ')
  : null

  const subjects = [...new Set(
    sessions.map(session => session.subject)
  )].map(subject => {
    const records = sessions.filter(
      session => session.subject === subject
    )

    const total = records.reduce(
      (sum, session) => sum + session.totalMs, 0
    )

    const focus = records.reduce(
      (sum, session) => sum + session.focusMs, 0
    )

    return {
      subject,
      sessions: records.length,
      total,
      focus,
      score: total ? Math.round(focus / total * 100) : null
    }
  }).sort((a, b) => b.total - a.total)

  const doughnutData = {
    labels: categories,
    datasets: [{
      data: counts,
      backgroundColor: colors,
      borderWidth: 3,
      borderColor: dark ? '#1c1c2b' : '#ffffff',
      hoverOffset: 5
    }]
  }

  return (
    <div className="analytics-page">

      <section className="analytics-heading">
        <p className="eyebrow">KNOW YOUR HABITS</p>
        <h1>Focus insights.</h1>
        <p>
          Discover what helps you focus and what gets in your way.
        </p>
      </section>

      <div className="analytics-overview">
        <article className="panel analytics-stat">
          <div className="stat-icon purple">
            <BarChart3 size={22} />
          </div>
          <p>Completed sessions</p>
          <h2>{sessions.length}</h2>
        </article>

        <article className="panel analytics-stat">
          <div className="stat-icon orange">
            <Target size={22} />
          </div>
          <p>Most common distraction</p>
          <h2>{topCategory || 'None recorded'}</h2>
        </article>

        <article className="panel analytics-stat">
          <div className="stat-icon green">
            <Lightbulb size={22} />
          </div>
          <p>Subjects studied</p>
          <h2>{subjects.length}</h2>
        </article>
      </div>

      <div className="analytics-grid">

        <section className="panel">
          <h3>Study activity</h3>
          <p className="muted">Your last seven days</p>
          <StudyActivity sessions={sessions} dark={dark} />
        </section>

        <section className="panel">
          <h3>Distraction breakdown</h3>
          <p className="muted">
            What interrupts your concentration most?
          </p>

          {totalDistractions > 0 ? (
            <>
              <div className="doughnut-container">
                <Doughnut
                  data={doughnutData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '76%',
                    plugins: {
                      legend: { display: false }
                    }
                  }}
                  role="img"
                  aria-label="Distractions by category"
                />

                <div className="doughnut-center">
                  <strong>{totalDistractions}</strong>
                  <small>Distractions</small>
                </div>
              </div>

              <div className="distraction-legend">
                {categories.map((category, i) => (
                  <div className="legend-row" key={category}>
                    <span
                      className="legend-dot"
                      style={{ background: colors[i] }}
                    />
                    <span>{category}</span>
                    <strong>
                      {(counts[i] / totalDistractions * 100).toFixed(0)}%
                    </strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state">
              <Target size={36} />
              <h4>No distractions recorded</h4>
              <p>Your distraction patterns will appear here.</p>
            </div>
          )}
        </section>
      </div>

      <section className="insight-panel">
        <div className="insight-icon">
          <Lightbulb size={25} />
        </div>

        <div>
          <h3>Your personalized insight</h3>
          <p>
            {insights.recommendations.length
  ? insights.recommendations
      .map(item => item.message)
      .join(' ')
  : 'Keep recording your study sessions to discover your personal focus patterns.'}
          </p>
          <small>Based on your recorded study habits</small>
        </div>
      </section>

      <section className="panel subject-panel">
        <h3>Subject-wise performance</h3>
        <p className="muted">
          Understand how your focus varies across subjects.
        </p>

        {subjects.length ? (
          <div className="table-wrapper">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Sessions</th>
                  <th>Study time</th>
                  <th>Focused time</th>
                  <th>Focus score</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map(subject => (
                  <tr key={subject.subject}>
                    <td><strong>{subject.subject}</strong></td>
                    <td>{subject.sessions}</td>
                    <td>{formatDuration(subject.total)}</td>
                    <td>{formatDuration(subject.focus)}</td>
                    <td>
                      <span className="score-pill">
                        {subject.score === null
                          ? '—'
                          : `${subject.score}%`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <BarChart3 size={36} />
            <p>Complete your first study session.</p>
          </div>
        )}
      </section>
    </div>
  )
}
