export function calculateTeamRisk(athletes: any[]) {
  const groups: Record<string, any[]> = {}

  // Group by position
  athletes.forEach(a => {
    const pos = a.position || 'Unassigned'
    if (!groups[pos]) groups[pos] = []
    groups[pos].push(a)
  })

  const result: Record<string, any> = {}

  Object.entries(groups).forEach(([position, players]) => {
    let totalPain = 0
    let count = 0

    players.forEach(p => {
      const sessions = p.sessions || []
      sessions.slice(-5).forEach((s: any) => {
        if (typeof s.pain === 'number') {
          totalPain += s.pain
          count++
        }
      })
    })

    const avgPain = count ? totalPain / count : 0

    let level = 'low'
    if (avgPain >= 6) level = 'high'
    else if (avgPain >= 3) level = 'moderate'

    result[position] = {
      level,
      avgPain: avgPain.toFixed(1),
      size: players.length
    }
  })

  return result
}
