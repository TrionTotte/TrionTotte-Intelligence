'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { patientStore } from '../../../../lib/db/patientStore'
import { generateExercisePlan } from '../../../../lib/ai/exerciseSelectionEngine'
import { EXERCISE_SEED } from '../../../../lib/exercises/exerciseSeed'
import { calculateActualPressure } from '../../../../lib/ai/pressureEngine'

function detectLimbFromPatient(p: any): 'upper' | 'lower' {
  const text =
    (p.affectedLimb || '') +
    ' ' +
    (p.primaryGoal || '') +
    ' ' +
    (p.notes || '')

  const t = text.toLowerCase()

  if (
    t.includes('arm') ||
    t.includes('shoulder') ||
    t.includes('elbow') ||
    t.includes('wrist')
  ) return 'upper'

  return 'lower'
}

function inferMuscleGroup(p: any) {
  const t =
    (p.diagnosis || '') +
    ' ' +
    (p.injury || '') +
    ' ' +
    (p.notes || '')

  const s = t.toLowerCase()

  if (s.includes('tennis') || s.includes('elbow')) return 'forearm'
  if (s.includes('shoulder')) return 'shoulder'
  if (s.includes('acl') || s.includes('knee')) return 'quad'
  if (s.includes('hamstring')) return 'hamstring'
  if (s.includes('calf') || s.includes('ankle')) return 'calf'

  return 'shoulder'
}

export default function NewPatientSessionPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [patient, setPatient] = useState<any>(null)
  const [session, setSession] = useState<any>(null)
  const [selectedExercises, setSelectedExercises] = useState<any[]>([])
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [manualPressure, setManualPressure] = useState<number | null>(null)
  const [limb, setLimb] = useState<'upper' | 'lower'>('lower')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const p = await patientStore.get(id)
      if (!p) return

      const autoLimb = detectLimbFromPatient(p)
     const muscle = inferMuscleGroup(p)

const ai = generateExercisePlan({
  patient: { injury_muscle_group: muscle },
  readinessScore: 70,
  lastSessionPain: 3,
  exerciseLibrary: []
})


      const pressurePercent = 55

      const pressureInfo = calculateActualPressure({
        pressurePercent,
        lopLower: autoLimb === 'lower' ? p.lop : null,
        lopUpper: autoLimb === 'upper' ? p.lop : null,
        targetMuscles: [muscle]
      })

      const aiExercises = ai.exercises || []

      setPatient(p)
      setLimb(autoLimb)
      setSession({
        exercises: aiExercises,
        pressurePercent,
        pressureMmhg: pressureInfo.mmhg,
        targetMuscles: [muscle]
      })

      // AI picks auto-selected initially
      setSelectedExercises(aiExercises)

      setLoading(false)
    }

    load()
  }, [id])

  function toggleExercise(ex: any) {
    setSelectedExercises(prev =>
      prev.some(e => e.name === ex.name)
        ? prev.filter(e => e.name !== ex.name)
        : [...prev, ex]
    )
  }

  function startSession() {
    const pressurePercent = manualPressure ?? session.pressurePercent

    const pressureInfo = calculateActualPressure({
      pressurePercent,
      lopLower: limb === 'lower' ? patient.lop : null,
      lopUpper: limb === 'upper' ? patient.lop : null,
      targetMuscles: session.targetMuscles
    })

    sessionStorage.setItem(
      'patientSessionSetup',
      JSON.stringify({
        id: Date.now(),
        exercises: selectedExercises,
        pressurePercent,
        pressureMmhg: pressureInfo.mmhg,
        limb
      })
    )

    router.push(`/patients/${patient.id}/sessions/live`)
  }

  if (loading)
    return <div className="p-6 text-center">Building AI session…</div>

  return (
    <div style={{ padding: '32px 20px' }}>
      <div
        style={{
          maxWidth: 860,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 24
        }}
      >
        {/* HEADER */}
        <div className="card" style={{ padding: 22 }}>
          <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
            Clinical BFR Session
          </div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>
            {patient.fullName}
          </div>
          <div style={{ fontSize: 13, marginTop: 6 }}>
            Target: {session.targetMuscles.join(', ')} • {limb} limb
          </div>
        </div>

        {/* PRESSURE */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm">AI Pressure</div>
          <div className="text-3xl font-bold">
            {manualPressure ?? session.pressurePercent}% LOP
          </div>

          {session.pressureMmhg && (
            <div className="text-blue-600 font-semibold">
              {session.pressureMmhg} mmHg
            </div>
          )}

          <input
            type="range"
            min={40}
            max={80}
            value={manualPressure ?? session.pressurePercent}
            onChange={e => setManualPressure(parseInt(e.target.value))}
            className="w-full mt-2"
          />
        </div>

        {/* SELECTED EXERCISES */}
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
            Selected Exercises
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {selectedExercises.map(ex => (
              <div
                key={ex.name}
                onClick={() => toggleExercise(ex)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 20,
                  background: '#111',
                  color: '#fff',
                  fontSize: 12,
                  cursor: 'pointer'
                }}
              >
                {ex.name} ✕
              </div>
            ))}
          </div>
        </div>

        {/* AI RECOMMENDED */}
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
            AI Recommended
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {session.exercises.slice(0, 8).map((ex: any) => (
              <div
                key={ex.name}
                onClick={() => toggleExercise(ex)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 16,
                  fontSize: 12,
                  cursor: 'pointer',
                  background: selectedExercises.some(e => e.name === ex.name)
                    ? '#111'
                    : '#e5e7eb',
                  color: selectedExercises.some(e => e.name === ex.name)
                    ? '#fff'
                    : '#333',
                  fontWeight: 600
                }}
              >
                {ex.name}
              </div>
            ))}
          </div>
        </div>

        {/* SEARCH */}
        <div className="card" style={{ padding: 18 }}>
          <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
            Search Exercises
          </div>

          <input
            placeholder="Search exercises (e.g. wrist, quad, calf)"
            onChange={(e) => {
              const q = e.target.value.toLowerCase()
              const results = EXERCISE_SEED.filter((ex: any) =>
                ex.name.toLowerCase().includes(q)
              ).slice(0, 12)

              setSearchResults(results)
            }}
            style={{
              width: '100%',
              marginTop: 8,
              padding: 10,
              borderRadius: 10,
              border: '1px solid var(--tt-border)'
            }}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {searchResults.map((ex: any) => (
              <div
                key={ex.name}
                onClick={() => toggleExercise(ex)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 16,
                  background: '#f1f5f9',
                  fontSize: 12,
                  cursor: 'pointer'
                }}
              >
                {ex.name}
              </div>
            ))}
          </div>
        </div>

        <button
          className="btn btn-primary"
          style={{ padding: 18, fontSize: 18 }}
          onClick={startSession}
        >
          Start Clinical Session
        </button>
      </div>
    </div>
  )
}
