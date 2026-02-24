type Session = {
  pain?: number
  rpe?: number
  createdAt: number
}

export function injuryProbability(sessions: Session[]) {
  if (!sessions?.length) {
    return { score: 5, level: 'low' as const }
  }

  const recent = sessions.slice(-10)

  const avgPain =
    recent.reduce((s, x) => s + (x.pain || 0), 0) / recent.length

  const avgRpe =
    recent.reduce((s, x) => s + (x.rpe || 0), 0) / recent.length

  let score = avgPain * 6 + avgRpe * 4

  if (score > 70) return { score, level: 'high' as const }
  if (score > 40) return { score, level: 'moderate' as const }

  return { score, level: 'low' as const }
}
