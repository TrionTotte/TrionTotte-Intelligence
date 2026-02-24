'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { patientStore } from '../lib/db/patientStore'
import { enforceCoachRead } from '../lib/governance/coachGate'

export default function CoachDashboardPage() {
  const router = useRouter()
  const [athletes, setAthletes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const teamId = sessionStorage.getItem('active_team')
        if (!teamId) throw new Error('NO_TEAM')

        enforceCoachRead(teamId)

        const data = await patientStore.listByTeam(teamId)
        setAthletes(data)
      } catch (e) {
        router.push('/locked')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        Loading team athletes…
      </div>
    )
  }

  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-4xl mx-auto space-y-6">

        <h1 className="heading-lg">Team Athletes</h1>

        <div className="space-y-4">
          {athletes.map(a => (
            <button
              key={a.id}
              onClick={() => router.push(`/athletes/${a.id}`)}
              className="card w-full text-left hover:border-indigo-400 transition"
            >
              <p className="font-semibold">{a.fullName}</p>
              <p className="text-sm text-muted">
                {a.primaryGoal ?? '—'}
              </p>
            </button>
          ))}
        </div>

      </div>
    </div>
  )
}
