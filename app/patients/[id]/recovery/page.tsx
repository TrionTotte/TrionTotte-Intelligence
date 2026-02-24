'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { patientStore } from '../../../lib/db/patientStore'
import BackButton from '../../../components/ui/BackButton'


type Session = {
  painAfter?: number
  painDuring?: number
  rpe?: number
  createdAt: number
}

type Patient = {
  id: string
  fullName: string
  sessions?: Session[]
}

function spark(values: number[]) {
  const blocks = ['▁','▂','▃','▄','▅','▆','▇']
  const max = Math.max(...values, 1)
  return values
    .map(v => blocks[Math.min(6, Math.round((v / max) * 6))])
    .join('')
}

function calculateRecoveryScore(sessions: Session[]) {
  if (!sessions.length) return 100

  const last = sessions[sessions.length - 1]

  let score = 100
  score -= (last.painAfter ?? 0) * 6
  score -= (last.rpe ?? 0) * 3

  if (sessions.length >= 3) {
    const p1 = sessions[sessions.length - 1].painAfter ?? 0
    const p2 = sessions[sessions.length - 2].painAfter ?? 0
    const p3 = sessions[sessions.length - 3].painAfter ?? 0

    if (p1 > p2 && p2 > p3) score -= 15
  }

  return Math.max(0, Math.min(100, Math.round(score)))
}

export default function RecoveryPage() {
  const params = useParams()
  const id = params.id as string

  const [patient, setPatient] = useState<Patient | null>(null)

  useEffect(() => {
    async function load() {
      const p = await patientStore.get(id)
      setPatient(p)
    }
    load()
  }, [id])

  if (!patient) {
    return (
      <div className="text-slate-500">
        Loading recovery data…
      </div>
    )
  }

  const sessions = [...(patient.sessions || [])]
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(-10)

  const painAfter = sessions.map(s => s.painAfter ?? 0)
  const painDuring = sessions.map(s => s.painDuring ?? 0)
  const rpe = sessions.map(s => s.rpe ?? 0)

  const recoveryScore = calculateRecoveryScore(sessions)

  return (
    <div className="space-y-6">
  <BackButton />


      <h1 className="heading-lg">
        {patient.fullName} – Recovery
      </h1>

      {/* Recovery Score */}
      <div className="card p-6">
        <div className="text-xs text-muted mb-1">
          Recovery Score
        </div>

        <div className="text-4xl font-bold">
          {recoveryScore}%
        </div>

        <div className="text-sm mt-2">
          {recoveryScore >= 80 && '🟢 Strong recovery'}
          {recoveryScore >= 60 && recoveryScore < 80 && '🟡 Stable recovery'}
          {recoveryScore >= 40 && recoveryScore < 60 && '🟠 Needs monitoring'}
          {recoveryScore < 40 && '🔴 Recovery risk'}
        </div>
      </div>

      {/* Pain After */}
      <div className="card p-5">
        <div className="text-xs text-muted mb-2">
          Pain After
        </div>
        <div className="text-3xl font-mono">
          {spark(painAfter)}
        </div>
      </div>

      {/* Pain During */}
      <div className="card p-5">
        <div className="text-xs text-muted mb-2">
          Pain During
        </div>
        <div className="text-3xl font-mono">
          {spark(painDuring)}
        </div>
      </div>

      {/* RPE */}
      <div className="card p-5">
        <div className="text-xs text-muted mb-2">
          RPE Trend
        </div>
        <div className="text-3xl font-mono">
          {spark(rpe)}
        </div>
      </div>

    </div>
  )
}
