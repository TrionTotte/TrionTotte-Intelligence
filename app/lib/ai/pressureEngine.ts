type Input = {
  pressurePercent: number
  lopLower?: number | null
  lopUpper?: number | null
  targetMuscles?: string[]
  sessions?: any[]
  fatigue?: number
  riskLevel?: 'low' | 'moderate' | 'high'
  recoveryScore?: number
}

/* ===============================
   DETECT LIMB FROM TARGET MUSCLES
=============================== */

function detectLimb(targetMuscles: string[] = []) {
  const lowerKeywords = [
    'quad', 'hamstring', 'calf', 'glute',
    'knee', 'ankle', 'groin'
  ]

  const upperKeywords = [
    'shoulder', 'arm', 'forearm', 'bicep',
    'tricep', 'elbow'
  ]

  const lowerHits = targetMuscles.filter(m =>
    lowerKeywords.some(k => m.toLowerCase().includes(k))
  ).length

  const upperHits = targetMuscles.filter(m =>
    upperKeywords.some(k => m.toLowerCase().includes(k))
  ).length

  return lowerHits >= upperHits ? 'lower' : 'upper'
}

/* ===============================
   ADAPTIVE LEARNING ADJUSTMENT
=============================== */

function adaptiveAdjustment({
  sessions = [],
  fatigue = 0,
  riskLevel = 'low',
  recoveryScore = 70
}: any) {
  if (!sessions.length) return 0

  const avgPain =
    sessions.reduce((s: number, x: any) => s + (x.pain || 0), 0) /
    sessions.length

  const avgRpe =
    sessions.reduce((s: number, x: any) => s + (x.rpe || 0), 0) /
    sessions.length

  const stopCount = sessions.filter((s: any) => s.stopped).length

  let adj = 0

  /* HIGH TOLERANCE → increase */
  if (avgPain < 3 && avgRpe < 6 && stopCount === 0 && recoveryScore > 70) {
    adj += 5
  }

  /* LOW TOLERANCE → decrease */
  if (avgPain > 6 || avgRpe > 8 || stopCount >= 2) {
    adj -= 8
  }

  /* FATIGUE PROTECTION */
  if (fatigue > 70) adj -= 10
  else if (fatigue > 50) adj -= 5

  /* INJURY RISK PROTECTION */
  if (riskLevel === 'high') adj -= 10
  if (riskLevel === 'moderate') adj -= 5

  return adj
}

/* ===============================
   MAIN ENGINE
=============================== */

export function calculateActualPressure(input: Input) {
  const limb = detectLimb(input.targetMuscles)

  const lop =
    limb === 'lower'
      ? input.lopLower
      : input.lopUpper

  let percent = input.pressurePercent

  /* APPLY LEARNING AI */
  percent += adaptiveAdjustment({
    sessions: input.sessions,
    fatigue: input.fatigue,
    riskLevel: input.riskLevel,
    recoveryScore: input.recoveryScore
  })

  percent = Math.max(40, Math.min(80, percent))

  if (!lop) {
    return {
      mmhg: null,
      limb,
      percent,
      missing: true
    }
  }

  const mmhg = Math.round((percent / 100) * lop)

  return {
    mmhg,
    limb,
    percent,
    missing: false
  }
}
