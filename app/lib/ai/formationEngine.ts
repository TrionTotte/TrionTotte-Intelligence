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

function getScore(a: Athlete) {
  const recovery = generateAthleteRecovery(a.sessions || [])
  const risk = predictInjuryRisk({
    sessions: a.sessions || [],
    recoveryScore: recovery.score
  })

  let score = recovery.score

  if (risk.level === 'moderate') score -= 15
  if (risk.level === 'high') score -= 35

  return score
}

function pickTop(
  athletes: Athlete[],
  positionMatch: string[],
  count: number
) {
  const filtered = athletes
    .filter(a =>
      positionMatch.some(p =>
        (a.position || '').toLowerCase().includes(p)
      )
    )
    .map(a => ({
      athlete: a,
      score: getScore(a)
    }))
    .sort((a, b) => b.score - a.score)

  return filtered.slice(0, count)
}

export function buildFormationXI(athletes: Athlete[]) {
  if (!athletes.length) return null

  // 4-3-3 model
  const gk = pickTop(athletes, ['gk', 'goal'], 1)
  const defenders = pickTop(
    athletes,
    ['cb', 'rb', 'lb', 'def'],
    4
  )
  const mids = pickTop(
    athletes,
    ['cm', 'mid'],
    3
  )
  const forwards = pickTop(
    athletes,
    ['st', 'rw', 'lw', 'fw'],
    3
  )

  return {
    formation: '4-3-3',
    gk,
    defenders,
    mids,
    forwards
  }
}
