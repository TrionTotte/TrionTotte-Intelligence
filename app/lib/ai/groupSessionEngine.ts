import { fatigueIndex, acwr } from './elitePerformanceEngine'
import { calculatePatientRisk } from './patientRiskScore'
import { predictMatchReadiness } from './matchReadinessEngine'

type Athlete = {
  id: string
  fullName: string
  position?: string | null
  seasonPhase?:
    | 'rehab'
    | 'return_to_play'
    | 'preseason'
    | 'in_season'
    | null
  sessions?: any[]
  notes?: string | null
}

type GroupResult = {
  athleteId: string
  name: string

  tier: 'full' | 'modified' | 'protect'

  pressure: number
  intensity: 'high' | 'moderate' | 'low'

  flags: string[]
}

export function buildEliteGroupSession(athletes: Athlete[]): GroupResult[] {
  return athletes.map(a => {
    const sessions = a.sessions || []

    const readiness = predictMatchReadiness({
      sessions: sessions,
      position: a.position ?? null,
      seasonPhase: a.seasonPhase ?? null,
    })

    const fatigue = fatigueIndex(sessions)
    const load = acwr(sessions)
    const risk = calculatePatientRisk(sessions)

    const flags: string[] = []

    /* ===============================
       PROTECTION LOGIC
    =============================== */

    if (risk.level === 'high') flags.push('High injury risk')
    if (fatigue > 70) flags.push('High fatigue')
    if (load > 1.5) flags.push('Load spike detected')
    if (readiness.score < 40) flags.push('Low readiness')

    /* ===============================
       TIER CLASSIFICATION
    =============================== */

    let tier: 'full' | 'modified' | 'protect' = 'full'

    if (
      risk.level === 'high' ||
      fatigue > 80 ||
      readiness.score < 35
    ) {
      tier = 'protect'
    } else if (
      risk.level === 'moderate' ||
      fatigue > 60 ||
      load > 1.3 ||
      readiness.score < 60
    ) {
      tier = 'modified'
    }

    /* ===============================
       PRESSURE INTELLIGENCE
    =============================== */

    let pressure = 60

    if (tier === 'full') pressure = 70
    if (tier === 'modified') pressure = 60
    if (tier === 'protect') pressure = 50

    /* ===============================
       INTENSITY SELECTION
    =============================== */

    let intensity: 'high' | 'moderate' | 'low' = 'moderate'

    if (tier === 'full' && readiness.score > 75) {
      intensity = 'high'
    }

    if (tier === 'protect') {
      intensity = 'low'
    }

    return {
      athleteId: a.id,
      name: a.fullName,
      tier,
      pressure,
      intensity,
      flags
    }
  })
}
