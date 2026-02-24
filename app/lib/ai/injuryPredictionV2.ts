export function detectInjuryTrend(sessions: any[]) {
  if (!sessions || sessions.length < 6) {
    return {
      flag: false,
      level: 'low',
      reason: 'Insufficient data'
    }
  }

  const last6 = sessions.slice(-6)

  let painTrend = 0
  let rpeTrend = 0
  let stopCount = 0

  for (let i = 1; i < last6.length; i++) {
    if ((last6[i].pain || 0) > (last6[i - 1].pain || 0)) painTrend++
    if ((last6[i].rpe || 0) > (last6[i - 1].rpe || 0)) rpeTrend++
    if (last6[i].stopped) stopCount++
  }

  if (painTrend >= 3 || stopCount >= 2) {
    return {
      flag: true,
      level: 'high',
      reason: 'Rising pain + stop events'
    }
  }

  if (rpeTrend >= 3) {
    return {
      flag: true,
      level: 'moderate',
      reason: 'Exertion trending upward'
    }
  }

  return {
    flag: false,
    level: 'low',
    reason: 'Stable training response'
  }
}
