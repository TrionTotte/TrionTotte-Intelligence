export function generateSessionSummary(input: {
  pain: number
  painAfter: number
  rpe: number
  fatigue: number
  tightness: number
  pump: number
  completionRate: number
  stopped?: boolean
}) {
  const notes: string[] = []

  if (input.stopped) {
    notes.push('Session terminated early due to tolerance limits.')
  }

  if (input.pain >= 6) {
    notes.push('High intra-session pain response observed.')
  }

  if (input.painAfter >= 6) {
    notes.push('Post-session soreness elevated.')
  }

  if (input.rpe >= 8) {
    notes.push('High exertion load recorded.')
  }

  if (input.fatigue >= 7) {
    notes.push('Significant fatigue accumulation.')
  }

  if (input.tightness >= 7) {
    notes.push('Muscle tightness response elevated.')
  }

  if (input.pump >= 7) {
    notes.push('Strong vascular response achieved.')
  }

  if (input.completionRate >= 0.9) {
    notes.push('Session completed successfully.')
  }

  if (notes.length === 0) {
    notes.push('Stable session response. No adverse markers.')
  }

  return notes.join(' ')
}
