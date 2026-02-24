export type InterpretableSession = {
  pressurePercent?: number
  rpe?: number
  painDuring?: number
  painAfter?: number
  outcomeNotes?: string
  notes?: string
  exercises?: {
    name: string
    sets: number
    reps: number
  }[]
}

type Interpretation = {
  safety: 'safe' | 'caution' | 'unsafe'
  fatigueImpact: 'low' | 'moderate' | 'high'
  progressionAdvice: string
  confidence: 'high' | 'medium' | 'low'
}

export function interpretSession(
  current: InterpretableSession,
  previousSessions: InterpretableSession[] = []
): Interpretation {
  const pressure = current.pressurePercent ?? 0
  const rpe = current.rpe ?? 0
  const painAfter = current.painAfter ?? 0

  const getVolume = (s: InterpretableSession) =>
    s.exercises?.reduce(
      (sum, ex) => sum + (ex.sets ?? 0) * (ex.reps ?? 0),
      0
    ) ?? 0

  const recentVolume = previousSessions
    .slice(-3)
    .reduce((sum, s) => sum + getVolume(s), 0)

  const currentVolume = getVolume(current)

  const fatigueIndex = currentVolume + recentVolume

  /* ================= SAFETY ================= */

  let safety: Interpretation['safety'] = 'safe'

  if (pressure > 80) safety = 'unsafe'
  else if (pressure > 70) safety = 'caution'

  /* ================= FATIGUE ================= */

  let fatigueImpact: Interpretation['fatigueImpact'] = 'low'
  if (fatigueIndex > 250) fatigueImpact = 'high'
  else if (fatigueIndex > 150) fatigueImpact = 'moderate'

  /* ================= PROGRESSION ================= */

  let progressionAdvice = 'Maintain current load'

  if (safety === 'safe' && fatigueImpact === 'low') {
    progressionAdvice = 'Progress volume or intensity next session'
  }

  if (fatigueImpact === 'high') {
    progressionAdvice = 'Reduce volume or extend recovery'
  }

  return {
    safety,
    fatigueImpact,
    progressionAdvice,
    confidence: 'high',
  }
}
