type Session = {
  createdAt: number
  pain?: number
  rpe?: number
}

type Athlete = {
  sport?: string | null
  position?: string | null
  nextMatchInDays?: number | null
  injuryHistory?: string[] | null
  sessions?: Session[]
}

type Inputs = {
  athlete: Athlete
  recoveryScore: number
  injuryRiskLevel: 'low' | 'moderate' | 'high'
  rtpDays?: number | null
}

type AvailabilityOutput = {
  medicalStatus: 'FULL' | 'MONITOR' | 'PROTECTED' | 'HIGH_RISK' | 'REHAB'
  coachStatus: 'FULL' | 'MODIFIED' | 'LIMITED' | 'NOT_AVAILABLE'
  availabilityScore: number
  protectionLevel: 'none' | 'soft' | 'active'
  loadAdjustment: number
  bfrIntensity: 'normal' | 'reduced' | 'recovery'
  riskDrivers: string[]
  explanations: {
    coach: string
    physio: string
    director: string
  }
}

/* ================================
   BASELINE WINDOW (Progressive)
================================ */
function getBaselineWindow(sessionCount: number) {
  if (sessionCount <= 3) return 3
  if (sessionCount <= 6) return 5
  if (sessionCount <= 12) return 10
  return 20
}

/* ================================
   TREND ANALYSIS
================================ */
function analyzeTrends(sessions: Session[]) {
  if (sessions.length < 2) return { painTrend: 0, rpeTrend: 0 }

  const last = sessions[sessions.length - 1]
  const prev = sessions[sessions.length - 2]

  return {
    painTrend: (last.pain ?? 0) - (prev.pain ?? 0),
    rpeTrend: (last.rpe ?? 0) - (prev.rpe ?? 0)
  }
}

/* ================================
   SPIKE DETECTION
================================ */
function detectSpike(painTrend: number, rpeTrend: number) {
  return painTrend >= 3 || rpeTrend >= 3
}

/* ================================
   MATCH PROXIMITY PROTECTION
================================ */
function getMatchProtection(nextMatchInDays?: number | null) {
  if (!nextMatchInDays) return 'none'
  if (nextMatchInDays <= 2) return 'high'
  if (nextMatchInDays <= 5) return 'moderate'
  return 'none'
}

/* ================================
   MAIN ENGINE
================================ */
export function generateAthleteAvailability(
  input: Inputs
): AvailabilityOutput {
  const { athlete, recoveryScore, injuryRiskLevel, rtpDays } = input

  const sessions = athlete.sessions || []
  const sessionCount = sessions.length
  const windowSize = getBaselineWindow(sessionCount)

  const recentSessions = sessions.slice(-windowSize)

  const { painTrend, rpeTrend } = analyzeTrends(recentSessions)
  const spike = detectSpike(painTrend, rpeTrend)
  const matchProtection = getMatchProtection(athlete.nextMatchInDays)

  let availabilityScore = recoveryScore

  const riskDrivers: string[] = []

  /* =============================
     BASELINE ADJUSTMENTS
  ============================ */

  if (injuryRiskLevel === 'high') {
    availabilityScore -= 20
    riskDrivers.push('High injury risk level')
  }

  if (injuryRiskLevel === 'moderate') {
    availabilityScore -= 10
    riskDrivers.push('Moderate injury risk')
  }

  if (painTrend > 1) {
    availabilityScore -= 10
    riskDrivers.push('Pain increasing')
  }

  if (rpeTrend > 1) {
    availabilityScore -= 8
    riskDrivers.push('RPE increasing')
  }

  if (spike) {
    availabilityScore -= 15
    riskDrivers.push('Acute spike detected')
  }

  if (matchProtection === 'high') {
    availabilityScore -= 10
    riskDrivers.push('Match proximity protection')
  }

  if (rtpDays && rtpDays > 0) {
    availabilityScore -= 15
    riskDrivers.push('Return-to-play phase')
  }

  availabilityScore = Math.max(0, Math.min(100, availabilityScore))

  /* =============================
     MEDICAL STATUS (Aggressive)
  ============================ */

  let medicalStatus: AvailabilityOutput['medicalStatus'] = 'FULL'

  if (availabilityScore < 35) medicalStatus = 'HIGH_RISK'
  else if (availabilityScore < 55) medicalStatus = 'PROTECTED'
  else if (availabilityScore < 70) medicalStatus = 'MONITOR'

  if (rtpDays && rtpDays > 0) medicalStatus = 'REHAB'

  /* =============================
     COACH STATUS (Stable)
  ============================ */

  let coachStatus: AvailabilityOutput['coachStatus'] = 'FULL'

  if (availabilityScore < 40) coachStatus = 'NOT_AVAILABLE'
  else if (availabilityScore < 60) coachStatus = 'LIMITED'
  else if (availabilityScore < 75) coachStatus = 'MODIFIED'

  /* =============================
     PROTECTION LEVEL
  ============================ */

  let protectionLevel: AvailabilityOutput['protectionLevel'] = 'none'
  let loadAdjustment = 0
  let bfrIntensity: AvailabilityOutput['bfrIntensity'] = 'normal'

  if (medicalStatus === 'HIGH_RISK') {
    protectionLevel = 'active'
    loadAdjustment = -20
    bfrIntensity = 'recovery'
  } else if (medicalStatus === 'PROTECTED') {
    protectionLevel = 'soft'
    loadAdjustment = -10
    bfrIntensity = 'reduced'
  } else if (matchProtection === 'high') {
    protectionLevel = 'soft'
    loadAdjustment = -10
    bfrIntensity = 'reduced'
  }

  /* =============================
     EXPLANATIONS (Tiered)
  ============================ */

  const coachExplanation =
    medicalStatus === 'FULL'
      ? 'Ready for training'
      : `Adjusted due to: ${riskDrivers.slice(0, 2).join(', ')}`

  const physioExplanation =
    riskDrivers.length === 0
      ? 'Stable performance indicators'
      : riskDrivers.join(' • ')

  const directorExplanation =
    medicalStatus === 'FULL'
      ? 'Squad availability stable'
      : `${medicalStatus} — intervention recommended`

  return {
    medicalStatus,
    coachStatus,
    availabilityScore,
    protectionLevel,
    loadAdjustment,
    bfrIntensity,
    riskDrivers,
    explanations: {
      coach: coachExplanation,
      physio: physioExplanation,
      director: directorExplanation
    }
  }
}
