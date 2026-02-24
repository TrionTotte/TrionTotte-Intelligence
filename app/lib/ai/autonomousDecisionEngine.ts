type Session = {
  pain?: number
  rpe?: number
  pressure?: number
  stopped?: boolean
  createdAt: number
}

type DecisionResult = {
  pressureAdjustment: number
  volumeAdjustment: 'increase' | 'maintain' | 'decrease'
  blockSession: boolean
  deloadRecommended: boolean
  reasons: string[]
}

export function autonomousDecisionEngine({
  sessions,
  fatigue,
  riskLevel,
  nextMatchInDays
}: {
  sessions: Session[]
  fatigue: number
  riskLevel: 'low' | 'moderate' | 'high'
  nextMatchInDays?: number | null
}): DecisionResult {

  const recent = sessions.slice(-5)

  const avgPain =
    recent.reduce((s, x) => s + (x.pain || 0), 0) / (recent.length || 1)

  const avgRpe =
    recent.reduce((s, x) => s + (x.rpe || 0), 0) / (recent.length || 1)

  const stops = recent.filter(s => s.stopped).length

  let pressureAdjustment = 0
  let volumeAdjustment: DecisionResult['volumeAdjustment'] = 'maintain'
  let blockSession = false
  let deloadRecommended = false
  const reasons: string[] = []

  /* ===============================
     HARD SAFETY BLOCK
  =============================== */

  if (riskLevel === 'high' && fatigue > 80) {
    blockSession = true
    reasons.push('High risk + extreme fatigue')
  }

  if (stops >= 3) {
    blockSession = true
    reasons.push('Repeated stop events')
  }

  /* ===============================
     PRESSURE AUTO CONTROL
  =============================== */

  if (fatigue > 70) {
    pressureAdjustment -= 10
    volumeAdjustment = 'decrease'
    reasons.push('Fatigue spike')
  }

  if (avgPain > 6) {
    pressureAdjustment -= 10
    volumeAdjustment = 'decrease'
    reasons.push('High pain trend')
  }

  if (avgRpe > 8) {
    pressureAdjustment -= 5
    reasons.push('High exertion trend')
  }

  /* ===============================
     MATCH PROTECTION
  =============================== */

  if ((nextMatchInDays ?? 99) <= 3) {
    pressureAdjustment -= 10
    volumeAdjustment = 'decrease'
    reasons.push('Match protection window')
  }

  /* ===============================
     DELOAD DETECTION
  =============================== */

  if (fatigue > 65 && avgRpe > 7) {
    deloadRecommended = true
    reasons.push('Accumulated stress detected')
  }

  return {
    pressureAdjustment,
    volumeAdjustment,
    blockSession,
    deloadRecommended,
    reasons
  }
}
