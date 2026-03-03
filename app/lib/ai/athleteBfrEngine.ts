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
console.log('🔥 PROFILE RETURNED →', JSON.stringify(profile, null, 2))
const isBFR = input.bfrEnabled !== false

let targetMuscles: string[] = []

if (profile?.primaryMuscles?.length) {
  targetMuscles = [
  ...profile.primaryMuscles,
  ...(profile.secondaryMuscles || []).slice(0, 1)
]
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
/* ===============================
   ELITE MUSCLE MATCHING
=============================== */

/* ===============================
   ELITE ACTION-BASED SCORING
=============================== */

/* ===============================
   ELITE ACTION + MUSCLE SCORING
=============================== */

const dominantActions = profile.dominantActions || []

// 1️⃣ Base scoring
const scoredPool = EXERCISE_SEED.map(ex => {

  let score = 0

  // Action match
  dominantActions.forEach(action => {
    if (ex.performanceTags?.includes(action as any)) {
      score += 3
    }
  })

  // Primary muscle
  if (profile.primaryMuscles.includes(ex.bodyPart)) {
    score += 2
  }

  // Secondary muscle
  if (profile.secondaryMuscles?.includes(ex.bodyPart)) {
    score += 1
  }

  return { ...ex, score }
})

/* ===============================
   FORCE DEMAND ADJUSTMENT
=============================== */

if (profile.loadType === 'explosive') {
  scoredPool.forEach(e => {
    if (e.performanceTags?.includes('power_output')) {
      e.score += 2
    }
  })
}

/* ===============================
   FATIGUE PROTECTION
=============================== */

if ((input.fatigueScore ?? 0) > 70) {
  scoredPool.forEach(e => {
    if (e.performanceTags?.includes('power_output')) {
      e.score -= 3
    }
  })
}

/* ===============================
   STOP EVENT PROTECTION
=============================== */

if ((input.stopEvents ?? 0) >= 2) {
  scoredPool.forEach(e => {
    if (e.jointStress === 'high') {
      e.score -= 3
    }
  })
}

/* ===============================
   MATCH PROTECTION
=============================== */

if ((input.nextMatchInDays ?? 99) <= 2) {
  scoredPool.forEach(e => {
    if (e.performanceTags?.includes('power_output')) {
      e.score -= 4
    }
  })
}

/* ===============================
   BUILD FINAL POOL (AFTER ALL ADJUSTMENTS)
=============================== */

let pool = scoredPool
  .filter(e => e.score > 0)
  .sort((a, b) => b.score - a.score)/* ===============================
   POSITION PRIORITY FILTER
=============================== */

// 1️⃣ position specific first
/* ===============================
   POSITION + MUSCLE BALANCED POOL
=============================== */



// deduplicate
pool = Array.from(
  new Map(pool.map(e => [e.name, e])).values()
)

// LIMIT POOL SIZE to avoid flooding
pool = pool.slice(0, 8)



/* 4️⃣ FORCE DEMAND TIER */
if (profile.loadType === 'explosive') {
  scoredPool.forEach(e => {
    if (e.performanceTags?.includes('power_output')) {
      e.score += 2
    }
  })
}

/* 5️⃣ INJURY RISK PROTECTION */
if (profile.injuryRisk && profile.injuryRisk > 0.8) {
  scoredPool.forEach(e => {
    if (e.jointStress === 'high') {
      e.score -= 2
    }
  })
}

if ((input.nextMatchInDays ?? 99) <= 2) {
  scoredPool.forEach(e => {
    if (e.performanceTags?.includes('power_output')) {
      e.score -= 2
    }
  })
}

  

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

 /* ===============================
   ELITE PRIORITY SELECTION
=============================== */

const positionExercises = pool.filter(e =>
  e.positions?.includes(input.position as string)
)

const supportExercises = pool.filter(
  e => !e.positions?.includes(input.position as string)
)

// shuffle INSIDE groups only
const shuffle = (arr: any[]) =>
  [...arr].sort(() => Math.random() - 0.5)

/* ===============================
   ELITE POSITION RATIO CONTROL
=============================== */

// randomize inline without declaring shuffle
const primary = [...positionExercises]
  .sort(() => Math.random() - 0.5)

const maxSupport = Math.max(
  1,
  exerciseCount - primary.length
)

const secondary = [...supportExercises]
  .sort(() => Math.random() - 0.5)
  .slice(0, maxSupport)

// GK bias control
let orderedPool = [
  ...primary,
  ...secondary
]

// If explosive upper-dominant position (Goalkeeper),
// cap heavy posterior chain to 1
if (input.position === 'Goalkeeper') {

  const upper = orderedPool.filter(e =>
    ['shoulder','rotator_cuff','core'].includes(e.bodyPart)
  )

  const lower = orderedPool.filter(e =>
    !['shoulder','rotator_cuff','core'].includes(e.bodyPart)
  )

  orderedPool = [
    ...upper.slice(0, 3),
    ...lower.slice(0, 1)
  ]
}
/* ===============================
   UNIVERSAL ELITE POSITION BALANCE
=============================== */

const PRIMARY_PARTS = profile.primaryMuscles
const SUPPORT_PARTS = profile.secondaryMuscles || []

const primaryExercises = orderedPool.filter(e =>
  PRIMARY_PARTS.includes(e.bodyPart)
)

const supportExercisesBalanced = orderedPool.filter(e =>
  SUPPORT_PARTS.includes(e.bodyPart)
)

const generalExercises = orderedPool.filter(
  e =>
    !PRIMARY_PARTS.includes(e.bodyPart) &&
    !SUPPORT_PARTS.includes(e.bodyPart)
)

/*
Elite distribution:
70% primary
20% support
10% general
*/

const primaryTarget = Math.ceil(exerciseCount * 0.7)
const supportTarget = Math.ceil(exerciseCount * 0.2)
const generalTarget =
  exerciseCount -
  primaryTarget -
  supportTarget

orderedPool = [
  ...primaryExercises.slice(0, primaryTarget),
  ...supportExercisesBalanced.slice(0, supportTarget),
  ...generalExercises.slice(0, generalTarget)
]
const exercises = orderedPool
  .slice(0, exerciseCount)
  .map(e => ({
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
