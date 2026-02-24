type Session = {
  painAfter?: number
  createdAt: number
}

export function evaluatePainTrend(sessions: Session[]) {
  if (!sessions || sessions.length < 3) {
    return { trend: 'stable', message: '' }
  }

  const last3 = [...sessions]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3)

  const [s1, s2, s3] = last3

  const p1 = s1.painAfter ?? 0
  const p2 = s2.painAfter ?? 0
  const p3 = s3.painAfter ?? 0

  if (p1 > p2 && p2 > p3) {
    return {
      trend: 'worsening',
      message: 'Pain increasing across last 3 sessions'
    }
  }

  if (p1 < p2 && p2 < p3) {
    return {
      trend: 'improving',
      message: 'Pain decreasing across last 3 sessions'
    }
  }

  return {
    trend: 'stable',
    message: ''
  }
}
