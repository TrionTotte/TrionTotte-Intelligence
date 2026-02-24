type Session = {
  pain?: number
  rpe?: number
  createdAt: number
}

type Input = {
  sessions?: Session[]
  recoveryScore?: number
  performanceProfile?: {
  rhr?: number | null
  hrv?: number | null
  vo2max?: number | null
  sprintSpeed?: number | null
  acceleration?: number | null
  totalDistanceWeekly?: number | null
}

}

export function predictInjuryRisk(input: Input) {
  const sessions = input.sessions || []
  const recovery = input.recoveryScore ?? 100

  if (sessions.length === 0) {
    return {
      level: 'low',
      score: 10,
      reasons: ['No fatigue signals detected']
    }
  }

  let riskScore = 0
  /* ================= ELITE PHYSIOLOGY SIGNAL ================= */
const perf = input.performanceProfile

if (perf) {
  // Low HRV → higher injury probability
  if (perf.hrv != null && perf.hrv < 35) riskScore += 8

  // Elevated resting HR → fatigue / overload
  if (perf.rhr != null && perf.rhr > 78) riskScore += 6

  // Poor aerobic base → slower recovery
  if (perf.vo2max != null && perf.vo2max < 40) riskScore += 6

  // High sprint load athletes (wingers/forwards)
  if (perf.sprintSpeed != null && perf.sprintSpeed > 32) riskScore += 4
}

  const reasons: string[] = []

  const last = sessions[sessions.length - 1]
  const prev = sessions[sessions.length - 2]
  const prev2 = sessions[sessions.length - 3]

  const pain = last?.pain ?? 0
  const rpe = last?.rpe ?? 0

  /* ================= PAIN FACTOR ================= */
  if (pain >= 6) {
    riskScore += 30
    reasons.push('High pain reported in last session')
  }

  if (prev && pain > (prev.pain ?? 0)) {
    riskScore += 15
    reasons.push('Pain trend increasing')
  }

  /* ================= RPE LOAD FACTOR ================= */
  if (rpe >= 8) {
    riskScore += 25
    reasons.push('Very high exertion load')
  }

  if (prev && rpe > (prev.rpe ?? 0)) {
    riskScore += 10
    reasons.push('Training load increasing')
  }

  /* ================= FATIGUE STACKING ================= */
  if (prev && prev2) {
    const avg =
      ((last.pain ?? 0) +
        (prev.pain ?? 0) +
        (prev2.pain ?? 0)) / 3

    if (avg >= 5) {
      riskScore += 20
      reasons.push('Cumulative fatigue detected')
    }
  }

  /* ================= RECOVERY IMPACT ================= */
  if (recovery < 60) {
    riskScore += 20
    reasons.push('Low recovery state')
  }

  /* ================= FINAL LEVEL ================= */
  let level: 'low' | 'moderate' | 'high' = 'low'

  if (riskScore >= 60) level = 'high'
  else if (riskScore >= 30) level = 'moderate'

  return {
    level,
    score: Math.min(100, riskScore),
    reasons
  }
}
