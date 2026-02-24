/* =========================================
   TRIONTOTTE BFR CORE ENGINE
   Universal for:
   - Clinical
   - Athlete
   ========================================= */

type Profile = {
  type?: 'clinical' | 'athlete'
  lop?: number | null
  affectedLimb?: string | null
  dominantLimb?: string | null

  // safety flags
  hasDVT?: boolean
  hasHypertension?: boolean
  hasDiabetes?: boolean
  postSurgeryWeeks?: number | null
}

type SessionInput = {
  limb: 'arm' | 'leg'
  phase?: 'rehab' | 'strength' | 'return'
  overridePressure?: number | null
}

/* =========================================
   1️⃣ LIMB-SPECIFIC PRESSURE LOGIC
   ========================================= */

export function calculatePressure(
  profile: Profile,
  input: SessionInput
) {
  if (input.overridePressure) {
    return {
      pressure: input.overridePressure,
      source: 'override'
    }
  }

  const lop = profile.lop || 150
  let percent = 0.6

  if (input.limb === 'arm') percent = 0.45
  if (input.limb === 'leg') percent = 0.65

  if (input.phase === 'rehab') percent -= 0.1
  if (input.phase === 'return') percent += 0.05

  if (profile.type === 'clinical') percent -= 0.05

  return {
    pressure: Math.round(lop * percent),
    percent,
    source: 'auto'
  }
}

/* =========================================
   2️⃣ CONTRAINDICATION ENGINE
   ========================================= */

export function screenContraindications(profile: Profile) {
  const warnings: string[] = []
  let blocked = false

  if (profile.hasDVT) {
    blocked = true
    warnings.push('History of DVT')
  }

  if (profile.hasHypertension) {
    warnings.push('Hypertension – monitor pressure')
  }

  if (profile.hasDiabetes) {
    warnings.push('Diabetes – monitor circulation')
  }

  if ((profile.postSurgeryWeeks || 0) < 2) {
    warnings.push('Early post-op phase')
  }

  return {
    blocked,
    warnings
  }
}

/* =========================================
   3️⃣ SESSION PROTOCOL LIBRARY
   ========================================= */

export function getProtocol(phase?: string) {
  if (phase === 'rehab') {
    return {
      name: '30-15-15-15',
      sets: [30, 15, 15, 15],
      rest: 30
    }
  }

  if (phase === 'strength') {
    return {
      name: 'Strength BFR',
      sets: [15, 15, 15, 15],
      rest: 45
    }
  }

  if (phase === 'return') {
    return {
      name: 'Return-to-Play',
      sets: [20, 20, 15],
      rest: 30
    }
  }

  return {
    name: 'Standard',
    sets: [15, 15, 15, 15],
    rest: 30
  }
}

/* =========================================
   4️⃣ OCCLUSION TIME TRACKING
   ========================================= */

export function computeOcclusionTime(
  sets: number,
  rest: number
) {
  // approx model
  const perSet = 60
  const total =
    sets * perSet +
    (sets - 1) * rest

  return {
    seconds: total,
    minutes: Math.round(total / 60)
  }
}

/* =========================================
   5️⃣ LIMB-SPECIFIC ACTIVITY TRACKING
   ========================================= */

export function getLimbHistory(
  sessions: any[],
  limb: string
) {
  return sessions.filter(
    s => s.limb === limb
  )
}

/* =========================================
   6️⃣ COMPLIANCE SCORE
   ========================================= */

export function computeCompliance(
  sessions: any[]
) {
  if (!sessions?.length) return 0

  const completed = sessions.filter(
    s => s.status === 'completed'
  ).length

  return Math.round(
    (completed / sessions.length) * 100
  )
}
