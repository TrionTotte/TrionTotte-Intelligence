type Session = {
  painAfter?: number
  painDuring?: number
  rpe?: number
  createdAt: number
}

export function calculatePatientRisk(sessions: Session[]) {
  if (!sessions || sessions.length === 0) {
    return { level: 'low', score: 0 }
  }

  const sorted = [...sessions].sort(
    (a, b) => b.createdAt - a.createdAt
  )

  const last = sorted[0]

  let score = 0

  if ((last.painAfter ?? 0) >= 7) score += 3
  if ((last.painDuring ?? 0) >= 7) score += 2
  if ((last.rpe ?? 0) >= 9) score += 2

  if (sorted.length >= 3) {
    const p1 = sorted[0].painAfter ?? 0
    const p2 = sorted[1].painAfter ?? 0
    const p3 = sorted[2].painAfter ?? 0

    if (p1 > p2 && p2 > p3) {
      score += 3
    }
  }

  if (score >= 5) return { level: 'high', score }
  if (score >= 3) return { level: 'moderate', score }

  return { level: 'low', score }
}
