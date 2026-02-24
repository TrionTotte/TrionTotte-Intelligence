import { EXERCISE_SEED } from '../exercises/exerciseSeed'

type Inputs = {
  patient: any
  readinessScore?: number
  lastSessionPain?: number
  exerciseLibrary :any []
    injury_muscle_group?: string | null
    sport?: string | null
    position?: string | null
    seasonPhase?: 'rehab' | 'return_to_play' | 'preseason' | 'in_season' | null
  }


/* =============================
   MUSCLE GROUP NORMALIZER
   Converts clinical terms → seed bodyPart labels
============================= */
function normalizeBodyPart(group?: string | null): string {
  if (!group) return 'general'

  const g = group.toLowerCase()

  if (g.includes('elbow') || g.includes('forearm')) return 'forearm'
  if (g.includes('shoulder')) return 'shoulder'
  if (g.includes('knee') || g.includes('acl') || g.includes('quad')) return 'quad'
  if (g.includes('hamstring')) return 'hamstring'
  if (g.includes('calf') || g.includes('ankle')) return 'calf'
  if (g.includes('back')) return 'back'

  return g
}

export function generateExercisePlan(input: Inputs) {
  let pool: any[] = EXERCISE_SEED

  const rawBodyPart = input.patient.injury_muscle_group
  const bodyPart = normalizeBodyPart(rawBodyPart)

  const recovery = input.readinessScore ?? 70

  /* =============================
     BODY PART FILTER
     Supports BOTH:
     - bodyPart (new schema)
     - muscle_group (old schema)
  ============================= */
  if (bodyPart && bodyPart !== 'general') {
    const filtered = pool.filter((e: any) => {
      const part =
        (e.bodyPart || e.muscle_group || '').toLowerCase()
      return part === bodyPart
    })

    if (filtered.length > 0) {
      pool = filtered
    }
  }

  /* =============================
     RECOVERY-BASED LOAD CONTROL
  ============================= */
  if (recovery < 40) {
    pool = pool.slice(0, 3)
  } 
  else if (recovery < 70) {
    pool = pool.slice(0, 4)
  }

  /* =============================
     FINAL SAFETY FALLBACK
  ============================= */
  if (pool.length === 0) {
    pool = EXERCISE_SEED
  }

  /* =============================
     OUTPUT
  ============================= */
  const selected = pool.slice(0, 4)

  return {
    exercises: selected,
    focusArea: bodyPart || 'general',
    intensityTier:
      recovery > 75 ? 'high' :
      recovery > 45 ? 'moderate' : 'low',
    protocolStyle: input.patient.seasonPhase || 'rehab'
  }
}
