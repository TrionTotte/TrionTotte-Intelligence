import { Patient } from '../db/patientStore'

type ReadinessResult = {
  score: number
  state: 'ready' | 'caution' | 'recover'
  message: string
}

export function generateReadiness(patient: Patient): ReadinessResult | null {
  if (!patient.sessions || patient.sessions.length === 0) {
    return null
  }

  const recent = [...patient.sessions]
    .filter(s => s.status === 'completed')
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3)

  if (recent.length === 0) return null

  let totalRpe = 0
  let totalPain = 0
  let count = 0

  for (const s of recent) {
    totalRpe += s.rpe ?? 0
    totalPain += Math.max(s.painDuring ?? 0, s.painAfter ?? 0)
    count++
  }

  const avgRpe = totalRpe / count
  const avgPain = totalPain / count

  let score = 100

  // fatigue deduction
  score -= avgRpe * 5
  score -= avgPain * 7

  if (score < 0) score = 0

  /* ===============================
     STATE LOGIC
     =============================== */

  if (avgPain >= 6) {
    return {
      score,
      state: 'recover',
      message: 'High pain trend detected. Recovery focus advised.',
    }
  }

  if (avgRpe >= 8) {
    return {
      score,
      state: 'caution',
      message: 'High fatigue levels. Monitor loading carefully.',
    }
  }

  if (score >= 70) {
    return {
      score,
      state: 'ready',
      message: 'Adapting well. Safe to progress.',
    }
  }

  if (score >= 45) {
    return {
      score,
      state: 'caution',
      message: 'Moderate fatigue. Maintain load.',
    }
  }

  return {
    score,
    state: 'recover',
    message: 'Recovery recommended before next progression.',
  }
}
