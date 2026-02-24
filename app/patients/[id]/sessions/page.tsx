'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { patientStore } from '../../../lib/db/patientStore'
import BackButton from '../../../components/ui/BackButton'

type Session = {
  id: string
  createdAt: number
  pressurePercent: number
  pressureMmhg: number | null
  focus: string
  exercises: any[]
  status?: 'draft' | 'completed'
}

export default function SessionHistoryPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [sessions, setSessions] = useState<Session[]>([])
  const [patientName, setPatientName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const patient = await patientStore.get(id)
        if (!patient) return

        if (active) {
          setPatientName(patient.fullName)
          setSessions(patient.sessions ?? [])
        }
      } catch (e) {
        console.error('Failed to load sessions', e)
      } finally {
        if (active) setLoading(false)
      }
    }

    if (id) load()

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        <div className="text-muted">Loading sessions…</div>
      </div>
    )
  }

  return (
    <div style={{ padding: '32px 20px' }}>
      {/* CENTER COLUMN */}
      <div
        style={{
          maxWidth: 820,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 24
        }}
      >
        <BackButton />

        {/* TITLE */}
        <h1 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700 }}>
          Session History
        </h1>

        {/* PATIENT NAME CARD */}
        <div className="card" style={{ padding: 18, textAlign: 'center' }}>
          <div style={{ fontSize: 13, color: 'var(--tt-muted)' }}>
            Patient
          </div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>
            {patientName}
          </div>
        </div>

        {/* EMPTY STATE */}
        {sessions.length === 0 && (
          <div
            className="card"
            style={{
              padding: 32,
              textAlign: 'center',
              color: 'var(--tt-muted)'
            }}
          >
            No sessions yet.
          </div>
        )}

        {/* SESSION CARDS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {sessions
            .sort((a, b) => b.createdAt - a.createdAt)
            .map(session => (
              <button
                key={session.id}
                onClick={() =>
                  router.push(`/patients/${id}/sessions/${session.id}`)
                }
                className="card"
                style={{
                  padding: 18,
                  textAlign: 'left',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                {/* LEFT SIDE */}
                <div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>
                    {session.pressurePercent}% LOP
                  </div>

                  <div style={{ fontSize: 13, color: 'var(--tt-muted)' }}>
                    {session.focus}
                  </div>
                </div>

                {/* RIGHT SIDE */}
                <div style={{ textAlign: 'right', fontSize: 12 }}>
                  <div style={{ color: 'var(--tt-muted)' }}>
                    {new Date(session.createdAt).toLocaleDateString()}
                  </div>

                  {session.status === 'draft' && (
                    <div style={{ color: '#f59e0b', fontWeight: 600 }}>
                      Draft
                    </div>
                  )}

                  {session.status === 'completed' && (
                    <div style={{ color: '#16a34a', fontWeight: 600 }}>
                      Completed
                    </div>
                  )}
                </div>
              </button>
            ))}
        </div>

        {/* NEW SESSION BUTTON */}
        <button
          onClick={() => router.push(`/patients/${id}/sessions/new`)}
          className="btn btn-primary"
          style={{
            height: 52,
            fontSize: 16,
            fontWeight: 600
          }}
        >
          Start New Session
        </button>
      </div>
    </div>
  )
}
