type Session = {
  pressure?: number
  pain?: number
  painAfter?: number
  rpe?: number
  stopped?: boolean
}

type AdaptiveProfile = {
  learningConfidence: number
  pressureTolerance: number
  fatigueSensitivity: number
  painSensitivity: number
  recoverySpeed: number
  stopRiskScore: number
}

export function updateAdaptiveProfile(
  sessions: Session[],
  existing?: AdaptiveProfile
): AdaptiveProfile {
  if (!sessions.length) {
    return existing || {
      learningConfidence: 0,
      pressureTolerance: 60,
      fatigueSensitivity: 50,
      painSensitivity: 50,
      recoverySpeed: 50,
      stopRiskScore: 0
    }
  }

  const recent = sessions.slice(-12)

  const avgPressure =
    recent.reduce((s, x) => s + (x.pressure || 0), 0) / recent.length

  const avgPain =
    recent.reduce((s, x) => s + (x.painAfter ?? x.pain ?? 0), 0) / recent.length

  const avgRpe =
    recent.reduce((s, x) => s + (x.rpe || 0), 0) / recent.length

  const stops = recent.filter(s => s.stopped).length

  /* ===============================
     LEARNING METRICS
  =============================== */

  const pressureTolerance = Math.round(
    avgPressure - avgPain * 2
  )

  const fatigueSensitivity = Math.round(
    avgRpe * 10
  )

  const painSensitivity = Math.round(
    avgPain * 10
  )

  const recoverySpeed = Math.round(
    100 - avgPain * 8
  )

  const stopRiskScore = Math.round(
    (stops / recent.length) * 100
  )

  const learningConfidence = Math.min(
    100,
    sessions.length * 8
  )

  return {
    learningConfidence,
    pressureTolerance: clamp(pressureTolerance, 40, 80),
    fatigueSensitivity: clamp(fatigueSensitivity, 0, 100),
    painSensitivity: clamp(painSensitivity, 0, 100),
    recoverySpeed: clamp(recoverySpeed, 0, 100),
    stopRiskScore
  }
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}
