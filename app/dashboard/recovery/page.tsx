'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { patientStore } from '../../lib/db/patientStore'

type Session = {
  painAfter?: number
  rpe?: number
  createdAt: number
}

type Patient = {
  id: string
  fullName: string
  sessions?: Session[]
}

function calculateRecoveryScore(sessions: Session[]) {
  if (!sessions.length) return 100

  const sorted = [...sessions].sort((a, b) => a.createdAt - b.createdAt)
  const last = sorted[sorted.length - 1]

  let score = 100
  score -= (last.painAfter ?? 0) * 6
  score -= (last.rpe ?? 0) * 3

  if (sorted.length >= 3) {
    const p1 = sorted[sorted.length - 1].painAfter ?? 0
    const p2 = sorted[sorted.length - 2].painAfter ?? 0
    const p3 = sorted[sorted.length - 3].painAfter ?? 0

    if (p1 > p2 && p2 > p3) score -= 15
  }

  return Math.max(0, Math.min(100, Math.round(score)))
}

export default function TeamRecoveryBoard() {
  const router = useRouter()
  const [patients, setPatients] = useState<Patient[]>([])

  useEffect(() => {
    async function load() {
      const all = await patientStore.list()
      setPatients(all)
    }
    load()
  }, [])

  const ranked = patients
    .map(p => ({
      ...p,
      recovery: calculateRecoveryScore(p.sessions || [])
    }))
    .sort((a, b) => b.recovery - a.recovery)

  return (
    <div className="space-y-6">

      <h1 className="heading-lg">Team Recovery Board</h1>

      {ranked.map(p => (
        <div
          key={p.id}
          className="card p-5 flex items-center justify-between cursor-pointer"
          onClick={() => router.push(`/patients/${p.id}`)}
        >
          <div className="font-semibold text-lg">
            {p.fullName}
          </div>

          <div className="text-lg font-bold">
            {p.recovery}%
          </div>
        </div>
      ))}

    </div>
  )
}
