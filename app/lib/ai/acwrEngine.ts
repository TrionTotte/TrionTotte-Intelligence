type Session = {
  pressure?: number
  pain?: number
  rpe?: number
  createdAt: number
}

export function calculateACWR(sessions: Session[]) {
  if (!sessions || sessions.length < 7) {
    return { acwr: 1, level: 'low' as const }
  }

  const sorted = [...sessions].sort(
    (a, b) => a.createdAt - b.createdAt
  )

  const last7 = sorted.slice(-7)
  const last28 = sorted.slice(-28)

  const acute =
    last7.reduce((s, x) => s + (x.rpe || 0), 0) / last7.length

  const chronic =
    last28.reduce((s, x) => s + (x.rpe || 0), 0) /
    Math.max(last28.length, 1)

  const acwr = acute / Math.max(chronic, 1)

  let level: 'low' | 'moderate' | 'high' = 'low'

  if (acwr > 1.5) level = 'high'
  else if (acwr > 1.2) level = 'moderate'

  return { acwr, level }
}
