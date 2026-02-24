import { EXERCISE_SEED } from '../exercises/exerciseSeed'

export function validateSessionPlan({
  position,
  sport,
  exercises
}: {
  position: string
  sport?: string
  exercises: string[]
}) {
  const warnings: string[] = []

  exercises.forEach(name => {
    const ex = EXERCISE_SEED.find(e => e.name === name)
    if (!ex) return

    if (ex.positions && !ex.positions.includes(position)) {
      warnings.push(`${name} not ideal for ${position}`)
    }

    if (sport && ex.sports && !ex.sports.includes(sport)) {
      warnings.push(`${name} not aligned with ${sport}`)
    }
  })

  return {
    approved: warnings.length === 0,
    warnings
  }
}
