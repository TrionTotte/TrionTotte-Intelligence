  'use client'

  import { useEffect, useMemo, useState } from 'react'
  import { useParams, useRouter } from 'next/navigation'
  import { athleteStore } from '../../../../lib/db/athleteStore'
  import { generateAthleteBFRSession } from '../../../../lib/ai/athleteBfrEngine'
  import { getPositionProfile } from '../../../../lib/ai/positionIntelligence'
  import { EXERCISE_SEED } from '../../../../lib/exercises/exerciseSeed'
  import { calculateActualPressure } from '../../../../lib/ai/pressureEngine'
  import { validateSessionPlan } from '../../../../lib/ai/sessionValidationEngine'

/* ================= EXERCISE STRUCTURE BUILDER ================= */

function buildSessionExercises(
  selected: string[],
  aiExercises: any[]
) {
  return selected.map(name => {

    const aiMatch =
      aiExercises?.find((e: any) =>
        (typeof e === 'string'
          ? e
          : e.name) === name
      )

    return {
      id: crypto.randomUUID(),
      name,
      sets: aiMatch?.sets ?? 4,
      reps: aiMatch?.reps ?? 15,
      rest: aiMatch?.rest ?? 30,
      load: null,
      setsCompleted: 0
    }
  })
}
  export default function NewAthleteSessionPage() {
    const router = useRouter()
    const params = useParams()
    const id = params.id as string

    const [athlete, setAthlete] = useState<any>(null)
    const [session, setSession] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    const [selectedExercises, setSelectedExercises] = useState<string[]>([])
    const [manualPressure, setManualPressure] = useState<number | null>(null)
    const [search, setSearch] = useState('')

    /* ================= LOAD AI + POSITION ================= */

    useEffect(() => {
      async function load() {
        const a = await athleteStore.get(id)
        if (!a) return

        const sessions = a.sessions || []

        const ai = generateAthleteBFRSession({
          sport: a.sport,
          position: a.position,
          seasonPhase: a.seasonPhase,
          readiness: 70,
          riskLevel: 'low',
          fatigueScore: 30,
          nextMatchInDays: a.nextMatchInDays,
          stopEvents: 0,
          sessions
        })

        const pos = getPositionProfile(a.position || '')

        const mergedMuscles = Array.from(
          new Set([
            ...(ai.targetMuscles || []),
            ...(pos?.primaryMuscles || []),
            ...(pos?.secondaryMuscles || [])
          ])
        )

        const pressureInfo = calculateActualPressure({
          pressurePercent: ai.pressurePercent,
          lopLower: a.lopLower,
          lopUpper: a.lopUpper,
          targetMuscles: mergedMuscles
        })

        setAthlete(a)
        setSession({
          ...ai,
          targetMuscles: mergedMuscles,
          pressureActual: pressureInfo.mmhg,
          limb: pressureInfo.limb
        })

        setSelectedExercises(
          (ai.exercises || [])
            .slice(0, 6)
            .map((e: any) => (typeof e === 'string' ? e : e.name))
        )

        setLoading(false)
      }

      load()
    }, [id])

    /* ================= AI MINI CHIPS ================= */

    const aiChips = useMemo(() => {
      if (!session?.exercises) return []
      return session.exercises.slice(0, 12)
    }, [session])

    /* ================= SEARCH ================= */

    const searchResults = useMemo(() => {
      if (!search) return []
      return EXERCISE_SEED
        .filter(ex =>
          ex.name.toLowerCase().includes(search.toLowerCase())
        )
        .slice(0, 12)
    }, [search])

    function toggleExercise(name: string) {
      setSelectedExercises(prev =>
        prev.includes(name)
          ? prev.filter(e => e !== name)
          : [...prev, name]
      )
    }

    function addExercise(ex: any) {
      const name = typeof ex === 'string' ? ex : ex.name
      if (selectedExercises.includes(name)) return
      setSelectedExercises(prev => [...prev, name])
    }

    function removeExercise(name: string) {
      setSelectedExercises(prev => prev.filter(e => e !== name))
    }

    async function startSession() {
      if (!athlete || !session) return

      const pressurePercent = manualPressure ?? session.pressurePercent
      

const validation = validateSessionPlan({
  position: athlete.position,
  sport: athlete.sport,
  exercises: selectedExercises
})

if (!validation.approved) {
  alert(
    'Position validation issues:\n' +
      validation.warnings.join('\n')
  )
  return
}

      const pressureInfo = calculateActualPressure({
        pressurePercent,
        lopLower: athlete.lopLower,
        lopUpper: athlete.lopUpper,
        targetMuscles: session.targetMuscles
      })

      const structuredExercises =
  buildSessionExercises(
    selectedExercises,
    session.exercises
  )

sessionStorage.setItem(
  'activeSession',
  JSON.stringify({
    athleteId: athlete.id,
    pressurePercent,
    pressureActual: pressureInfo.mmhg,
    limb: pressureInfo.limb,
    exercises: structuredExercises
  })
)

      router.push(`/athletes/${athlete.id}/sessions/live`)
    }

    if (loading)
      return <div className="p-6 text-center">Building AI session…</div>

    return (
      <div style={{ padding: '32px 20px' }}>
        <div
          style={{
            maxWidth: 820,
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 22
          }}
        >
          {/* CARD 1 — PLAYER + POSITION */}
          <div className="card" style={{ padding: 22 }}>
            <div style={{ fontSize: 12, opacity: 0.6 }}>
              Position Intelligence
            </div>
            <div style={{ fontSize: 26, fontWeight: 700 }}>
              {athlete.fullName}
            </div>
            <div style={{ fontSize: 13, marginTop: 6 }}>
              Target Muscles: {session.targetMuscles.join(', ')}
            </div>
          </div>

          {/* CARD 2 — LOP / PRESSURE */}
          <div className="card" style={{ padding: 22, textAlign: 'center' }}>
            <div style={{ fontSize: 12, opacity: 0.6 }}>
              AI Pressure
            </div>

            <div style={{ fontSize: 28, fontWeight: 700 }}>
              {manualPressure ?? session.pressurePercent}% LOP
            </div>

            {session.pressureActual && (
              <div style={{ color: '#2563eb', fontWeight: 600 }}>
                {session.pressureActual} mmHg ({session.limb})
              </div>
            )}

            <input
              type="range"
              min={40}
              max={80}
              value={manualPressure ?? session.pressurePercent}
              onChange={e => setManualPressure(parseInt(e.target.value))}
              style={{ width: '100%', marginTop: 12 }}
            />
          </div>

          {/* CARD 3 — SELECTED (MINI CHIPS STYLE LIKE AI) */}
  <div className="card" style={{ padding: 18 }}>
    <div style={{ fontWeight: 600, marginBottom: 12 }}>
      Selected Exercises
    </div>

    {selectedExercises.length === 0 && (
      <div style={{ fontSize: 13, opacity: 0.6 }}>
        No exercises selected
      </div>
    )}

    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {selectedExercises.map(name => (
        <div
          key={name}
          onClick={() => removeExercise(name)}
          style={{
            padding: '7px 14px',
            borderRadius: 20,
            background: '#111',
            color: '#fff',
            fontSize: 12,
            cursor: 'pointer'
          }}
        >
          {name} ✕
        </div>
      ))}
    </div>
  </div>


          {/* CARD 4 — AI MINI CHIPS */}
          <div className="card" style={{ padding: 18 }}>
            <div style={{ fontWeight: 600, marginBottom: 12 }}>
              AI Recommended
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {aiChips.map((ex: any, i: number) => {
                const name = typeof ex === 'string' ? ex : ex.name
                const active = selectedExercises.includes(name)

                return (
                  <div
                    key={name + i}
                    onClick={() => toggleExercise(name)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 20,
                      background: active ? '#111' : '#eee',
                      color: active ? '#fff' : '#333',
                      fontSize: 12,
                      cursor: 'pointer'
                    }}
                  >
                    {name}
                  </div>
                )
              })}
            </div>
          </div>

          {/* CARD 5 — SEARCH */}
          <div className="card" style={{ padding: 18 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>
              Coach Selection
            </div>

            <input
              placeholder="Search exercise..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: 10,
                borderRadius: 10,
                border: '1px solid var(--tt-border)'
              }}
            />

            {search && (
              <div style={{ marginTop: 12 }}>
                {searchResults.map((ex: any, i: number) => (
                  <button
                    key={ex.name + i}
                    className="btn btn-outline w-full mb-2"
                    onClick={() => addExercise(ex)}
                  >
                    Add {ex.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            className="btn btn-primary"
            style={{ padding: 18, fontSize: 18 }}
            onClick={startSession}
          >
            Start Session
          </button>
        </div>
      </div>
    )
  }
