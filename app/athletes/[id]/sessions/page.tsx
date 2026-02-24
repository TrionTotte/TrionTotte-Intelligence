'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'

export default function SessionHistoryPage() {
  const params = useParams()
  const id = params.id as string

  const [athlete, setAthlete] = useState<any>(null)

  useEffect(() => {
    async function load() {
      const a = await athleteStore.get(id)
      setAthlete(a)
    }
    load()
  }, [id])

  if (!athlete)
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        Loading sessions…
      </div>
    )

  const sessions = athlete.sessions || []

  return (
    <div style={{ padding: '32px 20px' }}>
      <div
        style={{
          maxWidth: 820,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 24
        }}
      >
        {/* HEADER CARD */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Session History</div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            {athlete.fullName}
          </div>
        </div>

        {/* EMPTY STATE */}
        {sessions.length === 0 && (
          <div className="card" style={{ padding: 30, textAlign: 'center' }}>
            <div style={{ fontSize: 14, opacity: 0.6 }}>
              No sessions recorded yet
            </div>
          </div>
        )}

        {/* SESSION CARDS */}
        {sessions.map((s: any, i: number) => (
          <div
            key={i}
            className="card"
            style={{
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 10
            }}
          >
            {/* TOP ROW */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ fontWeight: 600 }}>
                {s.sessionType || 'BFR Session'}
              </div>

              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {new Date(s.date || Date.now()).toLocaleDateString()}
              </div>
            </div>

            {/* METRICS */}
            <div style={{ fontSize: 13 }}>
              Pressure: <b>{s.pressure}% LOP</b>
            </div>

            <div style={{ fontSize: 13 }}>
              Pain: {s.pain} • RPE: {s.rpe}
            </div>

            {s.fatigue !== undefined && (
              <div style={{ fontSize: 13 }}>
                Fatigue: {s.fatigue} • Tightness: {s.tightness}
              </div>
            )}

            <div style={{ fontSize: 13 }}>
              Exercises: {s.exercises?.length || 0}
            </div>

            {/* STOP INFO */}
{s.stopped && (
  <div
    style={{
      marginTop: 6,
      fontSize: 12,
      fontWeight: 600,
      color: '#dc2626'
    }}
  >
    Session stopped early
    {s.stopReason && (
      <div style={{ fontWeight: 400, marginTop: 2 }}>
        Reason: {s.stopReason}
      </div>
    )}
  </div>
)}

{/* NOTES */}
{s.notes && (
  <div
    style={{
      marginTop: 8,
      paddingTop: 8,
      borderTop: '1px solid #eee',
      fontSize: 13
    }}
  >
    <b>Notes:</b> {s.notes}
  </div>
)}

          </div>
        ))}
      </div>
    </div>
  )
}
