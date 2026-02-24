import { generateAthleteRecovery } from './athleteRecoveryEngine'
import { predictInjuryRisk } from './injuryRiskEngine'

type Athlete = {
  id: string
  fullName: string
  position?: string | null
  sessions?: any[]
}

export function buildSelectionAdvisor(athletes: Athlete[]) {
  const start: Athlete[] = []
  const manage: Athlete[] = []
  const rest: Athlete[] = []

  for (const a of athletes) {
    const recovery = generateAthleteRecovery(a.sessions || [])
    const risk = predictInjuryRisk({
      sessions: a.sessions || [],
      recoveryScore: recovery.score
    })

    // DECISION MODEL

    if (recovery.score >= 80 && risk.level === 'low') {
      start.push(a)
      continue
    }

    if (
      (recovery.score >= 60 && risk.level === 'moderate') ||
      (recovery.score >= 70 && risk.level === 'low')
    ) {
      manage.push(a)
      continue
    }

    rest.push(a)
  }

  return {
    start,
    manage,
    rest
  }
}
