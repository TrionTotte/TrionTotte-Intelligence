import { POSITION_MUSCLE_MAP } from './positionMuscleMap'
import { getPhaseIntensity } from './phaseIntensity'
import { EXERCISE_SEED } from '../exercises/exerciseSeed'
import { getPositionProfile } from './positionIntelligence'


export function generateAthleteBFRSession(input: {
  sport?: string | null
  position?: string | null
  seasonPhase?: string | null
  readiness?: number
  riskLevel?: 'low' | 'moderate' | 'high'
  fatigueScore?: number
  nextMatchInDays?: number | null
  stopEvents?: number
  sessions?: any[]
  bfrEnabled?: boolean   // ← add this line
}) {

  const profile = getPositionProfile(
  input.sport || null,
  input.position || null
)
const isBFR = input.bfrEnabled !== false

let targetMuscles: string[] = []

if (profile?.primaryMuscles?.length) {
  targetMuscles = profile.primaryMuscles
} else if (input.seasonPhase === 'rehab') {
  targetMuscles = POSITION_MUSCLE_MAP['rehab']
} else {
  console.warn(
    '⚠️ Position Intelligence missing for:',
    input.sport,
    input.position
  )
  return null
}


console.log('AI DEBUG → Position:', input.position)

console.log('AI DEBUG → Target Muscles:', targetMuscles)





  const intensityTier = getPhaseIntensity(input.seasonPhase)

  const history = input.sessions || []

  /* ===============================
     LEARNING SIGNALS
  =============================== */

  const avgPain =
    history.length === 0
      ? 0
      : history.reduce((s, x) => s + (x.pain || 0), 0) / history.length

  const avgRpe =
    history.length === 0
      ? 0
      : history.reduce((s, x) => s + (x.rpe || 0), 0) / history.length

  const stopCount = history.filter((s: any) => s.stopped).length

  const toleranceScore =
    avgPain < 3 && avgRpe < 6 && stopCount === 0
      ? 'high'
      : avgPain > 6 || avgRpe > 8 || stopCount >= 2
      ? 'low'
      : 'moderate'

  /* ===============================
     BASE EXERCISE POOL (POSITION → MUSCLE)
  =============================== */

let pool = EXERCISE_SEED.filter(e =>
  targetMuscles.some(m =>
    e.bodyPart.toLowerCase().includes(m.toLowerCase()) ||
    m.toLowerCase().includes(e.bodyPart.toLowerCase())
  )
)

if (pool.length === 0) pool = EXERCISE_SEED



  if (pool.length === 0) pool = EXERCISE_SEED

  /* ===============================
     VOLUME ENGINE (ADAPTIVE)
  =============================== */

  let exerciseCount = 4
  let sets = 4
  let reps = 15

  if (toleranceScore === 'low') {
    exerciseCount = 2
    sets = 3
    reps = 12
  }

  if (toleranceScore === 'high' && intensityTier === 'high') {
    exerciseCount = 5
    sets = 4
    reps = 15
  }

  /* SAFETY OVERRIDES */

  if (input.riskLevel === 'high') {
    exerciseCount = 2
    sets = 3
    reps = 12
  }

  if ((input.fatigueScore ?? 0) > 70) {
    exerciseCount = 2
    sets = 3
    reps = 12
  }

  if ((input.stopEvents ?? 0) >= 2) {
    exerciseCount = 2
    sets = 3
    reps = 10
  }

  if ((input.nextMatchInDays ?? 99) <= 2) {
    exerciseCount = 2
    sets = 2
    reps = 15
  }

  if (input.seasonPhase === 'rehab') {
    exerciseCount = 2
    sets = 3
    reps = 12
  }

  /* ===============================
     🔥 DYNAMIC EXERCISE VARIATION
     Prevents same list every session
  =============================== */

  const shuffledPool = [...pool].sort(() => Math.random() - 0.5)

  const exercises = shuffledPool.slice(0, exerciseCount).map(e => ({
    ...e,
    sets,
    reps
  }))

  /* ===============================
     PRESSURE ENGINE (LEARNING)
  =============================== */

  let pressurePercent = 0

if (isBFR) {

  pressurePercent =
    input.riskLevel === 'high' ? 45 :
    intensityTier === 'high' ? 70 :
    intensityTier === 'moderate' ? 60 :
    50

  if ((input.fatigueScore ?? 0) > 70) pressurePercent -= 10
  if ((input.stopEvents ?? 0) >= 2) pressurePercent -= 10
  if ((input.nextMatchInDays ?? 99) <= 2) pressurePercent = 45
  if (input.seasonPhase === 'rehab') pressurePercent = 50

  if (toleranceScore === 'high' && input.riskLevel === 'low') {
    pressurePercent += 5
  }

  if (toleranceScore === 'low') {
    pressurePercent -= 5
  }

  pressurePercent = Math.max(40, Math.min(80, pressurePercent))
}
  

  /* ===============================
     SESSION BLOCK LOGIC
  =============================== */

  let blocked = false
  let blockReason = ''

  if (
    input.riskLevel === 'high' &&
    (input.fatigueScore ?? 0) > 80
  ) {
    blocked = true
    blockReason = 'High injury risk + extreme fatigue'
  }

  if ((input.stopEvents ?? 0) >= 3) {
    blocked = true
    blockReason = 'Repeated stop events detected'
  }

  /* ===============================
     RETURN SESSION
  =============================== */

  return {
    exercises,
    pressurePercent,
    targetMuscles,
    intensityTier,
    blocked,
    blockReason,
    toleranceScore,
    avgPain,
    avgRpe
  }
}
