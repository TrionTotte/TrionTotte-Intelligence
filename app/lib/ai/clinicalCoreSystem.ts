/* =========================================================
   TRIONTOTTE CLINICAL CORE SYSTEM
   Powers:
   - Reports
   - Longitudinal AI
   - Physio Notes (SOAP)
   - Command Center metrics
   ========================================================= */

type Session = {
  createdAt: number
  painDuring?: number
  painAfter?: number
  rpe?: number
  recommendedPressure?: number
  exercises?: any[]
  status?: string
}

/* =========================================================
   COMPLIANCE
   ========================================================= */
export function computeCompliance(sessions: Session[]) {
  if (!sessions?.length) return 100

  const last5 = sessions.slice(-5)
  const completed = last5.filter(s => s.status === 'completed').length

  return Math.round((completed / last5.length) * 100)
}

/* =========================================================
   LONGITUDINAL AI (6–12 WEEK TRAJECTORY)
   ========================================================= */
export function longitudinalAI(sessions: Session[]) {
  if (!sessions?.length) {
    return {
      trajectory: 'unknown',
      prediction: 'Insufficient data',
      risk: 'unknown'
    }
  }

  const last5 = sessions.slice(-5)

  const avgPain =
    last5.reduce((sum, s) => sum + (s.painAfter ?? 0), 0) / last5.length

  const avgRpe =
    last5.reduce((sum, s) => sum + (s.rpe ?? 0), 0) / last5.length

  let trajectory = 'stable'
  let risk = 'low'

  if (avgPain < 3 && avgRpe < 6) {
    trajectory = 'improving'
  }

  if (avgPain > 6 || avgRpe > 8) {
    trajectory = 'declining'
    risk = 'high'
  }

  return {
    trajectory,
    risk,
    prediction:
      trajectory === 'improving'
        ? 'Return-to-function accelerating'
        : trajectory === 'declining'
        ? 'Risk of overload accumulating'
        : 'Stable adaptation pattern'
  }
}

/* =========================================================
   PHYSIO NOTES AI (SOAP GENERATOR)
   ========================================================= */
export function generateSOAPNotes(
  patientName: string,
  session: Session
) {
  const pain = session.painAfter ?? 0
  const rpe = session.rpe ?? 0

  const subjective = `Patient reports post-session pain level ${pain}/10.`
  const objective = `Session completed at ${session.recommendedPressure} mmHg with perceived exertion ${rpe}/10.`
  const assessment =
    pain <= 3
      ? 'Positive adaptation to BFR stimulus.'
      : pain >= 7
      ? 'Elevated response. Monitor closely.'
      : 'Moderate response. Continue progression carefully.'

  const plan =
    pain <= 3
      ? 'Progress loading next session.'
      : pain >= 7
      ? 'Reduce intensity next session.'
      : 'Maintain protocol.'

  return {
    subjective,
    objective,
    assessment,
    plan,
    fullNote: `
S: ${subjective}
O: ${objective}
A: ${assessment}
P: ${plan}
    `.trim()
  }
}

/* =========================================================
   AUTO SESSION REPORT BUILDER
   ========================================================= */
export function buildSessionReport(
  patientName: string,
  session: Session,
  compliance: number,
  trajectory: any
) {
  return {
    title: `BFR Session Report`,
    patient: patientName,
    date: new Date(session.createdAt).toLocaleDateString(),

    metrics: {
      painAfter: session.painAfter ?? 0,
      rpe: session.rpe ?? 0,
      pressure: session.recommendedPressure ?? 0
    },

    compliance,
    trajectory: trajectory.trajectory,
    prediction: trajectory.prediction
  }
}

/* =========================================================
   COMMAND CENTER METRICS
   ========================================================= */
export function computeCommandCenterStats(patientsOrAthletes: any[]) {
  let total = patientsOrAthletes.length
  let highRisk = 0
  let avgCompliance = 0

  for (const p of patientsOrAthletes) {
    const sessions = p.sessions || []

    const compliance = computeCompliance(sessions)
    avgCompliance += compliance

    const long = longitudinalAI(sessions)

    if (long.risk === 'high') {
      highRisk++
    }
  }

  return {
    totalProfiles: total,
    highRiskCount: highRisk,
    avgCompliance:
      total === 0 ? 0 : Math.round(avgCompliance / total)
  }
}
