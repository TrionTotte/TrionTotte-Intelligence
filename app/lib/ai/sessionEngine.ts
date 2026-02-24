// app/lib/ai/sessionEngine.ts

import { Patient, Session } from '../db/patientStore'
import { generateProgression } from './progressionEngine'

/* ===============================
   TYPES
   =============================== */

export type AiSuggestion = {
  nextPressurePercent: number
  action: 'increase' | 'hold' | 'decrease'
  message: string
  riskLevel: 'low' | 'moderate' | 'high'
}

/* ===============================
   NEXT SESSION AI SUGGESTION
   (Uses progressionEngine internally)
   =============================== */

export function generateNextSessionSuggestion(
  patient: Patient
): AiSuggestion | null {
  if (!patient.sessions || patient.sessions.length === 0) {
    return null
  }

  const last = [...patient.sessions]
    .filter(s => s.status === 'completed')
    .sort((a, b) => b.createdAt - a.createdAt)[0]

  if (!last) return null

  const progression = generateProgression({
    pain: Math.max(last.painAfter ?? 0, last.painDuring ?? 0),
    rpe: last.rpe ?? 0,
    pressure: last.pressurePercent,
  })

  let action: 'increase' | 'hold' | 'decrease' = 'hold'

  if (progression.volumeAdjustment === 'increase') action = 'increase'
  if (progression.volumeAdjustment === 'decrease') action = 'decrease'

  return {
    nextPressurePercent: progression.nextPressure,
    action,
    riskLevel:
      progression.safety === 'green'
        ? 'low'
        : progression.safety === 'yellow'
        ? 'moderate'
        : 'high',
    message: progression.note,
  }
}

/* ===============================
   AUTO SESSION GENERATOR
   =============================== */

export function generateSession(
  patient: Patient
): Omit<Session, 'id' | 'createdAt'> {
  const suggestion = generateNextSessionSuggestion(patient)

  const pressurePercent = suggestion?.nextPressurePercent ?? 50

  return {
    pressurePercent,
    pressureMmhg: null,

    focus:
      patient.type === 'athlete'
        ? 'Strength & Hypertrophy'
        : 'Rehabilitation',

    exercises: [
      {
        name:
          patient.type === 'athlete'
            ? 'Squat'
            : 'Quad Set',
        sets: 4,
        reps: 15,
      },
    ],

    status: 'draft',

    // future AI data hooks
    rpe: null,
    painDuring: null,
    painAfter: null,
    notes: null,
  }
}
