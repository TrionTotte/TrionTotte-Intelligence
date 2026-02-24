'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { patientStore } from '../../../../lib/db/patientStore'
import BackButton from '../../../../components/ui/BackButton'


export default function SessionExecutionPage() {
  const router = useRouter()
  const params = useParams()

  const patientId = params.id as string
  const sessionId = params.sessionId as string

  const [patient, setPatient] = useState<any>(null)
  const [session, setSession] = useState<any>(null)

  const [pain, setPain] = useState(0)
  const [painAfter, setPainAfter] = useState(0)
  const [rpe, setRpe] = useState(0)
  const [notes, setNotes] = useState('')

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      const p = await patientStore.get(patientId)
      const s = await patientStore.getSession(patientId, sessionId)

      setPatient(p)
      setSession(s)

      // Pre-fill values if already completed
      if (s) {
        setPain(s.painDuring || 0)
        setPainAfter(s.painAfter || 0)
        setRpe(s.rpe || 0)
        setNotes(s.outcomeNotes || '')
      }

      setLoading(false)
    }

    load()
  }, [patientId, sessionId])

  async function completeSession() {
    if (!session) return

    setSaving(true)

    await patientStore.updateSession(patientId, session.id, {
      status: 'completed',
      painDuring: pain,
      painAfter: painAfter,
      rpe,
      outcomeNotes: notes,
    })

    router.push(`/patients/${patientId}`)
  }

  if (loading) return <div>Loading session…</div>

  if (!session || !patient)
    return <div className="text-red-600">Session not found</div>

  const isCompleted = session.status === 'completed'

return (
  <div className="space-y-6">

    <BackButton />


      <h1 className="heading-lg">BFR Session</h1>

      <div className="card p-4">
        <div className="text-sm text-muted">Patient</div>
        <div className="font-semibold">{patient.fullName}</div>
      </div>

      {/* EXERCISES */}
      <div className="card p-5">
        <div className="font-semibold mb-2">Exercises</div>
        {session.exercises?.map((ex: any, i: number) => (
          <div key={i} className="py-1">
            {ex.name}
          </div>
        ))}
      </div>

      {/* If session already completed → READ ONLY MODE */}
      {isCompleted ? (
        <>
          <div className="card p-5 space-y-3">
            <div className="font-semibold">Session Summary</div>

            <div>
              <div className="text-xs text-muted">Pain During</div>
              <div className="text-lg font-medium">{pain}</div>
            </div>

            <div>
              <div className="text-xs text-muted">Pain After</div>
              <div className="text-lg font-medium">{painAfter}</div>
            </div>

            <div>
              <div className="text-xs text-muted">RPE</div>
              <div className="text-lg font-medium">{rpe}</div>
            </div>

            {notes && (
              <div>
                <div className="text-xs text-muted">Notes</div>
                <div>{notes}</div>
              </div>
            )}
          </div>

          <button
            onClick={() => router.push(`/patients/${patientId}`)}
            className="btn btn-primary w-full h-12"
          >
            Close
          </button>
        </>
      ) : (
        <>
          {/* PAIN DURING */}
          <div className="card p-5">
            <div className="font-semibold">Pain During (0–10)</div>
            <input
              type="range"
              min={0}
              max={10}
              value={pain}
              onChange={e => setPain(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-center text-lg font-medium">{pain}</div>
          </div>

          {/* PAIN AFTER */}
          <div className="card p-5">
            <div className="font-semibold">Pain After (0–10)</div>
            <input
              type="range"
              min={0}
              max={10}
              value={painAfter}
              onChange={e => setPainAfter(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-center text-lg font-medium">{painAfter}</div>
          </div>

          {/* RPE */}
          <div className="card p-5">
            <div className="font-semibold">RPE (0–10)</div>
            <input
              type="range"
              min={0}
              max={10}
              value={rpe}
              onChange={e => setRpe(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="text-center text-lg font-medium">{rpe}</div>
          </div>

          {/* NOTES */}
          <div className="card p-5">
            <div className="text-xs text-muted mb-1">Session Notes</div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full border rounded-xl p-3"
              rows={3}
            />
          </div>

          <button
            onClick={completeSession}
            disabled={saving}
            className="btn btn-primary w-full h-12"
          >
            {saving ? 'Saving…' : 'Complete Session'}
          </button>
        </>
      )}
    </div>
  )
}
