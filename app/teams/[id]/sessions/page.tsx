'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'
import { getTeamSessions } from '../../../lib/cloud/sessionservice'

export default function TeamSessionsPage() {
  const params = useParams()
  const teamId = params.id as string

  const [sessions, setSessions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  
 

useEffect(() => {
  if (!teamId) {
    setLoading(false)
    return
  }

  async function load() {
    try {
      const data = await getTeamSessions(teamId)
      setSessions(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  load()
}, [teamId])
  if (loading)
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        Loading sessions…
      </div>
    )

  return (
    <div style={{ padding: '32px 20px' }}>
      {/* TRUE CENTERED COLUMN */}
      <div
        style={{
          maxWidth: 900,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 18
        }}
      >
        {/* TITLE */}
        <h1 style={{ fontSize: 26, fontWeight: 700 }}>
          Team Session Timeline
        </h1>

        {sessions.length === 0 && (
          <div className="card" style={{ padding: 20 }}>
            <div style={{ color: 'var(--tt-muted)' }}>
              No sessions recorded yet.
            </div>
          </div>
        )}

        {sessions.map((s, i) => (
          <div
            key={i}
            className="card"
            style={{
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 8
            }}
          >
            {/* HEADER */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ fontWeight: 600 }}>
                {s.athleteName}
              </div>

              <div
                style={{
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 999,
                  background:
                    s.sessionType === 'group'
                      ? '#dbeafe'
                      : '#dcfce7',
                  color:
                    s.sessionType === 'group'
                      ? '#1d4ed8'
                      : '#166534',
                  fontWeight: 600
                }}
              >
                {s.sessionType === 'group' ? 'GROUP' : 'INDIVIDUAL'}
              </div>
            </div>

            {/* DATE */}
            <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
              {new Date(s.date).toLocaleString()}
            </div>

            {/* PRESSURE */}
            <div style={{ fontSize: 14 }}>
              Pressure: <b>{s.pressure}%</b>
              {s.pressureActual && (
                <span style={{ marginLeft: 8 }}>
                  • <b>{s.pressureActual} mmHg</b>
                  {s.limb && (
                    <span style={{ color: 'var(--tt-muted)' }}>
                      {' '}({s.limb})
                    </span>
                  )}
                </span>
              )}
            </div>

            {/* LOAD METRICS */}
            {s.pain !== undefined && (
              <div style={{ fontSize: 13, color: 'var(--tt-muted)' }}>
                Pain {s.pain} • RPE {s.rpe} • Fatigue {s.fatigue}
              </div>
            )}

            {/* STOP EVENT */}
            {s.stopped && (
              <div style={{ color: '#dc2626', fontSize: 13 }}>
                🛑 Stopped: {s.stopReason || 'No reason logged'}
              </div>
            )}

            {/* EXCLUSION */}
            {s.excludedMid && (
              <div style={{ color: '#d97706', fontSize: 13 }}>
                ⚠ Excluded: {s.note || 'No note logged'}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
    