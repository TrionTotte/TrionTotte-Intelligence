export type ReadinessInput = {
  sessions?: any[]
  position?: string | null
  seasonPhase?:
    | 'rehab'
    | 'return_to_play'
    | 'preseason'
    | 'in_season'
    | null

  recoveryScore?: number
  riskLevel?: 'low' | 'moderate' | 'high'
  nextMatchInDays?: number | null

  performanceProfile?: {
    rhr?: number | null
    hrv?: number | null
    vo2max?: number | null
    sprintSpeed?: number | null
    acceleration?: number | null
    totalDistanceWeekly?: number | null
  }
}

export function predictMatchReadiness(input: ReadinessInput) {
  let score = 100

  const sessions = input.sessions || []

  /* ================= ELITE TREND LAYER ================= */

  const last3 = sessions.slice(-3)

  const avgPain =
    last3.reduce((sum, s) => sum + (s?.pain ?? 0), 0) /
    (last3.length || 1)

  const avgRpe =
    last3.reduce((sum, s) => sum + (s?.rpe ?? 0), 0) /
    (last3.length || 1)

  /* ================= SESSION LOAD PENALTY ================= */

  score -= avgRpe * 3
  score -= avgPain * 5

  /* ================= RECOVERY PENALTY ================= */

  const recovery = input.recoveryScore ?? 100

  if (recovery < 70) score -= 15
  if (recovery < 50) score -= 25

  /* ================= RISK DOMINANCE ================= */

  if (input.riskLevel === 'moderate') score -= 18
  if (input.riskLevel === 'high') score -= 40

  /* ================= MATCH PROXIMITY ================= */

  if (input.nextMatchInDays != null) {
    if (input.nextMatchInDays <= 3) score -= 10
    if (input.nextMatchInDays <= 1) score -= 20
  }

  /* ================= ELITE PHYSIOLOGY LAYER ================= */

  const perf = input.performanceProfile

  if (perf) {
    // HRV low → fatigue
    if (perf.hrv != null && perf.hrv < 40) score -= 10

    // HRV high → readiness boost
    if (perf.hrv != null && perf.hrv > 80) score += 4

    // High RHR → under-recovered
    if (perf.rhr != null && perf.rhr > 75) score -= 8

    // Low RHR → good conditioning
    if (perf.rhr != null && perf.rhr < 55) score += 3

    // Aerobic engine
    if (perf.vo2max != null && perf.vo2max > 55) score += 6
    if (perf.vo2max != null && perf.vo2max < 40) score -= 8

    // Sprint capacity (explosive readiness)
    if (perf.sprintSpeed != null && perf.sprintSpeed > 32) score += 3

    // Weekly load support
    if (perf.totalDistanceWeekly != null && perf.totalDistanceWeekly < 10)
      score -= 4
  }

  /* ================= FINAL CLAMP ================= */

  score = Math.max(0, Math.min(100, Math.round(score)))

  /* ================= STATE ================= */

  let state: 'ready' | 'caution' | 'not_ready' = 'ready'
  let message = 'Likely match ready'

  if (score < 70) {
    state = 'caution'
    message = 'Monitor before selection'
  }

  if (score < 50) {
    state = 'not_ready'
    message = 'High reinjury risk'
  }

  return {
    score,
    state,
    message
  }
}
