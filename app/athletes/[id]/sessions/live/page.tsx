'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../../lib/db/athleteStore'
import { supabase } from '../../../../lib/cloud/supabaseClient'
import { getOrgId } from '../../../../lib/cloud/getOrgId'


type Status = 'active' | 'rest' | 'paused'

export default function LiveAthleteSessionPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [athlete, setAthlete] = useState<any>(null)
  const [setup, setSetup] = useState<any>(null)

  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [status, setStatus] = useState<Status>('active')

  const [time, setTime] = useState(0)
  const [restTime, setRestTime] = useState(30)

  const [showStop, setShowStop] = useState(false)
  const [stopReason, setStopReason] = useState('')

  const [showEndConfirm, setShowEndConfirm] = useState(false)
  const [notes, setNotes] = useState('')

  /* ================= METRICS ================= */
  const [metrics, setMetrics] = useState({
    pain: 0,
    rpe: 5,
    fatigue: 3,
    tightness: 2,
    pump: 5,
    soreness: 2
  })

  /* ================= LOAD SESSION ================= */
  useEffect(() => {
    async function load() {
      const a = await athleteStore.get(id)
      setAthlete(a)

      const raw = sessionStorage.getItem('activeSession')
      if (!raw) return

      const parsed = JSON.parse(raw)

      const normalized = (parsed.exercises || []).map((ex: any) => {
        if (typeof ex === 'string') {
          return { name: ex, sets: 4, reps: 15, setsCompleted: 0 }
        }
        return {
          name: ex.name,
          sets: ex.sets || 4,
          reps: ex.reps || 15,
          setsCompleted: ex.setsCompleted || 0
        }
      })

      setSetup({
        ...parsed,
        exercises: normalized
      })
    }

    load()
  }, [id])

  const exercises = setup?.exercises || []
  const current = exercises[exerciseIndex]

  /* ================= TIMER ================= */
  useEffect(() => {
    if (status !== 'active') return
    const i = setInterval(() => setTime(t => t + 1), 1000)
    return () => clearInterval(i)
  }, [status])

  useEffect(() => {
    if (status !== 'rest') return
    if (restTime === 0) return
    const i = setInterval(() => setRestTime(t => t - 1), 1000)
    return () => clearInterval(i)
  }, [status, restTime])

  function format(sec: number) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  /* ================= SET FLOW ================= */
  function completeSet() {
    setSetup((prev: any) => {
      const copy = { ...prev }
      const list = [...copy.exercises]

      const ex = list[exerciseIndex]
      ex.setsCompleted = (ex.setsCompleted || 0) + 1

      if (ex.setsCompleted >= ex.sets) {
        setStatus('paused')
      } else {
        setStatus('rest')
        setRestTime(30)
      }

      setTime(0)
      return { ...copy, exercises: list }
    })
  }

  function nextSet() {
    setStatus('active')
    setTime(0)
  }

  function nextExercise() {
    setExerciseIndex(i => i + 1)
    setStatus('active')
    setTime(0)
  }

  const finishedExercise =
    current?.setsCompleted >= current?.sets

  /* ================= STOP ================= */
  function confirmStop() {
    setSetup((prev: any) => ({
      ...prev,
      stopped: true,
      stopReason,
      stopExercise: current?.name,
      stopSet: current?.setsCompleted || 0
    }))
    setShowStop(false)
    setStatus('paused')
  }

  /* ================= SAVE SESSION (FINAL FIXED) ================= */
async function finishSession() {
  if (!setup || !athlete) return

  const sessionData = {
    pressure: setup.pressurePercent ?? null,
    pressureMmhg: setup.pressureActual ?? null,
    limb: setup.limb ?? null,

    exercises: setup.exercises ?? [],

    pain: metrics.pain,
    rpe: metrics.rpe,
    fatigue: metrics.fatigue,
    tightness: metrics.tightness,
    pump: metrics.pump,
    soreness: metrics.soreness,

    stopped: setup.stopped === true || !!stopReason,
    stopReason: stopReason || setup.stopReason || null,
    stopExercise: setup.stopExercise ?? current?.name ?? null,
    stopSet: setup.stopSet ?? current?.setsCompleted ?? 0,

    notes: notes ? String(notes) : '',

    sessionType: 'athlete',
    date: Date.now()
  }

  console.log('SAVING SESSION:', sessionData)

  /* ===== LOCAL SAVE ===== */
  await athleteStore.addSession(id, sessionData)

  /* ===== CLOUD SAVE ===== */
  try {
    const orgId = await getOrgId()

    if (orgId) {
      const {
        data: { user }
      } = await supabase.auth.getUser()

      if (!user) throw new Error('No authenticated user')

      const { error } = await supabase
        .from('sessions')
        .insert({
          id: crypto.randomUUID(), // 🔥 ADD THIS BACK
          org_id: orgId,
          athlete_id: id,
          created_by: user.id,
          data: {
            ...sessionData,
            createdAt: Date.now()
          }
        })

      if (error) {
        console.error('SESSION INSERT FAILED:', error)
      }
    }
  } catch (err) {
    console.error('SESSION CLOUD ERROR:', err)
  }

  /* ===== CLEAR ACTIVE SESSION ===== */
  if (typeof window !== 'undefined') {
    window.sessionStorage.removeItem('activeSession')
  }

  router.push(`/athletes/${id}`)
}
  if (!setup)
    return <div className="p-6 text-center">Preparing session…</div>

  return (
    <div style={{ padding: '32px 20px' }}>
      <div style={{ maxWidth: 820, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>

        <h1 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700 }}>
          {athlete?.fullName} — Live BFR Session
        </h1>

        {/* PRESSURE */}
        <div className="card" style={{ padding: 22, textAlign: 'center' }}>
          <div style={{ fontSize: 12, opacity: 0.6 }}>Working Pressure</div>
          <div style={{ fontSize: 22, fontWeight: 600 }}>
            {setup.pressureActual} mmHg
          </div>
        </div>

        {/* EXERCISE */}
        <div className="card" style={{ padding: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 12, opacity: 0.6 }}>
            Exercise {exerciseIndex + 1} / {exercises.length}
          </div>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{current?.name}</div>
          <div style={{ fontSize: 15 }}>
            {current?.setsCompleted || 0} / {current?.sets} sets
          </div>
        </div>

        {/* TIMER */}
        <div className="card" style={{ padding: 18, display: 'flex', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>Status</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{status}</div>
          </div>
          <div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>Time</div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {status === 'rest' ? `${restTime}s` : format(time)}
            </div>
          </div>
        </div>

        {/* CONTROLS */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          {status === 'active' && !finishedExercise && (
            <button onClick={completeSet} className="btn btn-primary">
              Complete Set
            </button>
          )}

          {status === 'rest' && (
            <button onClick={nextSet} disabled={restTime > 0} className="btn btn-primary">
              Start Next Set
            </button>
          )}

          {finishedExercise && exerciseIndex < exercises.length - 1 && (
            <button onClick={nextExercise} className="btn btn-warning">
              Next Exercise
            </button>
          )}

          <button onClick={() => setShowStop(true)} className="btn btn-danger">
            Stop Athlete
          </button>

          <button onClick={() => setShowEndConfirm(true)} className="btn btn-success">
            End Session
          </button>
        </div>

        {/* METRICS */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ fontWeight: 700, marginBottom: 12 }}>Athlete Metrics</div>

          {Object.entries(metrics).map(([k, v]) => (
            <div key={k} style={{ marginBottom: 10 }}>
              <div style={{ textTransform: 'capitalize' }}>{k}: {v}</div>
              <input
                type="range"
                min={0}
                max={10}
                value={v as number}
                onChange={e =>
                  setMetrics(m => ({ ...m, [k]: Number(e.target.value) }))
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* STOP MODAL */}
      {showStop && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded-xl w-full max-w-md space-y-4">
            <div className="font-semibold">Reason for stopping</div>

            <select value={stopReason} onChange={e => setStopReason(e.target.value)} className="input w-full">
              <option value="">Select reason</option>
              <option>Pain spike</option>
              <option>Numbness</option>
              <option>Dizziness</option>
              <option>Excess fatigue</option>
              <option>Tightness</option>
            </select>

            <button onClick={confirmStop} className="btn btn-danger w-full">
              Confirm Stop
            </button>

            <button onClick={() => setShowStop(false)} className="btn btn-secondary w-full">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* NOTES MODAL */}
      {showEndConfirm && (
  <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
    <div className="bg-white p-6 rounded-xl w-full max-w-md space-y-4">

      <div className="font-semibold text-lg">
        End Session & Add Notes
      </div>

      <div className="text-xs text-muted">
        Pain behavior, tolerance, issues, stop reasons, athlete feedback.
        This helps AI learn and guide future sessions.
      </div>

      <textarea
        placeholder="e.g. Pain increased after 2nd set, reduced pressure helped. Mild numbness in left arm."
        value={notes}
        onChange={e => setNotes(e.target.value)}
        className="input w-full h-28"
      />

      <button
        onClick={finishSession}
        className="btn btn-success w-full h-12"
      >
        Save & Finish
      </button>

      <button
        onClick={() => setShowEndConfirm(false)}
        className="btn btn-secondary w-full h-12"
      >
        Cancel
      </button>

    </div>
  </div>
)}

    </div>
  )
}
