type SessionOutcome = {
  pain?: number
  painAfter?: number
  rpe?: number
  pressure: number
  fatigue?: number
  tightness?: number
  completionRate?: number
  stopped?: boolean
}

type ProgressionResult = {
  nextPressure: number
  volumeAdjustment: 'increase' | 'maintain' | 'decrease'
  safety: 'green' | 'yellow' | 'red'
  note: string
}

export function generateProgression(
  last: SessionOutcome | null
): ProgressionResult {
  if (!last) {
    return {
      nextPressure: 60,
      volumeAdjustment: 'maintain',
      safety: 'green',
      note: 'Baseline protocol started',
    }
  }

  const pain = last.pain ?? 0
  const painAfter = last.painAfter ?? 0
  const rpe = last.rpe ?? 0
  const fatigue = last.fatigue ?? 0
  const tightness = last.tightness ?? 0
  const completion = last.completionRate ?? 1
  const stopped = last.stopped ?? false

  let nextPressure = last.pressure
  let volume: ProgressionResult['volumeAdjustment'] = 'maintain'
  let safety: ProgressionResult['safety'] = 'green'
  let note = ''

  /* ================= RED ZONE ================= */

  if (
    stopped ||
    pain >= 7 ||
    painAfter >= 7 ||
    rpe >= 9 ||
    fatigue >= 8
  ) {
    nextPressure -= 10
    volume = 'decrease'
    safety = 'red'
    note = 'High stress response — reduce load'
  }

  /* ================= CAUTION ZONE ================= */

  else if (
    pain >= 4 ||
    painAfter >= 5 ||
    rpe >= 7 ||
    tightness >= 7 ||
    completion < 0.6
  ) {
    nextPressure -= 5
    volume = 'maintain'
    safety = 'yellow'
    note = 'Moderate strain detected — hold progression'
  }

  /* ================= PROGRESS ZONE ================= */

  else if (
    pain <= 2 &&
    painAfter <= 3 &&
    rpe <= 6 &&
    fatigue <= 5 &&
    completion >= 0.9
  ) {
    nextPressure += 5
    volume = 'increase'
    safety = 'green'
    note = 'Excellent adaptation — safe to progress'
  }

  nextPressure = Math.max(40, Math.min(80, nextPressure))

  return {
    nextPressure,
    volumeAdjustment: volume,
    safety,
    note,
  }
}
