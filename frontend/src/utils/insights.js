
const suggestions = {
  Phone:
    'Enable Do Not Disturb and keep your phone out of reach before studying.',

  'Social Media':
    'Close social media tabs and mute notifications during your next session.',

  Talking:
    'Choose a quieter study environment and let others know when you need uninterrupted time.',

  'Mind Wandering':
    'Break your topic into smaller tasks and try shorter study sessions.',

  Other:
    'Identify what interrupted you and make one small change to your study environment.'
}

export function getDistractionInsights(distractions = []) {
  const grouped = {}

  distractions.forEach(item => {
    if (!grouped[item.category]) {
      grouped[item.category] = {
        category: item.category,
        count: 0,
        durationMs: 0
      }
    }

    grouped[item.category].count += 1
    grouped[item.category].durationMs += item.durationMs || 0
  })

  const breakdown = Object.values(grouped).sort(
    (a, b) => b.durationMs - a.durationMs
  )

  const highestCount = Math.max(
    0,
    ...breakdown.map(item => item.count)
  )

  const topCategories = breakdown
    .filter(item => item.count === highestCount)
    .map(item => item.category)

  return {
    breakdown,
    topCategories,
    recommendations: topCategories.map(category => ({
      category,
      message: suggestions[category] || suggestions.Other
    }))
  }
}

export function getSessionFeedback(score, distractionCount) {
  if (score == null) {
    return 'Try a longer study session to understand your focus habits.'
  }

  if (distractionCount === 0) {
    return 'You recorded no distractions during this session. Reflect on what helped you stay focused.'
  }

  if (score >= 90) {
    return 'Excellent consistency! Keep using the study habits that worked for you.'
  }

  if (score >= 75) {
    return 'Great progress! A few small changes could make your next session even better.'
  }

  if (score >= 50) {
    return 'You made meaningful progress. Try reducing interruptions one at a time.'
  }

  return 'Every session is a fresh opportunity. Try a shorter session and a quieter environment next time.'
}
