'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { athleteStore } from '../lib/db/athleteStore'

import {
  fatigueIndex,
  rtpConfidence,
  stopRisk,
  recoveryVelocity,
  painTrend
} from '../lib/ai/elitePerformanceEngine'

type Athlete = {
  id: string
  fullName: string
  sport?: string | null
  position?: string | null
  sessions?: any[]
}

export default function MedicalDashboardPage() {
  const router = useRouter()

  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const list = await athleteStore.list()
      setAthletes(list || [])
      setLoading(false)
    }

    load()
  }, [])

  if (loading) {
    return <div className="text-slate-500">Loading medical dashboard…</div>
  }

  /* ================= METRIC BUILD ================= */

  const enriched = athletes.map(a => {
    const sessions = a.sessions || []

    return {
      ...a,
      fatigue: fatigueIndex(sessions),
      rtp: rtpConfidence(sessions),
      stops: stopRisk(sessions),
      recovery: recoveryVelocity(sessions),
      painDirection: painTrend(sessions)
    }
  })

  /* ================= SORTED LISTS ================= */

  const highestFatigue = [...enriched]
    .sort((a, b) => b.fatigue - a.fatigue)
    .slice(0, 10)

  const stopCases = enriched
    .filter(a => a.stops >= 2)
    .sort((a, b) => b.stops - a.stops)

  const rtpLadder = [...enriched]
    .sort((a, b) => b.rtp - a.rtp)

  const injuryWatch = [...enriched]
    .filter(a => a.painDirection === 'worsening' || a.fatigue > 70)
    .sort((a, b) => b.fatigue - a.fatigue)

  /* ================= UI ================= */

  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-4xl mx-auto space-y-8">

        <h1 className="heading-lg">Medical Command Center</h1>

        {/* ================= HIGH FATIGUE ================= */}
        <Section title="Highest Fatigue Athletes">
          {highestFatigue.map(a => (
            <Row
              key={a.id}
              name={a.fullName}
              value={`${a.fatigue}%`}
              color={
                a.fatigue > 70
                  ? 'text-red-600'
                  : a.fatigue > 40
                  ? 'text-yellow-600'
                  : 'text-green-600'
              }
              onClick={() => router.push(`/athletes/${a.id}`)}
            />
          ))}
        </Section>

        {/* ================= STOP ALERTS ================= */}
        <Section title="Repeated Stop Events (7 days)">
          {stopCases.length === 0 && (
            <div className="text-sm text-muted">
              No repeated stop cases detected.
            </div>
          )}

          {stopCases.map(a => (
            <Row
              key={a.id}
              name={a.fullName}
              value={`${a.stops} stops`}
              color="text-red-600"
              onClick={() => router.push(`/athletes/${a.id}`)}
            />
          ))}
        </Section>

        {/* ================= RTP LADDER ================= */}
        <Section title="RTP Confidence Ladder">
          {rtpLadder.slice(0, 12).map(a => (
            <Row
              key={a.id}
              name={a.fullName}
              value={`${a.rtp}%`}
              color={
                a.rtp > 80
                  ? 'text-green-600'
                  : a.rtp > 60
                  ? 'text-yellow-600'
                  : 'text-red-600'
              }
              onClick={() => router.push(`/athletes/${a.id}`)}
            />
          ))}
        </Section>

        {/* ================= INJURY WATCH LIST ================= */}
        <Section title="Injury Watch List">
          {injuryWatch.length === 0 && (
            <div className="text-sm text-muted">
              No active injury risks detected.
            </div>
          )}

          {injuryWatch.map(a => (
            <Row
              key={a.id}
              name={a.fullName}
              value={`${a.fatigue}% fatigue`}
              color="text-red-600"
              onClick={() => router.push(`/athletes/${a.id}`)}
            />
          ))}
        </Section>

        {/* ================= RECOVERY SPEED ================= */}
        <Section title="Recovery Velocity Ranking">
          {[...enriched]
            .sort((a, b) => b.recovery - a.recovery)
            .slice(0, 10)
            .map(a => (
              <Row
                key={a.id}
                name={a.fullName}
                value={`${a.recovery}%`}
                color="text-blue-600"
                onClick={() => router.push(`/athletes/${a.id}`)}
              />
            ))}
        </Section>

      </div>
    </div>
  )
}

/* ================= UI HELPERS ================= */

function Section({ title, children }: any) {
  return (
    <div className="card p-5 space-y-3">
      <div className="text-sm font-semibold text-slate-600">
        {title}
      </div>
      {children}
    </div>
  )
}

function Row({ name, value, color, onClick }: any) {
  return (
    <div
      onClick={onClick}
      className="flex justify-between items-center py-2 border-b cursor-pointer hover:bg-slate-100"
    >
      <div className="font-medium">{name}</div>
      <div className={`font-semibold ${color}`}>
        {value}
      </div>
    </div>
  )
}
