type Session = {
  pain?: number
  rpe?: number
  createdAt: number
}

type PerformanceProfile = {
  rhr?: number | null
  hrv?: number | null
  vo2max?: number | null
  sprintSpeed?: number | null
  acceleration?: number | null
  totalDistanceWeekly?: number | null
}

type RecoveryInput =
  | Session[]
  | {
      sessions?: Session[]
      performanceProfile?: PerformanceProfile
    }

export function generateAthleteRecovery(input: RecoveryInput = []) {
  /* ===============================
     SUPPORT BOTH CALL STYLES
     OLD: generateAthleteRecovery(sessions)
     NEW: generateAthleteRecovery({ sessions, performanceProfile })
  ================================ */

  const sessions: Session[] = Array.isArray(input)
    ? input
    : input.sessions || []

  const perf: PerformanceProfile | undefined = Array.isArray(input)
    ? undefined
    : input.performanceProfile

  /* ===============================
     NO SESSIONS
  ================================ */

  if (!sessions.length) {
    return {
      score: 100,
      state: 'ready' as const,
      message: 'No fatigue detected'
    }
  }

  const last = sessions[sessions.length - 1]

  let score = 100

  const pain = last?.pain ?? 0
  const rpe = last?.rpe ?? 0

  /* ===============================
     CORE LOAD MODEL
  ================================ */

  score -= pain * 6
  score -= rpe * 4

  /* ===============================
     ELITE PHYSIOLOGY SIGNALS
  ================================ */

  if (perf) {
    // HRV low → poor recovery
    if (perf.hrv != null && perf.hrv < 38) score -= 10

    // High resting HR → systemic fatigue
    if (perf.rhr != null && perf.rhr > 76) score -= 8

    // Strong aerobic base → faster recovery
    if (perf.vo2max != null && perf.vo2max > 55) score += 6
  }

  /* ===============================
     TREND CHECK (LAST 3 SESSIONS)
  ================================ */

  if (sessions.length >= 3) {
    const p1 = sessions[sessions.length - 1]?.pain ?? 0
    const p2 = sessions[sessions.length - 2]?.pain ?? 0
    const p3 = sessions[sessions.length - 3]?.pain ?? 0

    if (p1 > p2 && p2 > p3) {
      score -= 12
    }
  }

  score = Math.max(0, Math.min(100, Math.round(score)))

  /* ===============================
     STATE LOGIC
  ================================ */

  let state: 'ready' | 'caution' | 'recover' = 'ready'
  let message = 'Athlete in strong recovery state'

  if (score < 75) {
    state = 'caution'
    message = 'Monitor fatigue — reduce volume'
  }

  if (score < 55) {
    state = 'recover'
    message = 'Recovery required — avoid heavy load'
  }

  return { score, state, message }
}
