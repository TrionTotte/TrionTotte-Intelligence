export function buildAthleteLearningProfile(sessions: any[]) {
  if (!sessions || sessions.length === 0) {
    return {
      pressureTolerance: 60,
      painSensitivity: 5,
      rpeCapacity: 6,
      stopRate: 0,
      recoverySpeed: 50
    }
  }

  const pressures = sessions.map(s => s.pressure || 60)
  const pains = sessions.map(s => s.pain || 0)
  const rpes = sessions.map(s => s.rpe || 5)

  const stops = sessions.filter(s => s.stopped).length

  const avg = (arr: number[]) =>
    arr.reduce((a, b) => a + b, 0) / arr.length

  return {
    pressureTolerance: Math.round(avg(pressures)),
    painSensitivity: Math.round(avg(pains)),
    rpeCapacity: Math.round(avg(rpes)),
    stopRate: stops / sessions.length,
    recoverySpeed: Math.max(
      30,
      100 - avg(pains) * 8
    )
  }
}
