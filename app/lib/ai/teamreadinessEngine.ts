import { generateAthleteRecovery } from './athleteRecoveryEngine'
import { predictInjuryRisk } from './injuryRiskEngine'

type Athlete = {
  sessions?: any[]
}

export function computeTeamReadiness(athletes: Athlete[]) {
  if (!athletes.length) {
    return {
      score: 0,
      state: 'unknown',
      message: 'No athlete data'
    }
  }

  let total = 0
  let highRiskCount = 0
  let moderateRiskCount = 0

  for (const athlete of athletes) {
    const recovery = generateAthleteRecovery(athlete.sessions || [])
    const risk = predictInjuryRisk({
      sessions: athlete.sessions || [],
      recoveryScore: recovery.score
    })

    total += recovery.score

    if (risk.level === 'high') highRiskCount++
    if (risk.level === 'moderate') moderateRiskCount++
  }

  const avg = Math.round(total / athletes.length)

  let state: 'ready' | 'watch' | 'risk' = 'ready'
  let message = ''

  if (avg >= 80 && highRiskCount === 0) {
    state = 'ready'
    message = 'Squad in strong condition'
  }
  else if (avg >= 65) {
    state = 'watch'
    message = 'Monitor load and fatigue'
  }
  else {
    state = 'risk'
    message = 'Elevated injury exposure'
  }

  return {
    score: avg,
    state,
    message,
    highRiskCount,
    moderateRiskCount
  }
}
