'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'
import { elitePressureEngine } from '../../../lib/ai/elitePressureEngine'
import { generateAthleteBFRSession } from '../../../lib/ai/athleteBfrEngine'
import { EXERCISE_SEED } from '../../../lib/exercises/exerciseSeed'
import { getPositionProfile } from '../../../lib/ai/positionIntelligence'
import { TrainingType,StrengthLoad } from '@/app/lib/session/trainingContext'



export default function GroupSessionPage() {
const params = useParams()
const search = useSearchParams()
const router = useRouter()

const teamId = params.id as string
const position = search.get('position') || ''



const [athletes, setAthletes] = useState<any[]>([])
const [metrics, setMetrics] = useState<Record<string, any>>({})
const [selectedExercises, setSelectedExercises] = useState<string[]>([])
const [searchTerm, setSearchTerm] = useState('')
// ================= SESSION CALIBRATION =================
const [showCalibration, setShowCalibration] = useState(false)

const [trainingType, setTrainingType] =
  useState<TrainingType>('strength')

const [strengthLoad, setStrengthLoad] =
  useState<StrengthLoad>('moderate')


/* ================= LOAD ATHLETES ================= */
useEffect(() => {
async function load() {
const all = await athleteStore.listByTeam(teamId)

  const filtered = all.filter(
    (a: any) =>
      (a.position || '').toLowerCase().trim() ===
      position.toLowerCase().trim()
  )

  const finalAthletes = filtered.length ? filtered : all
  setAthletes(finalAthletes)

  const initial: Record<string, any> = {}

  finalAthletes.forEach(a => {
    const ai = elitePressureEngine({
      lop: a.lopLower || a.lopUpper || null,
      sessions: a.sessions || [],
      nextMatchInDays: a.nextMatchInDays,
      seasonPhase: a.seasonPhase
    })

    initial[a.id] = {
      pressure: ai.pressurePercent,
      pressureMmhg: ai.pressureMmhg,
      bfrEnabled: true,   // 🆕 DEFAULT ON
      excluded:
  a.seasonPhase === 'rehab' ||
  a.injuryStatus === 'injured' ||
  a.medicalHold === true,
      reason: '',
      stopped: false,
      stopReason: ''
    }
  })

  setMetrics(initial)
}

load()


}, [teamId, position])

/* ================= TOGGLE BFR ================= */
function toggleBfr(id: string) {
setMetrics(prev => ({
...prev,
[id]: {
...prev[id],
bfrEnabled: !prev[id]?.bfrEnabled
}
}))
}

/* ================= ELITE AI EXERCISE ENGINE ================= */
const aiRecommended = useMemo(() => {
if (!athletes.length) return []


const allExercises: string[] = []

athletes.forEach(a => {

  const bfrEnabled = metrics[a.id]?.bfrEnabled ?? true

  // ✅ HARD ELITE FILTER
  if (!bfrEnabled) return

  const ai = generateAthleteBFRSession({
    sport: a.sport,
    position: a.position,
    seasonPhase: a.seasonPhase,
    readiness: 70,
    riskLevel: 'low',
    fatigueScore: 30,
    nextMatchInDays: a.nextMatchInDays,
    stopEvents: 0,
    sessions: a.sessions || [],
    bfrEnabled: true
  })

  if (!ai) return

  ;(ai.exercises || []).forEach((ex: any) => {
    const name = typeof ex === 'string' ? ex : ex.name
    allExercises.push(name)
  })

})


const counts: Record<string, number> = {}
allExercises.forEach(name => {
  counts[name] = (counts[name] || 0) + 1
})

return Object.entries(counts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 10)
  .map(([name]) => name)


}, [athletes])

/* ================= AUTO PRELOAD AI EXERCISES ================= */
useEffect(() => {
if (aiRecommended.length && selectedExercises.length === 0) {
setSelectedExercises(aiRecommended)
}
}, [aiRecommended])

function toggleExercise(name: string) {
setSelectedExercises(prev =>
prev.includes(name)
? prev.filter(e => e !== name)
: [...prev, name]
)
}

function updateMetric(id: string, field: string, value: any) {
setMetrics(prev => {
const athlete = athletes.find(a => a.id === id)
if (!athlete) return prev


  const updated = {
    ...prev,
    [id]: {
      ...prev[id],
      [field]: value
    }
  }

  if (field === 'pressure') {
    const ai = elitePressureEngine({
      lop: athlete.lopLower || athlete.lopUpper || null,
      sessions: athlete.sessions || [],
      nextMatchInDays: athlete.nextMatchInDays,
      seasonPhase: athlete.seasonPhase
    })

    updated[id].pressure = ai.pressurePercent
    updated[id].pressureMmhg = ai.pressureMmhg
  }

  return updated
})


}

/* ================= SEARCH ================= */
const searchResults = useMemo(() => {
if (!searchTerm) return []
return EXERCISE_SEED
.filter((ex: any) =>
ex.name.toLowerCase().includes(searchTerm.toLowerCase())
)
.slice(0, 10)
}, [searchTerm])

function startLiveSession() {
const bfrAthletes = athletes.filter(
  a => metrics[a.id]?.bfrEnabled
)

const normalAthletes = athletes.filter(
  a => !metrics[a.id]?.bfrEnabled
)
if (bfrAthletes.length === 0 && normalAthletes.length === 0) {
  alert('No athletes available for session')
  return
}


sessionStorage.setItem(
  'groupSessionSetup',
  JSON.stringify({
    teamId,
    position,
    bfrAthletes,
    normalAthletes,
    metrics,
    exercisesOverride: selectedExercises,
    trainingContext: JSON.parse(
      sessionStorage.getItem('tt_training_context') || '{}'
    )
  })
)



router.push(`/teams/${teamId}/group-session/live`)


}

const sportSet = new Set(
  athletes
    .map(a => a.sport)
    .filter((s): s is string => typeof s === 'string')
)

const sport =
  sportSet.size === 1
    ? Array.from(sportSet)[0]
    : null

  

    const profile = getPositionProfile(sport, position)



return (
<div style={{ padding: '36px 20px' }}>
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
  <div style={{ fontSize: 26, fontWeight: 700 }}>
    {position} Group Session
  </div>

  <div style={{ fontSize: 13, marginTop: 6 }}>
    {profile ? (
      <>
        {profile.loadType.toUpperCase()} load · Primary:{' '}
        {profile.primaryMuscles.join(', ')} · Risk:{' '}
        {profile.riskZones.join(', ')}
      </>
    ) : (
      'AI-driven exercises based on team physiology + match demands'
    )}
  </div>
</div>



    {/* SELECTED */}
    <div className="card" style={{ padding: 18 }}>
      <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
        Selected Exercises
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {selectedExercises.map(ex => (
          <div
            key={ex}
            onClick={() => toggleExercise(ex)}
            style={{
              padding: '6px 10px',
              borderRadius: 20,
              background: '#111',
              color: '#fff',
              fontSize: 12,
              cursor: 'pointer'
            }}
          >
            {ex} ✕
          </div>
        ))}
      </div>
    </div>

    {/* AI RECOMMENDED */}
    <div className="card" style={{ padding: 16 }}>
      <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
        AI Recommended (Team Intelligence)
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {aiRecommended.map(name => (
          <div
            key={name}
            onClick={() => toggleExercise(name)}
            style={{
              padding: '6px 10px',
              borderRadius: 16,
              background: '#eef2ff',
              fontSize: 12,
              cursor: 'pointer'
            }}
          >
            {name}
          </div>
        ))}
      </div>
    </div>

    {/* SEARCH */}
    <div className="card" style={{ padding: 16 }}>
      <input
        placeholder="Search exercise..."
        value={searchTerm}
        onChange={e => setSearchTerm(e.target.value)}
        style={{
          width: '100%',
          padding: 10,
          borderRadius: 10,
          border: '1px solid var(--tt-border)'
        }}
      />

      {searchResults.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {searchResults.map((ex: any) => (
            <div
              key={ex.name}
              onClick={() => toggleExercise(ex.name)}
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
      )}
    </div>

    {/* ATHLETES */}
    {athletes.map(a => {
      const m = metrics[a.id] || {}

      return (
        <div key={a.id} className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 600 }}>{a.fullName}</div>
<div style={{ marginTop: 8 }}>
  <label style={{ fontSize: 12, opacity: 0.7 }}>
    Include In Session
  </label>

  <input
    type="checkbox"
    checked={!m.excluded}
    onChange={() =>
      updateMetric(
        a.id,
        'excluded',
        !m.excluded
      )
    }
    style={{ marginLeft: 10 }}
  />
</div>

          {/* 🆕 TRAINING MODE TOGGLE */}
          <div style={{ marginTop: 10 }}>
            <div style={{ fontSize: 12, opacity: 0.6 }}>
              Training Mode
            </div>

            <div
              onClick={() => toggleBfr(a.id)}
              style={{
                marginTop: 6,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer'
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 24,
                  borderRadius: 20,
                  background: m.bfrEnabled ? '#22c55e' : '#e5e7eb',
                  position: 'relative'
                }}
              >
                <div
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    background: '#fff',
                    position: 'absolute',
                    top: 3,
                    left: m.bfrEnabled ? 22 : 4,
                    transition: '0.2s'
                  }}
                />
              </div>

              <div style={{ fontSize: 12, fontWeight: 600 }}>
                {m.bfrEnabled ? 'BFR ON' : 'Normal Training'}
              </div>
            </div>
          </div>

          {/* PRESSURE */}
        {m.bfrEnabled && (
  <div style={{ marginTop: 12 }}>
    <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
      AI Pressure
    </div>

    <div style={{ fontSize: 18, fontWeight: 700 }}>
      {m.pressure}% LOP
    </div>

    {m.pressureMmhg && (
      <div style={{ color: '#2563eb', fontWeight: 600 }}>
        {m.pressureMmhg} mmHg
      </div>
    )}

    <input
      type="range"
      min={40}
      max={80}
      value={m.pressure ?? 60}
      onChange={e =>
        updateMetric(a.id, 'pressure', parseInt(e.target.value))
      }
      style={{ width: '100%', marginTop: 6 }}
    />
  </div>
)}

        </div>
      )
    })}

    <button
      onClick={() => setShowCalibration(true)}

      className="btn btn-primary"
      style={{ padding: 18, fontSize: 17, fontWeight: 700 }}
    >
      Start Group Session
    </button>
  </div>
{/* ================= SESSION CALIBRATION POPUP ================= */}
{showCalibration && (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.45)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 9999
    }}
  >
    <div
      className="card"
      style={{
        padding: 26,
        width: 420,
        display: 'flex',
        flexDirection: 'column',
        gap: 14
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 700 }}>
        Where are you training today?
      </div>

      {/* TRAINING TYPE */}
      <select
        value={trainingType}
        onChange={e =>
          setTrainingType(e.target.value as TrainingType)
        }
      >
        <option value="rehab">Rehab</option>
        <option value="strength">Strength Training</option>
        <option value="field">Field / S&C</option>
        <option value="conditioning">Conditioning</option>
        <option value="recovery">Recovery</option>
      </select>

      {/* STRENGTH LOAD */}
      {trainingType === 'strength' && (
        <>
          <div style={{ fontSize: 13 }}>
            Load Used Today
          </div>

          <select
            value={strengthLoad}
            onChange={e =>
              setStrengthLoad(
                e.target.value as StrengthLoad
              )
            }
          >
            <option value="bodyweight">Bodyweight</option>
            <option value="light">Light (&lt;50%)</option>
            <option value="moderate">Moderate (50–70%)</option>
            <option value="heavy">Heavy (70–85%)</option>
            <option value="max">Max Effort</option>
          </select>
        </>
      )}

      {/* START */}
      <button
        className="btn btn-primary"
       onClick={() => {

  const context =
    trainingType === 'strength'
      ? {
          type: 'strength',
          load: strengthLoad
        }
      : {
          type: trainingType
        }

  sessionStorage.setItem(
    'tt_training_context',
    JSON.stringify(context)
  )

  setShowCalibration(false)
  startLiveSession()
}}

      >
        Start Calibrated Session
      </button>
    </div>
  </div>
)}

</div>


)
}
