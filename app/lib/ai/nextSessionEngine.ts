type ExerciseSummary = {
  name: string
  setsCompleted: number
  setsPlanned: number
}

type SessionContext = {
  mode: 'rehab' | 'training'
  lop: number
  pressurePercent: number
  exercises: ExerciseSummary[]
  physioNotes: string
}

export function suggestNextSession(ctx: SessionContext) {
  const notes = ctx.physioNotes.toLowerCase()

  const hasRedFlags =
    notes.includes('pain') ||
    notes.includes('fatigue') ||
    notes.includes('numb') ||
    notes.includes('reduced')

  const allSetsCompleted = ctx.exercises.every(
    ex => ex.setsCompleted >= ex.setsPlanned
  )

  let pressureChange = 0
  let progressionNote = ''

  if (hasRedFlags) {
    pressureChange = -5
    progressionNote =
      'Regress intensity due to reported symptoms. Maintain exercises.'
  } else if (allSetsCompleted) {
    pressureChange = ctx.mode === 'rehab' ? +5 : +3
    progressionNote =
      'Progress cautiously. Maintain pressure within protocol limits.'
  } else {
    progressionNote =
      'Maintain current parameters to ensure adaptation.'
  }

  const nextPressure = Math.min(
    ctx.pressurePercent + pressureChange,
    ctx.mode === 'rehab' ? 80 : 85
  )

  return {
    recommendedPressurePercent: Math.max(nextPressure, 60),
    recommendedExercises: ctx.exercises.map(ex => ({
      name: ex.name,
      sets: ctx.mode === 'rehab' ? 4 : ex.setsPlanned,
      reps: ctx.mode === 'rehab'
        ? '30 / 15 / 15 / 15'
        : '15–20',
    })),
    notes: progressionNote,
    confidence: hasRedFlags ? 'low' : 'high',
  }
}
