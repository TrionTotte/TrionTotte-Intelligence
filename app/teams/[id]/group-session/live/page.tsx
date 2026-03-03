'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../../lib/db/athleteStore'
import { generateAthleteBFRSession } from '../../../../lib/ai/athleteBfrEngine'
import { calculateActualPressure } from '../../../../lib/ai/pressureEngine'
import { supabase } from '../../../../lib/cloud/supabaseClient'
import { getOrgId } from '../../../../lib/cloud/getOrgId'
import { evaluateLiveDecision,type LiveDecisionInput} from '../../../../lib/ai/liveDecisionEngine'



function getZoneColor(field: string, value: number) {
  if (field === 'pressure') return '#2563eb' // blue for pressure

  if (value <= 3) return '#16a34a' // green
  if (value <= 6) return '#f59e0b' // yellow
  return '#dc2626' // red
}
function buildAthleteDecisionProfile(
  a: any
): LiveDecisionInput['athlete'] {

  return {
    phase: a.phase || 'performance',

    injuryRisk:
      a.injury_status === 'injured'
        ? 'high'
        : a.injury_status === 'return'
        ? 'medium'
        : 'low',

    positionRisk: a.positionRisk ?? 0,

    baselineDeviation:
      a.baselineDeviation ?? 0
  }
}

function getMomentum(history: number[] = []) {
  if (history.length < 3) return 0

  return history[history.length - 1] - history[0]
}

function getPressureRecommendation(
  decision: { state: string },
  momentum: number,
  isBfr: boolean,
  currentPressure?: number
) {
  // Non-BFR athletes
  if (!isBfr) {
    return { action: 'none' }
  }

  const pressure = currentPressure ?? 0

  // 🔴 STOP
  if (decision.state === 'stop') {
    return {
      action: 'reduce',
      target: Math.max(pressure - 20, 30)
    }
  }

  // 🟡 ADJUST or worsening trend
  if (
    decision.state === 'adjust' ||
    momentum > 25
  ) {
    return {
      action: 'reduce',
      target: Math.max(pressure - 10, 30)
    }
  }

  // ✅ SAFE → ALWAYS SHOW
  return {
    action: 'maintain',
    target: pressure
  }
}


export default function LiveGroupSessionPage() {
  const params = useParams()
  const router = useRouter()
  const teamId = params.id as string

  const [setup, setSetup] = useState<any>(null)
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [metrics, setMetrics] = useState<Record<string, any>>({})
  const [riskHistory, setRiskHistory] =
  useState<Record<string, number[]>>({})


  useEffect(() => {
    const raw = sessionStorage.getItem('groupSessionSetup')
if (!raw) return

const data = JSON.parse(raw)
const trainingContext = data.trainingContext || {
  type: 'strength',
  load: 'moderate'
}


const bfrAthletes = data.bfrAthletes || []
const normalAthletes = data.normalAthletes || []
const activeAthletes = [
  ...bfrAthletes,
  ...normalAthletes
].filter((a: any) => {
  const m = data.metrics?.[a.id]
  return !m?.excluded && !m?.stopped
})

if (activeAthletes.length === 0) {
  alert('No active athletes available for session')
  router.back()
  return
}
  
setSetup({
  ...data,
  trainingContext,
  bfrAthletes,
  normalAthletes,
  athletes: [...bfrAthletes, ...normalAthletes]
})



    const initial: Record<string, any> = {}

   ;[...bfrAthletes, ...normalAthletes].forEach((a: any) => {

      const pre = data?.metrics?.[a.id]
      if (pre?.excluded || pre?.stopped) return

      initial[a.id] = {
        pressure: pre.pressure,
        pain: 0,
        rpe: 5,
        fatigue: 3,
        tightness: 2,
        pump: 3,
        soreness: 2,
        stoppedMid: false,
        excludedMid: false,
        note: ''
      }
    })

    setMetrics(initial)
  }, [])

  const representative = useMemo(() => {
    if (!setup) return null
    return setup.athletes.find(
      (a: any) =>
        !setup.metrics[a.id]?.excluded &&
        !setup.metrics[a.id]?.stopped
    )
  }, [setup])

  const plan = useMemo(() => {
    if (!representative) return null

    return generateAthleteBFRSession({
      sport: representative.sport,
      position: representative.position,
      seasonPhase: representative.seasonPhase,
      readiness: 70,
      riskLevel: 'low',
      fatigueScore: 30,
      nextMatchInDays: representative.nextMatchInDays,
      stopEvents: 0,
      sessions: representative.sessions || []
    })
  }, [representative])

 /* ================= LIVE METRIC UPDATE ================= */

function updateMetric(id: string, field: string, value: any) {
 setMetrics(prev => {

  const updated = {
    ...prev,
    [id]: {
      ...prev[id],
      [field]: value
    }
  }

  // ✅ ADD THIS BLOCK HERE
  const m = updated[id]

  const riskScore =
    (m?.fatigue ?? 0) * 10 +
    (m?.tightness ?? 0) * 5

  setRiskHistory(prevHistory => {
    const history = prevHistory[id] || []

    return {
      ...prevHistory,
      [id]: [...history.slice(-4), riskScore]
    }
  })


    const activeAthletes = Object.values(updated).filter(
      (m: any) => !m?.excludedMid && !m?.stoppedMid
    )

    if (activeAthletes.length === 0) {
      alert('All athletes excluded — session ending')
      router.back()
      return prev
    }

    return updated
  })
}


/* ================= EXCLUDE / INCLUDE ================= */

function toggleExclude(id: string) {
  setMetrics(prev => ({
    ...prev,
    [id]: {
      ...prev[id],
      excludedMid: !prev[id]?.excludedMid
    }
  }))
}



  // Prioritize coach-selected exercises but keep full AI plan
  const exercises = useMemo(() => {
  if (!setup) return []

  // If coach finalized exercises → use them EXACTLY
  if (setup.exercisesOverride?.length) {
    return setup.exercisesOverride.map((name: string) => {
      // Try to pull AI sets/reps if available
      const aiMatch = plan?.exercises?.find((ex: any) =>
        ex.name.toLowerCase().includes(name.toLowerCase().split(' ')[0])
      )

      return {
        name,
        sets: aiMatch?.sets || 4,
        reps: aiMatch?.reps || 15
      }
    })
  }

  // If coach didn't modify anything → use AI plan
  return plan?.exercises || []
}, [setup, plan])


  const current = exercises[exerciseIndex] || {}

async function finishSession() {
  if (!setup || !plan) return
  setSaving(true)

  // ✅ 1. Get authenticated user FIRST
  const { data: authData, error: authError } =
    await supabase.auth.getUser()

 

  const userId = authData.user.id

  // ✅ 2. Get orgId (async!)
  const orgId = await getOrgId()

  

  const { athletes, metrics: preMetrics } = setup
  const finalExercises = exercises

  for (const athlete of athletes) {
    const pre = preMetrics[athlete.id]

    if (pre.excluded) continue
    if (pre.stopped) continue

    const m = metrics[athlete.id]

    const pressureInfo = calculateActualPressure({
      pressurePercent: m.pressure,
      lopLower: athlete.lopLower,
      lopUpper: athlete.lopUpper,
      targetMuscles: plan?.targetMuscles || []
    })

    const sessionData = {
      pressure: m.pressure,
      pressureActual: pressureInfo.mmhg,
      limb: pressureInfo.limb,
      pain: m.pain,
      rpe: m.rpe,
      fatigue: m.fatigue,
      tightness: m.tightness,
      pump: pre?.bfrEnabled === false ? null : m.pump,
      soreness: m.soreness,
      exercises: finalExercises,
      stopped: m.stoppedMid,
      excludedMid: m.excludedMid,
      stopReason: m.stoppedMid ? m.note : null,
      notes: m.note,
      sessionType: 'group',
      mode: pre?.bfrEnabled === false ? 'normal' : 'bfr',
      date: Date.now()
    }

    // ✅ Local save
    await athleteStore.addSession(athlete.id, sessionData)

    // ✅ Cloud insert (NOW matches RLS)
    const { error } = await supabase
      .from('sessions')
      .insert({
        id: crypto.randomUUID(),
        org_id: orgId,
        athlete_id: athlete.id,
        created_by: userId, // 🔥 REQUIRED for RLS
        data: {
          ...sessionData,
          createdAt: Date.now()
        }
      })

   
  }

  sessionStorage.removeItem('groupSessionSetup')
  router.push(`/teams/${teamId}`)
}


  if (!setup || !plan) {
    return <div className="p-6 text-center">Preparing session…</div>
  }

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
          Live Group BFR Session
        </h1>

        {/* EXERCISE CARD */}
        <div className="card" style={{ padding: 22, textAlign: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>Exercise</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>
            {current?.name}
          </div>
          <div style={{ fontSize: 14 }}>
            {current?.sets} sets • {current?.reps} reps
          </div>
        </div>

        {/* NAV */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <button
            disabled={exerciseIndex === 0}
            onClick={() => setExerciseIndex(exerciseIndex - 1)}
            className="btn btn-secondary"
          >
            Previous
          </button>

          {exerciseIndex < exercises.length - 1 ? (
            <button
              onClick={() => setExerciseIndex(exerciseIndex + 1)}
              className="btn btn-primary"
            >
              Next Exercise
            </button>
          ) : (
            <button
              onClick={finishSession}
              disabled={saving}
              className="btn btn-primary"
            >
              Finish Session
            </button>
          )}
        </div>

        {/* ATHLETE CARDS */}
        {setup.athletes.map((a: any) => {
          const pre = setup?.metrics?.[a.id] || {}
          const m = metrics[a.id]
          if (!m) return null


          if (pre.excluded || pre.stopped) return null
            const bfrEnabled = pre?.bfrEnabled !== false
           const decision = evaluateLiveDecision({
  mode: bfrEnabled ? 'bfr' : 'normal',

  trainingContext: setup.trainingContext,

  athlete: buildAthleteDecisionProfile(a),

  live: {
    fatigueScore: (m?.fatigue ?? 0) * 10,
    pressureRisk: bfrEnabled ? (m?.pressure ?? 0) * 0.3 : 0,
    occlusionRisk: bfrEnabled ? (m?.tightness ?? 0) * 5 : 0,
    signalConfidence: 1
  }
})
const momentum =
  getMomentum(riskHistory[a.id])
let finalDecision = decision

if (finalDecision.state === 'safe' && momentum > 20) {
  finalDecision = { state: 'adjust' }
}

if (finalDecision.state === 'adjust' && momentum > 35) {
  finalDecision = { state: 'stop' }
}
const pressureAdvice =
  getPressureRecommendation(
    finalDecision,
    momentum,
    bfrEnabled,
    m.pressure
  )

const riskScore =
  (m?.fatigue ?? 0) * 10 +
  (bfrEnabled ? (m?.tightness ?? 0) * 5 : 0)

          const pressureInfo = bfrEnabled
  ? calculateActualPressure({
      pressurePercent: m.pressure,
      lopLower: a.lopLower,
      lopUpper: a.lopUpper,
      targetMuscles: plan?.targetMuscles || []
    })
  : null


return (
  <div
    key={a.id}
    className="card"
    style={{
      padding: 22,
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }}
  >
    <div style={{ fontSize: 18, fontWeight: 600 }}>
      {a.fullName}
    </div>

    {/* ✅ ELITE RISK INDICATOR */}
    <div
      style={{
        padding: '6px 10px',
        borderRadius: 8,
        fontSize: 12,
        fontWeight: 600,
        display: 'inline-block',
        background:
          finalDecision.state === 'safe'
            ? '#ecfdf5'
            : finalDecision.state === 'adjust'
            ? '#fffbeb'
            : '#fef2f2',
        color:
          finalDecision.state === 'safe'
            ? '#065f46'
            : finalDecision.state === 'adjust'
            ? '#92400e'
            : '#991b1b'
      }}
    >
      {finalDecision.state === 'safe' && 'SAFE'}
      {finalDecision.state === 'adjust' && 'ADJUST LOAD'}
      {finalDecision.state === 'stop' && 'STOP'}
    </div>

    {bfrEnabled && (
      <>
        <div style={{ fontSize: 13 }}>
          Pressure: {m.pressure}% LOP
        </div>
         {/* ✅ ADD THIS BLOCK RIGHT HERE */}
    {pressureAdvice.action !== 'none' && (
      <div
        style={{
          marginTop: 6,
          fontSize: 12,
          fontWeight: 600,
          color:
            pressureAdvice.action === 'reduce'
              ? '#dc2626'
              : '#065f46'
        }}
      >
        {pressureAdvice.action === 'reduce' &&
          `↓ Reduce to ${pressureAdvice.target}% LOP`}

        {pressureAdvice.action === 'maintain' &&
          '✓ Maintain pressure'}
      </div>
    )}

        {pressureInfo?.mmhg && (
          <div style={{ color: '#2563eb', fontWeight: 600 }}>
            {pressureInfo.mmhg} mmHg ({pressureInfo.limb})
          </div>
        )}
      </>
    )}



              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={() => updateMetric(a.id, 'stoppedMid', true)}
                  className="btn"
                  style={{ background: '#dc2626', color: '#fff' }}
                >
                  Stop
                </button>

               <button
  onClick={() =>
    updateMetric(
      a.id,
      'excludedMid',
      !metrics[a.id]?.excludedMid
    )
  }
  className="btn"
  style={{
    background: metrics[a.id]?.excludedMid
      ? '#16a34a'
      : '#f59e0b',
    color: '#fff'
  }}
>
  {metrics[a.id]?.excludedMid ? 'Include' : 'Exclude'}
</button>


              </div>

              {(m.stoppedMid || m.excludedMid) && (
                <input
                  placeholder="Notes / reason"
                  value={m.note}
                  onChange={e =>
                    updateMetric(a.id, 'note', e.target.value)
                  }
                  style={{
                    padding: 10,
                    borderRadius: 10,
                    border: '1px solid var(--tt-border)'
                  }}
                />
              )}

              {!m.stoppedMid && !m.excludedMid && (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
    {[
      
  ...(bfrEnabled ? [['pressure', 'Pressure %', 30, 100]] : []),
  ['pain', 'Pain', 0, 10],
  ['rpe', 'RPE', 0, 10],
  ['fatigue', 'Fatigue', 0, 10],
  ['tightness', 'Tightness', 0, 10],
  ...(bfrEnabled ? [['pump', 'Pump', 0, 10]] : []),
  ['soreness', 'Soreness', 0, 10],


    ].map(([field, label, min, max]) => (
      <div key={field}>
        <div style={{
  fontSize: 12,
  color: 'var(--tt-muted)',
  display: 'flex',
  justifyContent: 'space-between'
}}>
  <span>{label}</span>
  <span style={{ fontWeight: 600 }}>
    {m[field]}
  </span>
</div>

        <input
  type="range"
  min={min as number}
  max={max as number}
  value={m[field]}
  onChange={e =>
    updateMetric(a.id, field as string, Number(e.target.value))
  }
    style={{
    width: '100%',
    accentColor: '#2563eb'
  }}

/>

      </div>
    ))}
  </div>
)}

{/* ADD THIS BLOCK RIGHT HERE */}
<input
  placeholder="Coach/Physio notes (optional)"
  value={m.note}
  onChange={e => updateMetric(a.id, 'note', e.target.value)}
  style={{
    padding: 10,
    borderRadius: 10,
    border: '1px solid var(--tt-border)',
    marginTop: 10
  }}
/>

            </div>
          )
        })}
      </div>
    </div>
  )
}
