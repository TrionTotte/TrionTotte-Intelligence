/* ===============================
   LIVE DECISION ENGINE
   TrionTotte BFR Performance Intelligence
================================ */

export type LiveDecisionInput = {
  mode: 'bfr' | 'normal'

  trainingContext: {
    type:
      | 'rehab'
      | 'strength'
      | 'field'
      | 'conditioning'
      | 'recovery'
    load?: 'bodyweight' | 'light' | 'moderate' | 'heavy' | 'max'
  }

  athlete: {
    phase?: 'rehab' | 'return' | 'performance'
    injuryRisk?: 'low' | 'medium' | 'high'
    positionRisk?: number
    baselineDeviation?: number
  }

  live: {
    fatigueScore: number
    pressureRisk: number
    occlusionRisk: number
    signalConfidence: number
  }
}

/* ===============================
   SESSION CONTEXT MULTIPLIER
   (Coach Intent Awareness)
================================ */

function getContextMultiplier(
  ctx: LiveDecisionInput['trainingContext']
) {
  switch (ctx.type) {

    // 🔴 Clinical protection
    case 'rehab':
      return 1.5

    // 🟠 Recovery sensitivity
    case 'recovery':
      return 1.3

    // 🟡 Conditioning tolerance
    case 'conditioning':
      return 1.15

    // 🟢 Field exposure
    case 'field':
      return 1.0

    // 🏋️ Strength depends on load
    case 'strength':
      switch (ctx.load) {
        case 'max':
          return 0.7

        case 'heavy':
          return 0.85

        case 'moderate':
          return 1.0

        case 'light':
          return 1.15

        case 'bodyweight':
          return 1.25

        default:
          return 1.0
      }

    default:
      return 1.0
  }
}

/* ===============================
   ATHLETE MODIFIER
================================ */

function getAthleteModifier(
  athlete: LiveDecisionInput['athlete']
) {
  let m = 1

  if (athlete.phase === 'rehab') m += 0.25
  if (athlete.injuryRisk === 'high') m += 0.2

  if (athlete.baselineDeviation)
    m += athlete.baselineDeviation * 0.15

  return m
}

/* ===============================
   MODE MULTIPLIER
================================ */

function getModeMultiplier(
  mode: 'bfr' | 'normal'
) {
  return mode === 'bfr' ? 1.2 : 1
}

/* ===============================
   RISK CLASSIFICATION
================================ */

function classifyRisk(
  score: number,
  confidence: number
) {
  if (confidence < 0.5)
    return {
      state: 'adjust',
      reason: 'low_signal'
    }

  if (score >= 85)
    return { state: 'stop' }

  if (score >= 60)
    return { state: 'adjust' }

  return { state: 'safe' }
}

/* ===============================
   MAIN DECISION ENGINE
================================ */

export function evaluateLiveDecision(
  input: LiveDecisionInput
) {
  const contextM =
    getContextMultiplier(
      input.trainingContext
    )

  const athleteM =
    getAthleteModifier(
      input.athlete
    )

  const modeM =
    getModeMultiplier(
      input.mode
    )

  // Combined physiological stress
  const physiologicalLoad =
    input.live.fatigueScore +
    input.live.pressureRisk +
    input.live.occlusionRisk

  const adjustedRisk =
    physiologicalLoad *
    contextM *
    athleteM *
    modeM

  return classifyRisk(
    adjustedRisk,
    input.live.signalConfidence
  )
}
