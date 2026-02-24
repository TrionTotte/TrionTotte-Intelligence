export type SessionExercise = {
  id: string
  name: string
  limb: 'upper' | 'lower'
  repsScheme: string
  setsPlanned: number
  setsCompleted: number
}

export function startExercise(
  exercises: SessionExercise[],
  index: number
) {
  return exercises.map((ex, i) =>
    i === index
      ? { ...ex, setsCompleted: 0 }
      : ex
  )
}

export function completeSet(
  exercises: SessionExercise[],
  index: number
) {
  return exercises.map((ex, i) =>
    i === index
      ? { ...ex, setsCompleted: ex.setsCompleted + 1 }
      : ex
  )
}

export function isExerciseComplete(ex: SessionExercise) {
  return ex.setsCompleted >= ex.setsPlanned
}
