type PerformanceProfile = {
  rhr?: number | null
  hrv?: number | null
  vo2max?: number | null
  sprintSpeed?: number | null
  acceleration?: number | null
  totalDistanceWeekly?: number | null
}

type AdaptiveProfile = {
  learningConfidence?: number
  pressureTolerance?: number
  fatigueSensitivity?: number
  painSensitivity?: number
  recoverySpeed?: number
  stopRiskScore?: number
}

/* ===============================
   CORE DATA HELPERS
================================ */

function lastSessions(sessions: any[], n: number) {
  return sessions.slice(-n)
}

/* ===============================
   ACUTE LOAD
================================ */

export function acuteLoad(sessions: any[]) {
  const last7Days = Date.now() - 7 * 24 * 60 * 60 * 1000

  return sessions
    .filter(s => s.createdAt > last7Days)
    .reduce((sum, s) => sum + (s.rpe || 0), 0)
}

/* ===============================
   CHRONIC LOAD
================================ */

export function chronicLoad(sessions: any[]) {
  const last28 = Date.now() - 28 * 24 * 60 * 60 * 1000

  return sessions
    .filter(s => s.createdAt > last28)
    .reduce((sum, s) => sum + (s.rpe || 0), 0)
}

/* ===============================
   ACWR
================================ */

export function acwr(sessions: any[]) {
  const acute = acuteLoad(sessions)
  const chronic = chronicLoad(sessions)
  if (!chronic) return 1
  return +(acute / chronic).toFixed(2)
}

/* ===============================
   FATIGUE INDEX (ELITE + ADAPTIVE)
================================ */

export function fatigueIndex(
  sessions: any[],
  perf?: PerformanceProfile,
  ctx?: { position?: string | null },
  adaptive?: AdaptiveProfile
) {
  const recent = lastSessions(sessions, 5)
  if (!recent.length) return 0

  let score =
    recent.reduce(
      (sum, s) => sum + (s.rpe || 0) * 6 + (s.pain || 0) * 4,
      0
    ) / recent.length

  const pos = ctx?.position?.toLowerCase() || ''

  if (perf) {
    if (pos.includes('goal')) {
      if (perf.acceleration != null && perf.acceleration > 6) score += 7
    }

    if (pos.includes('wing') || pos.includes('striker') || pos.includes('forward')) {
      if (perf.sprintSpeed != null && perf.sprintSpeed > 32) score += 8
    }

    if (pos.includes('mid')) {
      if (perf.totalDistanceWeekly != null && perf.totalDistanceWeekly > 45) score += 10
    }

    if (pos.includes('back') || pos.includes('defender')) {
      if (perf.acceleration != null && perf.acceleration > 7) score += 6
    }
  }

  /* ===== ADAPTIVE BASELINE ===== */
  if (adaptive) {
    if (adaptive.fatigueSensitivity != null)
      score += (adaptive.fatigueSensitivity - 50) * 0.15

    if (adaptive.recoverySpeed != null)
      score -= (adaptive.recoverySpeed - 50) * 0.12

    if (adaptive.painSensitivity != null)
      score += (adaptive.painSensitivity - 50) * 0.1
  }

  return Math.min(100, Math.round(score))
}

/* ===============================
   PAIN TREND
================================ */

export function painTrend(sessions: any[]) {
  const recent = lastSessions(sessions, 5)
  if (recent.length < 2) return 'stable'

  const first = recent[0]?.pain || 0
  const last = recent[recent.length - 1]?.pain || 0

  if (last > first + 2) return 'worsening'
  if (last < first - 2) return 'improving'
  return 'stable'
}

/* ===============================
   STOP RISK
================================ */

export function stopRisk(sessions: any[]) {
  const last7 = Date.now() - 7 * 24 * 60 * 60 * 1000
  return sessions.filter(s => s.stopped && s.createdAt > last7).length
}

/* ===============================
   SESSION DENSITY
================================ */

export function sessionDensity(sessions: any[]) {
  const last7 = Date.now() - 7 * 24 * 60 * 60 * 1000
  return sessions.filter(s => s.createdAt > last7).length
}

/* ===============================
   RECOVERY VELOCITY
================================ */

export function recoveryVelocity(
  sessions: any[],
  perf?: PerformanceProfile
) {

  const recent = lastSessions(sessions, 6)
  if (recent.length < 3) return 50

  const painDrop =
    (recent[0]?.pain || 0) - (recent[recent.length - 1]?.pain || 0)

  return Math.max(0, Math.min(100, 50 + painDrop * 10))
}

/* ===============================
   READINESS STABILITY
================================ */

export function readinessStability(sessions: any[]) {
  const recent = lastSessions(sessions, 6)

  const variance =
    recent.reduce(
      (sum, s) => sum + Math.abs((s.rpe || 0) - 5),
      0
    ) / recent.length

  return Math.max(0, 100 - variance * 15)
}

/* ===============================
   LOAD TOLERANCE
================================ */

export function loadToleranceScore(
  sessions: any[],
  perf?: PerformanceProfile,
  ctx?: { position?: string | null },
  adaptive?: AdaptiveProfile
) {
  const fatigue = fatigueIndex(sessions, perf, ctx, adaptive)
  const stops = stopRisk(sessions)

  let score = 100 - fatigue
  score -= stops * 10

  return Math.max(20, Math.min(100, Math.round(score)))
}

/* ===============================
   RTP CONFIDENCE (ELITE + ADAPTIVE)
================================ */

export function rtpConfidence(
  sessions: any[],
  perf?: PerformanceProfile,
  ctx?: { position?: string | null },
  adaptive?: AdaptiveProfile
) {
  const fatigue = fatigueIndex(sessions, perf, ctx, adaptive)
  const trend = painTrend(sessions)
  const stops = stopRisk(sessions)

  let score = 100 - fatigue

  if (trend === 'worsening') score -= 20
  if (trend === 'improving') score += 10

  score -= stops * 5

  const pos = ctx?.position?.toLowerCase() || ''

  if (perf) {
    if (pos.includes('wing') || pos.includes('striker') || pos.includes('forward')) {
      if (perf.sprintSpeed != null && perf.sprintSpeed > 30) score -= 6
    }

    if (pos.includes('mid')) {
      if (perf.vo2max != null && perf.vo2max < 42) score -= 8
    }

    if (pos.includes('back') || pos.includes('defender')) {
      if (perf.acceleration != null && perf.acceleration < 5) score -= 6
    }
  }

  /* ===== ADAPTIVE RTP BASELINE ===== */
  if (adaptive) {
    if (adaptive.recoverySpeed != null)
      score += (adaptive.recoverySpeed - 50) * 0.1

    if (adaptive.stopRiskScore != null)
      score -= adaptive.stopRiskScore * 0.2
  }

  return Math.max(20, Math.min(100, Math.round(score)))
}
