'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../../lib/db/athleteStore'
import { generateProgression } from '../../../../lib/ai/progressionEngine'
import { generateSessionSummary } from '../../../../lib/ai/sessionSummaryEngine'
import { updateAdaptiveProfile } from '../../../../lib/ai/adaptiveLearningEngine'


function progressionAdvice(sessions: any[]) {
  if (sessions.length < 3) return 'Building baseline data'

  const recent = sessions.slice(-3)

  const avgPain =
    recent.reduce((s, x) => s + (x.pain || 0), 0) / recent.length

  const avgRpe =
    recent.reduce((s, x) => s + (x.rpe || 0), 0) / recent.length

  const stops = recent.filter(s => s.stopped).length

  if (stops >= 2) return 'Reduce load — repeated stop events'
  if (avgPain > 6) return 'Hold load — high pain trend'
  if (avgRpe > 8) return 'Hold load — excessive exertion'

  if (avgPain < 3 && avgRpe < 6)
    return 'Safe to progress intensity'

  return 'Maintain current load'
}

export default function AthleteSessionExecutionPage() {
  const router = useRouter()
  const params = useParams()

  const athleteId = params.id as string
  const sessionId = params.sessionId as string

  const [athlete, setAthlete] = useState<any>(null)
  const [session, setSession] = useState<any>(null)

  const [painDuring, setPainDuring] = useState(0)
  const [painAfter, setPainAfter] = useState(0)
  const [rpe, setRpe] = useState(0)
  const [tightness, setTightness] = useState(0)
  const [fatigue, setFatigue] = useState(0)
  const [pump, setPump] = useState(0)

  const [stopped, setStopped] = useState(false)
  const [stopReason, setStopReason] = useState('')

  const [exerciseDone, setExerciseDone] = useState<Record<number, boolean>>({})

  const [notes, setNotes] = useState('')

  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const a = await athleteStore.get(athleteId)
      const sessions = a?.sessions || []
      const current = sessions.find((s: any) => s.id === sessionId)

      setAthlete(a)
      setSession(current)
      setLoading(false)
    }

    load()
  }, [athleteId, sessionId])

  function toggleExercise(i: number) {
    setExerciseDone(prev => ({
      ...prev,
      [i]: !prev[i]
    }))
  }

  async function completeSession() {
    setSaving(true)

    const completionRate =
      session.exercises?.length
        ? Object.values(exerciseDone).filter(Boolean).length /
          session.exercises.length
        : 1

    /* ===============================
       PROGRESSION ENGINE
    =============================== */

    const progression = generateProgression({
      pain: painDuring,
      painAfter,
      rpe,
      pressure: session.pressure,
      fatigue,
      tightness,
      completionRate,
      stopped
    })

    /* ===============================
       SESSION SUMMARY AI
    =============================== */

    const aiSummary = generateSessionSummary({
      pain: painDuring,
      painAfter,
      rpe,
      fatigue,
      tightness,
      pump,
      completionRate,
      stopped
    })

    /* ===============================
       UPDATE SESSION DATA
    =============================== */

    const updatedSessions = (athlete.sessions || []).map((s: any) =>
      s.id === sessionId
        ? {
            ...s,
            pain: painDuring,
            painAfter,
            rpe,
            fatigue,
            tightness,
            pump,
            stopped,
            stopReason,
            completionRate,
            outcomeNotes: aiSummary,
            nextPressureRecommendation: progression.nextPressure,
            volumePlan: progression.volumeAdjustment,
            safety: progression.safety,
            completedAt: Date.now()
          }
        : s
    )

    /* ===============================
       🧠 ADAPTIVE LEARNING ENGINE
       (THIS IS THE NEW PART)
    =============================== */

    const newAdaptiveProfile = updateAdaptiveProfile(
      updatedSessions,
      athlete.adaptiveProfile
    )

    /* ===============================
       SAVE EVERYTHING
    =============================== */

    await athleteStore.update(athleteId, {
      sessions: updatedSessions,
      adaptiveProfile: newAdaptiveProfile
    })

    router.push(`/athletes/${athleteId}`)
  }

  if (loading) return <div>Loading session…</div>
  if (!athlete || !session) return <div>Session not found</div>

  const advice = progressionAdvice(athlete.sessions || [])

  const matchProtection =
    athlete.nextMatchInDays && athlete.nextMatchInDays <= 3

  return (
    <div className="space-y-6">

      <h1 className="heading-lg">BFR Session Execution</h1>

      {matchProtection && (
        <div className="card p-4 border-2 border-yellow-500">
          <div className="font-semibold text-yellow-700">
            Match Protection Active
          </div>
          <div className="text-sm">
            Match in {athlete.nextMatchInDays} days — keep load conservative
          </div>
        </div>
      )}

      <div className="card p-4">
        <div className="text-xs text-muted">AI Progression Advice</div>
        <div className="font-semibold">{advice}</div>
      </div>

      {/* EXERCISE TRACKING */}
      <div className="card p-5 space-y-3">
        <div className="font-semibold">Exercise Completion</div>

        {session.exercises?.map((ex: any, i: number) => (
          <label key={i} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={exerciseDone[i] || false}
              onChange={() => toggleExercise(i)}
            />
            {ex.name}
          </label>
        ))}
      </div>

      {/* STOP EVENT */}
      <div className="card p-5 space-y-3">
        <label className="flex gap-2 items-center">
          <input
            type="checkbox"
            checked={stopped}
            onChange={() => setStopped(!stopped)}
          />
          Stop Session Early
        </label>

        {stopped && (
          <input
            placeholder="Reason (pain spike, dizziness, cramp...)"
            value={stopReason}
            onChange={e => setStopReason(e.target.value)}
            className="w-full border rounded-xl px-3 py-2"
          />
        )}
      </div>

      <Slider title="Pain DURING" value={painDuring} setValue={setPainDuring} />
      <Slider title="Pain AFTER" value={painAfter} setValue={setPainAfter} />
      <Slider title="RPE" value={rpe} setValue={setRpe} />
      <Slider title="Muscle Tightness" value={tightness} setValue={setTightness} />
      <Slider title="Fatigue Level" value={fatigue} setValue={setFatigue} />
      <Slider title="Pump Quality" value={pump} setValue={setPump} />

      <div className="card p-5">
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Clinical / performance notes..."
          className="w-full border rounded-xl p-3"
          rows={3}
        />
      </div>

      <button
        onClick={completeSession}
        disabled={saving}
        className="btn btn-primary w-full"
      >
        {saving ? 'Saving…' : 'Complete Session'}
      </button>
    </div>
  )
}

function Slider({ title, value, setValue }: any) {
  return (
    <div className="card p-5">
      <div className="font-semibold">{title}</div>
      <input
        type="range"
        min={0}
        max={10}
        value={value}
        onChange={e => setValue(parseInt(e.target.value))}
        className="w-full"
      />
      <div className="text-center text-lg">{value}</div>
    </div>
  )
}
