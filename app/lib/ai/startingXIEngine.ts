import { generateAthleteRecovery } from './athleteRecoveryEngine'
import { predictInjuryRisk } from './injuryRiskEngine'

type Athlete = {
  id: string
  fullName: string
  position?: string | null
  sessions?: any[]
}

type Ranked = {
  athlete: Athlete
  score: number
}

export function buildStartingXI(athletes: Athlete[]) {
  if (!athletes.length) return []

  const ranked: Ranked[] = athletes.map(a => {
    const recovery = generateAthleteRecovery(a.sessions || [])
    const risk = predictInjuryRisk({
      sessions: a.sessions || [],
      recoveryScore: recovery.score
    })

    let score = recovery.score

    // Penalize risk
    if (risk.level === 'moderate') score -= 15
    if (risk.level === 'high') score -= 35

    // Small boost for recent activity
    if ((a.sessions || []).length > 3) score += 5

    return {
      athlete: a,
      score
    }
  })

  // Sort best to worst
  ranked.sort((a, b) => b.score - a.score)

  // Top 11 selected
  return ranked.slice(0, 11)
}
