import { generateAthleteRecovery } from './athleteRecoveryEngine'
import { predictInjuryRisk } from './injuryRiskEngine'

type Athlete = {
  id: string
  fullName: string
  position?: string | null
  sessions?: any[]
}

export function buildTeamIntelligence(athletes: Athlete[]) {
  if (!athletes.length) {
    return {
      readiness: 0,
      availability: 0,
      highRiskCount: 0,
      moderateRiskCount: 0,
      startingRisk: 0,
      positionLoad: {},
      trend: 'stable'
    }
  }

  let totalRecovery = 0
  let availablePlayers = 0
  let highRiskCount = 0
  let moderateRiskCount = 0

  const positionLoad: Record<string, number> = {}
  const readinessSeries: number[] = []

  for (const a of athletes) {
    const recovery = generateAthleteRecovery(a.sessions || [])
    const risk = predictInjuryRisk({
      sessions: a.sessions || [],
      recoveryScore: recovery.score
    })

    totalRecovery += recovery.score
    readinessSeries.push(recovery.score)

    if (recovery.score >= 70 && risk.level !== 'high') {
      availablePlayers++
    }

    if (risk.level === 'high') highRiskCount++
    if (risk.level === 'moderate') moderateRiskCount++

    if (a.position) {
      if (!positionLoad[a.position]) positionLoad[a.position] = 0
      positionLoad[a.position] += (100 - recovery.score)
    }
  }

  const readiness = Math.round(totalRecovery / athletes.length)
  const availability = Math.round((availablePlayers / athletes.length) * 100)

  /* Starting XI risk simulation */
  const startingRisk =
    Math.round((highRiskCount * 2 + moderateRiskCount) / athletes.length * 100)

  /* Trend detection */
  let trend: 'up' | 'down' | 'stable' = 'stable'

  if (readinessSeries.length >= 3) {
    const last = readinessSeries[readinessSeries.length - 1]
    const prev = readinessSeries[readinessSeries.length - 2]

    if (last > prev) trend = 'up'
    if (last < prev) trend = 'down'
  }

  return {
    readiness,
    availability,
    highRiskCount,
    moderateRiskCount,
    startingRisk,
    positionLoad,
    trend
  }
}
