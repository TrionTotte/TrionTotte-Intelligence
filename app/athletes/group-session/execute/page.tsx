'use client'

import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'

type Athlete = {
  id: string
  fullName: string
  lop?: number | null
}

type AthleteState = {
  id: string
  fullName: string
  pressure: number
  pain: number
  rpe: number
}

export default function ExecuteGroupSession() {
  const params = useSearchParams()
  const router = useRouter()
  const ids = params.get('ids')?.split(',') || []

  const [athletes, setAthletes] = useState<AthleteState[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      const loaded: AthleteState[] = []

      for (const id of ids) {
        const a: Athlete | null = await athleteStore.get(id)
        if (!a) continue

        const lop = a.lop || 150

        loaded.push({
          id: a.id,
          fullName: a.fullName,
          pressure: Math.round(lop * 0.6), // 60% LOP default
          pain: 0,
          rpe: 0
        })
      }

      setAthletes(loaded)
      setLoading(false)
    }

    load()
  }, [ids])

  function updateAthlete(
    id: string,
    field: 'pressure' | 'pain' | 'rpe',
    value: number
  ) {
    setAthletes(prev =>
      prev.map(a =>
        a.id === id ? { ...a, [field]: value } : a
      )
    )
  }

  async function finishSession() {
    setSaving(true)

    try {
      for (const a of athletes) {
        await athleteStore.addSession(a.id, {
          pressure: a.pressure,
          pain: a.pain,
          rpe: a.rpe
        })
      }

      router.push('/athletes')
    } catch (e) {
      console.error('Session save failed', e)
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-slate-500">Preparing session…</div>
  }

  return (
    <div className="space-y-6">

      <h1 className="heading-lg">Live BFR Session</h1>

      {athletes.map(a => (
        <div key={a.id} className="card p-5 space-y-4">

          <div className="font-semibold text-lg">
            {a.fullName}
          </div>

          {/* PRESSURE */}
          <div>
            <div className="text-xs text-muted">
              Pressure (mmHg)
            </div>
            <input
              type="number"
              className="input w-full"
              value={a.pressure}
              onChange={e =>
                updateAthlete(
                  a.id,
                  'pressure',
                  Number(e.target.value)
                )
              }
            />
          </div>

          {/* PAIN */}
          <div>
            <div className="text-xs text-muted">
              Pain During (0–10)
            </div>
            <input
              type="number"
              className="input w-full"
              value={a.pain}
              onChange={e =>
                updateAthlete(
                  a.id,
                  'pain',
                  Number(e.target.value)
                )
              }
            />
          </div>

          {/* RPE */}
          <div>
            <div className="text-xs text-muted">
              RPE (0–10)
            </div>
            <input
              type="number"
              className="input w-full"
              value={a.rpe}
              onChange={e =>
                updateAthlete(
                  a.id,
                  'rpe',
                  Number(e.target.value)
                )
              }
            />
          </div>

        </div>
      ))}

      <button
        onClick={finishSession}
        disabled={saving}
        className="btn btn-primary w-full h-12"
      >
        {saving ? 'Saving Session…' : 'Finish & Save Session'}
      </button>

    </div>
  )
}
