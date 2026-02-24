import { calculateACWR } from './acwrEngine'
import { injuryProbability } from './injuryProbabilityEngine'
import { phaseScaling } from './phaseScalingEngine'

type Session = {
  pressure?: number
  pain?: number
  rpe?: number
  createdAt: number
}

type AthleteInput = {
  lop?: number | null
  sessions?: Session[]
  nextMatchInDays?: number | null
  seasonPhase?: string | null
}

export function elitePressureEngine(input: AthleteInput) {
  const sessions = input.sessions || []
  const lop = input.lop || null
  const nextMatch = input.nextMatchInDays ?? null

  let pressurePercent = 60

  /* ================= ACWR ================= */
  const acwr = calculateACWR(sessions)

  if (acwr.level === 'high') pressurePercent -= 10
  if (acwr.level === 'moderate') pressurePercent -= 5

  /* ================= INJURY PROB ================= */
  const injury = injuryProbability(sessions)

  if (injury.level === 'high') pressurePercent -= 10
  if (injury.level === 'moderate') pressurePercent -= 5

  /* ================= MATCH PROTECTION ================= */
  let matchProtection = false

  if (nextMatch != null) {
    if (nextMatch <= 2) {
      pressurePercent -= 10
      matchProtection = true
    } else if (nextMatch <= 4) {
      pressurePercent -= 5
      matchProtection = true
    }
  }

  /* ================= PHASE SCALING ================= */
  pressurePercent = pressurePercent * phaseScaling(input.seasonPhase)

  /* ================= CLAMP ================= */
  if (pressurePercent < 40) pressurePercent = 40
  if (pressurePercent > 80) pressurePercent = 80

  pressurePercent = Math.round(pressurePercent)

  /* ================= LOP MODE ================= */
  let pressureMmhg: number | null = null

  if (lop) {
    pressureMmhg = Math.round((pressurePercent / 100) * lop)
  }

  /* ================= OUTPUT ================= */
  return {
    pressurePercent,
    pressureMmhg,
    acwr,
    injury,
    matchProtection
  }
}
