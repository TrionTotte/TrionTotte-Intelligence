type Session = {
  pain?: number
  rpe?: number
  stopped?: boolean
  createdAt: number
}

export function injuryForecast(sessions: Session[]) {
  if (!sessions.length) {
    return {
      risk7: 'low',
      risk14: 'low',
      risk21: 'low',
      score: 0,
      reasons: ['No load history yet']
    }
  }

  const recent7 = sessions.slice(-5)
  const recent14 = sessions.slice(-10)
  const recent21 = sessions.slice(-15)

  function calcRisk(block: Session[]) {
    const avgPain =
      block.reduce((s, x) => s + (x.pain || 0), 0) / block.length

    const avgRpe =
      block.reduce((s, x) => s + (x.rpe || 0), 0) / block.length

    const stops = block.filter(x => x.stopped).length

    let score = 0
    let reasons: string[] = []

    if (avgPain > 6) {
      score += 3
      reasons.push('High pain trend')
    }

    if (avgRpe > 8) {
      score += 3
      reasons.push('Excessive exertion trend')
    }

    if (stops >= 2) {
      score += 4
      reasons.push('Repeated stop events')
    }

    if (avgPain > 4) {
      score += 2
    }

    if (avgRpe > 6) {
      score += 2
    }

    if (score >= 7) return { level: 'high', reasons }
    if (score >= 4) return { level: 'moderate', reasons }
    return { level: 'low', reasons }
  }

  const r7 = calcRisk(recent7)
  const r14 = calcRisk(recent14)
  const r21 = calcRisk(recent21)

  return {
    risk7: r7.level,
    risk14: r14.level,
    risk21: r21.level,
    reasons: [...new Set([...r7.reasons, ...r14.reasons, ...r21.reasons])]
  }
}
