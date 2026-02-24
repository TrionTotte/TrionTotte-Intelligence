type Input = {
  riskLevel: 'low' | 'moderate' | 'high'
  recoveryScore: number
}

export function getProtectionAdjustments(input: Input) {
  let pressureMultiplier = 1
  let sets = 4
  let reps = 15
  let mode = 'normal'
  let message = 'Standard training load'

  /* ================= HIGH RISK ================= */
  if (input.riskLevel === 'high' || input.recoveryScore < 50) {
    pressureMultiplier = 0.75
    sets = 2
    reps = 12
    mode = 'protection'
    message = 'Auto Protection Active — overload risk detected'
  }

  /* ================= MODERATE RISK ================= */
  else if (input.riskLevel === 'moderate' || input.recoveryScore < 70) {
    pressureMultiplier = 0.9
    sets = 3
    reps = 12
    mode = 'caution'
    message = 'Load reduced for safety'
  }

  return {
    pressureMultiplier,
    sets,
    reps,
    mode,
    message
  }
}
