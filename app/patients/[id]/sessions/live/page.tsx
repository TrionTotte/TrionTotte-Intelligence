'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { patientStore, getLastSession } from '../../../../lib/db/patientStore'

type SessionStatus = 'active' | 'paused' | 'rest'

export default function LiveSessionPage() {
  const router = useRouter()
  const params = useParams()
  const patientId = params.id as string

  const [patient, setPatient] = useState<any>(null)
  const [session, setSession] = useState<any>(null)

  const patientLOP = patient?.lop || 0
  const pressurePercent = session?.pressurePercent || 60
  const workingPressure =
    session?.pressureMmhg ||
    Math.round((patientLOP * pressurePercent) / 100)

  const [status, setStatus] = useState<SessionStatus>('active')
  const [time, setTime] = useState(0)
  const [restTime, setRestTime] = useState(30)
  const [showEndConfirm, setShowEndConfirm] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(false)

  const [rpe, setRpe] = useState(5)
  const [painDuring, setPainDuring] = useState(0)
  const [painAfter, setPainAfter] = useState(0)
  const [physioNotes, setPhysioNotes] = useState('')

  const [exercises, setExercises] = useState<any[]>([])
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0)

  useEffect(() => {
    async function load() {
      const p = await patientStore.get(patientId)
      setPatient(p)

      const raw = sessionStorage.getItem('patientSessionSetup')

      if (raw) {
        const setup = JSON.parse(raw)
        setSession(setup)
        setExercises(setup.exercises || [])
        return
      }

      const last = await getLastSession(patientId)
      if (last) {
        setSession(last)
        setExercises(last.exercises || [])
      }
    }

    load()
  }, [patientId])

  const activeExercise = exercises[activeExerciseIndex]

  function speak(text: string) {
    if (!voiceEnabled) return
    if (!('speechSynthesis' in window)) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.95
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }

  useEffect(() => {
    if (status !== 'active') return
    const i = setInterval(() => setTime(t => t + 1), 1000)
    return () => clearInterval(i)
  }, [status])

  useEffect(() => {
    if (status !== 'rest') return
    if (restTime === 0) {
      speak('Start the next set')
      return
    }
    const i = setInterval(() => setRestTime(t => t - 1), 1000)
    return () => clearInterval(i)
  }, [status, restTime])

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  function handleCompleteSet() {
    setExercises(prev => {
      const updated = prev.map((ex, i) =>
        i === activeExerciseIndex
          ? { ...ex, setsCompleted: (ex.setsCompleted || 0) + 1 }
          : ex
      )

      const current = updated[activeExerciseIndex]

      if (current.setsCompleted >= current.sets) {
        setStatus('paused')
        setTime(0)
      } else {
        setStatus('rest')
        setRestTime(30)
        setTime(0)
      }

      return updated
    })
  }

  function startNextSet() {
    setStatus('active')
    setTime(0)
  }

  function moveToNextExercise() {
    setActiveExerciseIndex(i => i + 1)
    setStatus('active')
    setTime(0)
  }

  const exerciseComplete =
    activeExercise?.setsCompleted >= activeExercise?.sets

  async function finishSession() {
    if (!patient) return

    const sessionData: any = {
      pressure: pressurePercent,
      pressureActual: workingPressure,
      limb: session?.limb || 'upper',
      exercises: exercises || [],
      rpe,
      painDuring,
      painAfter,
      outcomeNotes: physioNotes,
      notes: physioNotes,
      sessionType: 'clinical',
      date: Date.now()
    }

    await patientStore.addSession(patientId, sessionData)

    try {
      const res = await fetch('/api/ai/next-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lop: patientLOP,
          pressurePercent,
          rpe,
          painDuring,
          painAfter,
          notes: physioNotes
        })
      })

      if (res.ok) {
        const text = await res.text()
        if (text) {
          sessionStorage.setItem('nextSessionSuggestion', text)
        }
      }
    } catch (e) {
      console.log('AI suggestion skipped')
    }

    sessionStorage.removeItem('patientSessionSetup')
    router.push(`/patients/${patientId}`)
  }

  if (!session || exercises.length === 0)
    return <div className="p-6 text-center">Preparing session…</div>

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
        <h1 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700 }}>
          {patient?.fullName} — Live Clinical BFR Session
        </h1>

        {/* PRESSURE */}
        <div className="card" style={{ padding: 22, textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
            Working Pressure
          </div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            {workingPressure} mmHg
          </div>
          <div style={{ fontSize: 13 }}>
            {pressurePercent}% LOP • LOP {patientLOP}
          </div>
        </div>

        {/* VOICE */}
        <div
          className="card"
          style={{
            padding: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ fontWeight: 600 }}>Voice Prompts</div>
          <button
            onClick={() => setVoiceEnabled(v => !v)}
            className={`btn ${voiceEnabled ? 'btn-success' : 'btn-secondary'}`}
          >
            {voiceEnabled ? 'On' : 'Off'}
          </button>
        </div>

        {/* EXERCISE */}
        <div className="card" style={{ padding: 22, textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
            Exercise {activeExerciseIndex + 1} / {exercises.length}
          </div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {activeExercise?.name}
          </div>
          <div style={{ fontSize: 14 }}>
            {activeExercise?.setsCompleted || 0} / {activeExercise?.sets} sets
          </div>
        </div>

        {/* STATUS + TIME */}
        <div
          className="card"
          style={{
            padding: 18,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, opacity: 0.6 }}>Status</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>
              {status}
            </div>
          </div>

          <div
            style={{
              width: 1,
              height: 36,
              background: 'var(--tt-border)'
            }}
          />

          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, opacity: 0.6 }}>Time</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4 }}>
              {status === 'rest' ? `${restTime}s` : formatTime(time)}
            </div>
          </div>
        </div>

        {/* CONTROLS */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          {status === 'active' && !exerciseComplete && (
            <button onClick={handleCompleteSet} className="btn btn-primary">
              Complete Set
            </button>
          )}

          {status === 'rest' && (
            <button
              onClick={startNextSet}
              disabled={restTime > 0}
              className="btn btn-primary"
            >
              Start Next Set
            </button>
          )}

          {exerciseComplete &&
            activeExerciseIndex < exercises.length - 1 && (
              <button
                onClick={moveToNextExercise}
                className="btn btn-warning"
              >
                Next Exercise
              </button>
            )}
        </div>

        {/* METRICS */}
        <div className="card" style={{ padding: 20 }}>
          <div>Pain During: {painDuring}</div>
          <input type="range" min={0} max={10} value={painDuring} onChange={e => setPainDuring(Number(e.target.value))} />

          <div>Pain After: {painAfter}</div>
          <input type="range" min={0} max={10} value={painAfter} onChange={e => setPainAfter(Number(e.target.value))} />

          <div>RPE: {rpe}</div>
          <input type="range" min={0} max={10} value={rpe} onChange={e => setRpe(Number(e.target.value))} />
        </div>

        <button
          onClick={() => setShowEndConfirm(true)}
          className="btn btn-success"
          style={{ padding: 16, fontSize: 16 }}
        >
          End Session
        </button>
      </div>

      {showEndConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-4">
          <div className="bg-white p-6 rounded-xl w-full max-w-md space-y-4">
            <textarea
              placeholder="Physio notes"
              value={physioNotes}
              onChange={e => setPhysioNotes(e.target.value)}
              className="w-full border rounded p-3"
            />

            <button onClick={finishSession} className="btn btn-success w-full">
              Save & Finish
            </button>

            <button
              onClick={() => setShowEndConfirm(false)}
              className="btn btn-secondary w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
