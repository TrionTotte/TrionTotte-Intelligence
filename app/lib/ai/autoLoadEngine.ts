type Input = {
  recoveryScore: number
  lastPain?: number
  lastRpe?: number
}

export function getAutoLoadAdjustments(input: Input) {
  let pressureMultiplier = 1
  let sets = 4
  let reps = 15
  let note = 'Standard load'

  const pain = input.lastPain ?? 0
  const rpe = input.lastRpe ?? 0

  /* ================= HIGH FATIGUE ================= */
  if (input.recoveryScore < 55 || pain >= 6 || rpe >= 8) {
    pressureMultiplier = 0.85
    sets = 2
    reps = 12
    note = 'Deload: fatigue detected'
  }

  /* ================= MODERATE FATIGUE ================= */
  else if (input.recoveryScore < 75 || pain >= 4 || rpe >= 6) {
    pressureMultiplier = 0.95
    sets = 3
    reps = 12
    note = 'Reduced volume for recovery'
  }

  /* ================= STRONG RECOVERY ================= */
  else if (input.recoveryScore > 85 && pain <= 2 && rpe <= 4) {
    pressureMultiplier = 1.05
    sets = 4
    reps = 18
    note = 'Progression phase'
  }

  return {
    pressureMultiplier,
    sets,
    reps,
    note
  }
}
