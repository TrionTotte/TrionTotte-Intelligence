'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../lib/db/athleteStore'
import { generateAthleteRecovery } from '../../lib/ai/athleteRecoveryEngine'
import { predictInjuryRisk } from '../../lib/ai/injuryRiskEngine'
import { predictMatchReadiness } from '../../lib/ai/matchReadinessEngine'
import { predictReturnToPlay } from '../../lib/ai/rtpTimelineEngine'
import { injuryForecast } from '../../lib/ai/injuryForecastEngine'
import { RiskLevel } from '../../lib/types/risk'
import { sessionStore } from '../../lib/db/sessionStore'
import PerformanceTrendChart from '../../../app/components/athlete/PerformanceTrendChart'
import WellnessChart from '../../../app/components/athlete/WellnessChart'


import {
  fatigueIndex,
  acwr,
  rtpConfidence,
  recoveryVelocity,
  loadToleranceScore,
  stopRisk
} from '../../lib/ai/elitePerformanceEngine'

type Session = {
  pain?: number
  rpe?: number
  stopped?: boolean
  createdAt: number
}

type AdaptiveProfile = {
  learningConfidence?: number
  pressureTolerance?: number
  fatigueSensitivity?: number
  painSensitivity?: number
  recoverySpeed?: number
  stopRiskScore?: number
}

type PerformanceProfile = {
  rhr?: number | null
  hrv?: number | null
  vo2max?: number | null
  sprintSpeed?: number | null
  acceleration?: number | null
  totalDistanceWeekly?: number | null
}

type Athlete = {
  id: string
  fullName: string
  sport?: string | null
  position?: string | null
  seasonPhase?: string | null
  notes?: string | null
  nextMatchInDays?: number | null
  sessions?: Session[]
  adaptiveProfile?: AdaptiveProfile | null
  performanceProfile?: PerformanceProfile | null
  performanceHistory?: (PerformanceProfile & { date: number })[]  
  photoBase64?: string | null
}

export default function AthleteDetailsPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [athlete, setAthlete] = useState<Athlete | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      const data = await athleteStore.get(id)
      if (active) {
        setAthlete(data ?? null)
        setLoading(false)
      }
    }

    if (id) load()

    return () => {
      active = false
    }
  }, [id])

  if (loading)
    return <div className="text-slate-500">Loading athlete…</div>
  if (!athlete)
    return <div className="text-red-600">Athlete not found</div>

  const sessions = athlete.sessions || []

  const recovery = generateAthleteRecovery({
  sessions,
  performanceProfile: athlete.performanceProfile
})


  const risk = predictInjuryRisk({
    sessions,
    recoveryScore: recovery.score,
    performanceProfile: athlete.performanceProfile
  })

  const match = predictMatchReadiness({
    sessions,
    recoveryScore: recovery.score,
    riskLevel: (risk?.level ?? 'low') as RiskLevel,
    nextMatchInDays: athlete.nextMatchInDays,
    performanceProfile: athlete.performanceProfile

  })

  const rtp = predictReturnToPlay({
    sessions,
    recoveryScore: recovery.score,
    riskLevel: (risk?.level ?? 'low') as RiskLevel
  })

  const forecast = injuryForecast(sessions)

  const fatigue = fatigueIndex(
  sessions,
  athlete.performanceProfile ?? undefined,
  { position: athlete.position ?? null },
  athlete.adaptiveProfile ?? undefined
)

const workloadRatio = acwr(sessions)

const rtpScore = rtpConfidence(
  sessions,
  athlete.performanceProfile ?? undefined,
  { position: athlete.position ?? null }
)

const recoverySpeed = recoveryVelocity(
  sessions,
  athlete.performanceProfile ?? undefined
)

const tolerance = loadToleranceScore(
  sessions,
  athlete.performanceProfile ?? undefined,
  { position: athlete.position ?? null }
)

const stops = stopRisk(sessions)
const trainingStatus =
  risk.level === 'high' || fatigue > 70
    ? '🔴 HOLD'
    : risk.level === 'moderate' || fatigue > 45
    ? '🟡 MODIFIED'
    : '🟢 FULL'
  

  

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
        {/* TITLE */}
        <h1 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700 }}>
          {athlete.fullName}
        </h1>
        
{/* PROFILE */}
<div className="card" style={{ padding: 20 }}>
  <div style={{ display: 'flex', alignItems: 'flex-start' }}>
    {/* COMMAND CENTER SUMMARY */}
<div className="card" style={{ padding: 20 }}>
  <div className="text-sm font-semibold text-slate-600 mb-3">
    Command Center Status
  </div>

  <div className="grid grid-cols-2 gap-4">
    <Metric
      label="Recovery Score"
      value={`${recovery.score}%`}
    />

    <Metric
      label="Fatigue"
      value={`${fatigue}%`}
    />

    <Metric
      label="Injury Risk"
      value={
        risk.level === 'low'
          ? '🟢 Low'
          : risk.level === 'moderate'
          ? '🟡 Moderate'
          : '🔴 High'
      }
    />

    <Metric
      label="Match Readiness"
      value={`${match.score}%`}
    />
  </div>
</div>


    {/* LEFT — TEXT AREA */}
    <div style={{ flex: 1 }}>
      <div className="space-y-3">
        {athlete.sport && <Metric label="Sport" value={athlete.sport} />}
        {athlete.position && <Metric label="Position" value={athlete.position} />}
        {athlete.seasonPhase && <Metric label="Season Phase" value={athlete.seasonPhase} />}
        {athlete.notes && <Metric label="Notes" value={athlete.notes} />}
      </div>
    </div>

    {/* RIGHT — IMAGE COLUMN (fixed width so it NEVER drops) */}
    {/* RIGHT — IMAGE COLUMN */}
<div style={{ width: 100, marginLeft: 16 }}>
  <div
    style={{
      width: 110,
      height: 130,
      borderRadius: 12,
      overflow: 'hidden',
      background: '#f1f5f9',
      border: '1px solid #e5e7eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}
  >
    {athlete.photoBase64 ? (
  <img
    src={athlete.photoBase64}
    style={{
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    }}
  />
) : (
  typeof window !== 'undefined' &&
  localStorage.getItem(`athlete_photo_${id}`) ? (
    <img
      src={localStorage.getItem(`athlete_photo_${id}`) as string}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover'
      }}
    />
  ) : (
    <span>👤</span>
  )
)}

  </div>
</div>


  </div>
</div>
{/* COMMAND CENTER SUMMARY */}
<div className="card" style={{ padding: 20 }}>
  <div style={{ fontSize: 18, fontWeight: 600, marginBottom: 10 }}>
    Training Status: {trainingStatus}
  </div>

  <div className="grid grid-cols-2 gap-4">
    <Metric label="Recovery Score" value={`${recovery.score}%`} />
    <Metric label="Fatigue" value={`${fatigue}%`} />

    <Metric
      label="Injury Risk"
      value={
        risk.level === 'low'
          ? '🟢 Low'
          : risk.level === 'moderate'
          ? '🟡 Moderate'
          : '🔴 High'
      }
    />

    <Metric label="Match Readiness" value={`${match.score}%`} />
  </div>
</div>

<WellnessChart sessions={athlete.sessions || []} />

{/* PERFORMANCE TRENDS */}
<div className="card" style={{ padding: 20 }}>
  <PerformanceTrendChart history={athlete.performanceHistory} />
</div>


        {/* ADAPTIVE AI PROFILE */}
        {athlete.adaptiveProfile && (
          <div className="card" style={{ padding: 20 }}>
            <div className="text-sm font-semibold text-slate-600 mb-3">
              Adaptive AI Learning Profile
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Metric label="Learning Confidence" value={`${athlete.adaptiveProfile.learningConfidence ?? 0}%`} />
              <Metric label="Pressure Tolerance" value={`${athlete.adaptiveProfile.pressureTolerance ?? 0}%`} />
              <Metric label="Fatigue Sensitivity" value={`${athlete.adaptiveProfile.fatigueSensitivity ?? 0}%`} />
              <Metric label="Pain Sensitivity" value={`${athlete.adaptiveProfile.painSensitivity ?? 0}%`} />
              <Metric label="Recovery Speed" value={`${athlete.adaptiveProfile.recoverySpeed ?? 0}%`} />
              <Metric label="Stop Risk Score" value={`${athlete.adaptiveProfile.stopRiskScore ?? 0}%`} />
            </div>
          </div>
        )}

        {/* INJURY FORECAST */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm font-semibold text-slate-600 mb-2">
            Injury Forecast AI
          </div>

          <RiskRow label="7 Day Window" level={forecast.risk7} />
          <RiskRow label="14 Day Window" level={forecast.risk14} />
          <RiskRow label="21 Day Window" level={forecast.risk21} />

          {forecast.reasons.length > 0 && (
            <div className="text-sm text-muted mt-2">
              {forecast.reasons.join(' • ')}
            </div>
          )}
        </div>

        {/* ELITE PERFORMANCE */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm font-semibold text-slate-600 mb-3">
            Elite Performance Metrics
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Metric label="ACWR" value={workloadRatio} />
            <Metric label="RTP Readiness" value={`${rtpScore}%`} />
            <Metric label="Recovery Velocity" value={`${recoverySpeed}%`} />
            <Metric label="Load Tolerance" value={`${tolerance}%`} />
            <Metric label="Stop Events (7d)" value={stops} />
          </div>
        </div>

        {/* INJURY RISK */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-xs text-muted mb-1">Injury Risk AI</div>
          <div className="text-2xl font-semibold">
            {risk.level === 'low' && '🟢 Low Risk'}
            {risk.level === 'moderate' && '🟡 Moderate Risk'}
            {risk.level === 'high' && '🔴 High Risk'}
          </div>
          <div className="text-sm text-muted mt-2">
            {risk.reasons.join(' • ')}
          </div>
        </div>

        {/* MATCH READINESS */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-xs text-muted mb-1">Match Readiness</div>
          <div className="text-2xl font-semibold">{match.score}%</div>
          <div className="text-sm mt-1">
            {match.state === 'ready' && '🟢 Likely match ready'}
            {match.state === 'caution' && '🟡 Monitor before selection'}
            {match.state === 'not_ready' && '🔴 NOT ready for match'}
          </div>
          <div className="text-sm text-muted mt-2">{match.message}</div>
        </div>

        {/* RTP */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-xs text-muted mb-1">Return-to-Play Projection</div>
          <div className="text-lg font-semibold">
            Ready in {rtp.daysToReady} days
          </div>
          <div className="text-sm text-muted">
            Full clearance in {rtp.daysToFull} days
          </div>
        </div>

        

        

        {/* ACTIONS */}
        <div className="card" style={{ padding: 16 }}>
          <div className="space-y-3">
            <button onClick={() => router.push(`/athletes/${id}/edit`)} className="btn btn-primary w-full h-12">
              Edit Athlete
            </button>

            <button onClick={() => router.push(`/athletes/${id}/sessions/new`)} className="btn btn-secondary w-full h-12">
              Start Session
            </button>

            <button onClick={() => router.push(`/athletes/${id}/sessions`)} className="btn btn-outline w-full h-12">
              Session History
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Metric({ label, value }: any) {
  return (
    <div>
      <div className="text-xs text-muted">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  )
}

function RiskRow({ label, level }: any) {
  return (
    <div className="flex justify-between">
      <div>{label}</div>
      <div>
        {level === 'low' && '🟢 Low'}
        {level === 'moderate' && '🟡 Moderate'}
        {level === 'high' && '🔴 High'}
      </div>
    </div>
  )
}
