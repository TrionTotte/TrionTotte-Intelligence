type RiskInput = {
  lastPainAfter?: number
  lastPainDuring?: number
  lastRpe?: number
}

type RiskResult = {
  level: 'low' | 'moderate' | 'high'
  messages: string[]
}

export function evaluateRisk(data: RiskInput): RiskResult {
  const messages: string[] = []

  const painAfter = data.lastPainAfter ?? 0
  const painDuring = data.lastPainDuring ?? 0
  const rpe = data.lastRpe ?? 0

  let score = 0

  /* ---------------- PAIN RULES ---------------- */

  if (painAfter >= 7) {
    score += 3
    messages.push('High post-session pain detected')
  }

  if (painDuring >= 7) {
    score += 2
    messages.push('High pain during exercise')
  }

  /* ---------------- LOAD STRAIN ---------------- */

  if (rpe >= 9) {
    score += 2
    messages.push('Extreme exertion recorded (RPE ≥ 9)')
  }

  if (painAfter >= 6 && rpe >= 8) {
    score += 3
    messages.push('High pain + high exertion combination')
  }

  /* ---------------- LEVEL DECISION ---------------- */

  if (score >= 5) {
    return { level: 'high', messages }
  }

  if (score >= 3) {
    return { level: 'moderate', messages }
  }

  return { level: 'low', messages }
}
