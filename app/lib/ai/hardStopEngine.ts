type Input = {
  lastPain?: number
  recoveryScore: number
  riskLevel: 'low' | 'moderate' | 'high'
}

export function evaluateHardStop(input: Input) {
  const pain = input.lastPain ?? 0

  /* ================= HARD STOP RULES ================= */

  // Severe pain
  if (pain >= 8) {
    return {
      blocked: true,
      reason: 'Critical pain reported',
      recommendation: 'Recovery protocol only'
    }
  }

  // Extreme fatigue
  if (input.recoveryScore < 45) {
    return {
      blocked: true,
      reason: 'Severe fatigue state',
      recommendation: 'Rest + recovery session'
    }
  }

  // High risk + low recovery
  if (input.riskLevel === 'high' && input.recoveryScore < 60) {
    return {
      blocked: true,
      reason: 'High injury risk detected',
      recommendation: 'Deload / recovery BFR only'
    }
  }

  return {
    blocked: false
  }
}
