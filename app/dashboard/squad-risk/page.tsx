'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { athleteStore } from '../../lib/db/athleteStore'
import { generateAthleteRecovery } from '../../lib/ai/athleteRecoveryEngine'
import { predictInjuryRisk } from '../../lib/ai/injuryRiskEngine'

type Athlete = {
  id: string
  fullName: string
  sessions?: any[]
}

type Row = {
  id: string
  name: string
  level: 'low' | 'moderate' | 'high'
  recovery: number
}

export default function SquadRiskDashboard() {
  const router = useRouter()
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const list = await athleteStore.list()
      const data: Row[] = []

      for (const a of list) {
        const recovery = generateAthleteRecovery(a.sessions || [])

        const risk = predictInjuryRisk({
          sessions: a.sessions || [],
          recoveryScore: recovery.score
        })

        data.push({
          id: a.id,
          name: a.fullName,
          level: risk.level as "low" | "moderate" | "high",

          recovery: recovery.score
        })
      }

      data.sort((a, b) => {
        const order = { high: 0, moderate: 1, low: 2 }
        return order[a.level] - order[b.level]
      })

      setRows(data)
      setLoading(false)
    }

    load()
  }, [])

  if (loading) {
    return <div className="text-slate-500">Loading squad risk…</div>
  }

  return (
    <div className="space-y-6">

      <h1 className="heading-lg">Squad Risk Dashboard</h1>

      {/* SUMMARY */}
      <div className="card p-5">
        <div className="text-xs text-muted mb-2">
          Squad Overview
        </div>

        <div className="flex gap-6 text-sm">
          <div>🔴 {rows.filter(r => r.level === 'high').length} High</div>
          <div>🟡 {rows.filter(r => r.level === 'moderate').length} Moderate</div>
          <div>🟢 {rows.filter(r => r.level === 'low').length} Low</div>
        </div>
      </div>

      {/* LIST */}
      <div className="space-y-3">
        {rows.map(r => (
          <div
            key={r.id}
            onClick={() => router.push(`/athletes/${r.id}`)}
            className={`card p-4 cursor-pointer border-2
              ${r.level === 'high' ? 'border-red-500 bg-red-50' : ''}
              ${r.level === 'moderate' ? 'border-yellow-500 bg-yellow-50' : ''}
              ${r.level === 'low' ? 'border-green-500 bg-green-50' : ''}
            `}
          >
            <div className="flex justify-between">

              <div>
                <div className="font-semibold">{r.name}</div>
                <div className="text-xs text-muted">
                  Recovery: {r.recovery}%
                </div>
              </div>

              <div className="text-sm font-medium">
                {r.level === 'high' && '🔴 High Risk'}
                {r.level === 'moderate' && '🟡 Moderate'}
                {r.level === 'low' && '🟢 Low'}
              </div>

            </div>
          </div>
        ))}
      </div>

    </div>
  )
}
