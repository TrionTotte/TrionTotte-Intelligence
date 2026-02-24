'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'

export default function GroupSessionsPage() {
  const params = useParams()
  const router = useRouter()
  const teamId = params.id as string

  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {



    /* ===== STAFF FLOW ===== */
async function load() {

  const athletes =
    await athleteStore.listByTeam(teamId)

  /* ===== EXISTING LOGIC ===== */
/* ===== EXISTING LOGIC (UPDATED SAFE) ===== */

const groupSessions: Record<string, any> = {}

/*
  Works for BOTH:
  1) Admin → athletes[].sessions[]
  2) Staff → flat sessions[]
*/

if (Array.isArray(athletes) && athletes.length > 0) {

  // ===== ADMIN FORMAT =====
  if (athletes[0]?.sessions) {

    athletes.forEach((athlete: any) => {

      const history = athlete.sessions || []

      history.forEach((s: any) => {

        if (s.sessionType !== 'group') return

        const key = s.date

        if (!groupSessions[key]) {
          groupSessions[key] = {
            date: s.date,
            athletes: [],
            stopped: 0,
            excluded: 0,
            totalPain: 0,
            totalRpe: 0,
            count: 0
          }
        }

        groupSessions[key].athletes.push(
          athlete.full_name || athlete.fullName
        )

        if (s.stopped) groupSessions[key].stopped++
        if (s.excludedMid) groupSessions[key].excluded++

        if (s.pain !== undefined) {
          groupSessions[key].totalPain += s.pain
          groupSessions[key].totalRpe += s.rpe || 0
          groupSessions[key].count++
        }

      })

    })

  } 
  // ===== STAFF FORMAT =====
  else {

    athletes.forEach((s: any) => {

      if (s.session_type !== 'group') return

      const key = s.date

      if (!groupSessions[key]) {
        groupSessions[key] = {
          date: s.date,
          athletes: [],
          stopped: 0,
          excluded: 0,
          totalPain: 0,
          totalRpe: 0,
          count: 0
        }
      }

      groupSessions[key].athletes.push(
        s.athlete?.full_name
      )

      if (s.stopped) groupSessions[key].stopped++
      if (s.excluded_mid) groupSessions[key].excluded++

      if (s.pain !== undefined) {
        groupSessions[key].totalPain += s.pain
        groupSessions[key].totalRpe += s.rpe || 0
        groupSessions[key].count++
      }

    })

  }

}

const list = Object
  .values(groupSessions)
  .sort((a: any, b: any) => b.date - a.date)

setSessions(list)
setLoading(false)  }

  load()

}, [teamId])
  if (loading) return <div className="p-6">Loading group sessions…</div>

  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-3xl mx-auto space-y-6">

        <h1 className="heading-lg">Group Session History</h1>

        {sessions.length === 0 && (
          <div className="text-muted">No group sessions yet.</div>
        )}

        {sessions.map((s: any, i: number) => (
          <div key={i} className="card p-5 space-y-2">

            <div className="font-semibold">
              {new Date(s.date).toLocaleString()}
            </div>

            <div className="text-sm text-muted">
              Athletes: {s.athletes.length}
            </div>

            <div className="text-sm">
              Stopped: {s.stopped} • Excluded: {s.excluded}
            </div>

            {s.count > 0 && (
              <div className="text-sm text-muted">
                Avg Pain: {(s.totalPain / s.count).toFixed(1)} •
                Avg RPE: {(s.totalRpe / s.count).toFixed(1)}
              </div>
            )}

            <div className="text-xs text-muted">
              {s.athletes.join(', ')}
            </div>

          </div>
        ))}
      </div>
    </div>
  )
}
