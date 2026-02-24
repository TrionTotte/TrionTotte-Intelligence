type Input = {
  sessions: any[]
  recoveryScore: number
  riskLevel: 'low' | 'moderate' | 'high'
}

export function predictReturnToPlay(input: Input) {
  const sessions = input.sessions || []
  const last = sessions[sessions.length - 1]

  let daysToReady = 0
  let daysToFull = 0
  let trend: 'improving' | 'stable' | 'regressing' = 'stable'

  const pain = last?.pain ?? 0
  const rpe = last?.rpe ?? 0

  /* ================= BASE MODEL ================= */

  // Recovery driven model
  if (input.recoveryScore >= 85 && input.riskLevel === 'low') {
    daysToReady = 1
    daysToFull = 3
  }
  else if (input.recoveryScore >= 70) {
    daysToReady = 3
    daysToFull = 7
  }
  else if (input.recoveryScore >= 50) {
    daysToReady = 7
    daysToFull = 14
  }
  else {
    daysToReady = 14
    daysToFull = 28
  }

  /* ================= RISK ADJUSTMENTS ================= */

  if (input.riskLevel === 'moderate') {
    daysToReady += 3
    daysToFull += 5
  }

  if (input.riskLevel === 'high') {
    daysToReady += 7
    daysToFull += 14
  }

  /* ================= PAIN ADJUSTMENTS ================= */

  daysToReady += pain
  daysToFull += pain * 2

  /* ================= TREND ANALYSIS ================= */

  if (sessions.length >= 3) {
    const p1 = sessions[sessions.length - 1]?.pain ?? 0
    const p2 = sessions[sessions.length - 2]?.pain ?? 0
    const p3 = sessions[sessions.length - 3]?.pain ?? 0

    if (p1 < p2 && p2 < p3) trend = 'improving'
    else if (p1 > p2 && p2 > p3) trend = 'regressing'
  }

  return {
    daysToReady: Math.max(0, Math.round(daysToReady)),
    daysToFull: Math.max(0, Math.round(daysToFull)),
    trend
  }
}
