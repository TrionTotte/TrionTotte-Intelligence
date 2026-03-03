'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { athleteStore } from '../lib/db/athleteStore'
import { teamStore } from '../lib/db/teamStore'
import { phaseRequestStore } from '../lib/db/phaseRequestStore'
import { fatigueIndex, acwr } from '../lib/ai/elitePerformanceEngine'
import { generateAthleteRecovery } from '../lib/ai/athleteRecoveryEngine'
import { predictInjuryRisk } from '../lib/ai/injuryRiskEngine'


type Athlete = {
  id: string
  fullName: string
  sport?: string | null
  position?: string | null
  photoBase64?: string | null
  teamId?: string
  seasonPhase?: string | null
  sessions?: any[]
  performanceProfile?: {
    rhr?: number | null
    hrv?: number | null
    vo2max?: number | null
    sprintSpeed?: number | null
    acceleration?: number | null
    totalDistanceWeekly?: number | null
  } | null
}


type Team = {
  id: string
  name: string
}

function availabilityStatus(a: Athlete) {
  const sessions: any[] = a.sessions ?? []

  const fatigue = fatigueIndex(
    sessions,
    a.performanceProfile ?? undefined,
    { position: a.position ?? null }
  )

  const ratio = acwr(sessions)

  const recovery = generateAthleteRecovery(sessions)

  const risk = predictInjuryRisk({
    sessions,
    recoveryScore: recovery.score
  })

  const stopEvents = sessions.filter((s: any) => s.stopped).length

  if (
    risk.level === 'high' ||
    fatigue > 70 ||
    ratio > 1.6 ||
    stopEvents >= 2
  ) return 'hold'

  if (
    risk.level === 'moderate' ||
    fatigue > 45 ||
    ratio > 1.3
  ) return 'modified'

  return 'full'
}


export default function AthletesPage() {
  const router = useRouter()
  const [athletes, setAthletes] = useState<Athlete[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [pending, setPending] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [rehabFilter, setRehabFilter] = useState<'all' | 'waiting' | 'rehab' | 'rtp'>(() => {
  if (typeof window !== 'undefined') {
    return (localStorage.getItem('tt_rehab_filter') as any) || 'all'
  }
  return 'all'
})


  const role =
    typeof window !== 'undefined'
      ? localStorage.getItem('tt_role')
      : null

  const isAdmin = role === 'admin'

  useEffect(() => {
    async function load() {
      const list = await athleteStore.list()
      const t = (await teamStore.list?.()) || []
      const req = await phaseRequestStore.listPending()


      setAthletes(list || [])
      setTeams(t || [])
      setPending(req || [])
      setLoading(false)
    }
    load()
  }, [isAdmin])

  const sortedAthletes = useMemo(() => {
    return [...athletes].sort((a, b) => {
      const riskA = predictInjuryRisk({
        sessions: a.sessions || [],
        recoveryScore: generateAthleteRecovery(a.sessions || []).score
      }).level

      const riskB = predictInjuryRisk({
        sessions: b.sessions || [],
        recoveryScore: generateAthleteRecovery(b.sessions || []).score
      }).level

      const score: Record<string, number> = { high: 3, moderate: 2, low: 1 }
      return (score[riskB] || 0) - (score[riskA] || 0)
    })
  }, [athletes])

  async function reload() {
    const list = await athleteStore.list()
    setAthletes(list || [])
    if (isAdmin) {
      const req = await phaseRequestStore.listPending()
      setPending(req || [])
    }
  }

  async function moveTeam(athlete: Athlete, newTeamId: string) {
    await athleteStore.update(athlete.id, { teamId: newTeamId })
    await reload()
  }

  async function changePhase(athlete: Athlete, phase: string) {
    await athleteStore.update(athlete.id, { seasonPhase: phase })
    await reload()
  }

  async function approveRequest(req: any) {
    await phaseRequestStore.approve(req)
    await reload()
  }

  async function rejectRequest(reqId: string) {
    await phaseRequestStore.reject(reqId)
    await reload()
  }

  // 🔵 FIXED: Resolve real staff name using tt_current_user_id
  function getCurrentStaffName() {
    try {
      const userId = localStorage.getItem('tt_current_user_id')
      const users = JSON.parse(localStorage.getItem('tt_users') || '[]')
      const match = users.find((u: any) => u.id === userId)
      return match?.name || 'Staff'
    } catch {
      return 'Staff'
    }
  }

  // 🔵 Check if this athlete already has a pending request
function hasPendingForAthlete(athleteId: string) {
  return pending.some((r: any) =>
    r.athleteId === athleteId ||
    r.athlete_id === athleteId
  )
}




  async function requestPhaseChange(a: Athlete, toPhase: string) {
  const currentUser = getCurrentStaffName()

  await phaseRequestStore.createRequest({
    athleteId: a.id,
    athleteName: a.fullName,
    fromPhase: a.seasonPhase || 'in_season',
    toPhase,
    requestedBy: currentUser
  })

  // 🔵 IMMEDIATE UI UPDATE (no waiting for reload)
 
await reload()


  alert('Request sent to admin')
}


  if (loading) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        Loading command center…
      </div>
    )
  }

  return (
    <div style={{ padding: '28px 18px' }}>
      <div
        style={{
          maxWidth: 920,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 16
        }}
      >
        <h1 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700, }}>
          Performance Command Center
        </h1>
<div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
  <select
    value={rehabFilter}
    onChange={e => {
      const val = e.target.value as 'all' | 'waiting' | 'rehab' | 'rtp'
      setRehabFilter(val)
      localStorage.setItem('tt_rehab_filter', val)
    }}
    style={{ padding: 8, fontSize: 13 }}
  >
    <option value="all">All Athletes</option>
    <option value="waiting">Waiting Approval</option>
    <option value="rehab">In Rehab</option>
    <option value="rtp">Return To Play</option>
  </select>
</div>

        {isAdmin && pending.length > 0 && (
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 700, marginBottom: 10 }}>
              Pending Phase Requests
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {pending.map((r: any) => (
                <div
                  key={r.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: 10,
                    border: '1px solid #e5e7eb',
                    borderRadius: 10
                  }}
                >
                  <div style={{ fontSize: 13 }}>
                    <b>{r.athlete_name}</b>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      {r.from_phase} → {r.to_phase} • by {r.requested_by}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      onClick={() => approveRequest(r)}
                      className="btn btn-primary"
                      style={{ height: 30 }}
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => rejectRequest(r.id)}
                      className="btn btn-outline"
                      style={{ height: 30 }}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {isAdmin && (
          <div className="card" style={{ padding: 14 }}>
            <button
              onClick={() => router.push('/teams')}
              className="btn btn-primary w-full h-12"
            >
              Add Athlete → Select Team
            </button>
          </div>
        )}

        <div className="card" style={{ padding: 10 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {sortedAthletes
  .filter(a => {
    const waiting = hasPendingForAthlete(a.id)

    if (rehabFilter === 'waiting') return waiting
    if (rehabFilter === 'rehab') return !waiting && a.seasonPhase === 'rehab'
    if (rehabFilter === 'rtp') return a.seasonPhase === 'return_to_play'

    return true
  })
  .map(a => {

              const sessions = a.sessions || []
              const fatigue = Math.round(
  fatigueIndex(
    sessions,
    a.performanceProfile ?? undefined,
    { position: a.position ?? null }
  )
)


              const ratio = acwr(sessions)
              const status = availabilityStatus(a)

              const risk = predictInjuryRisk({
                sessions,
                recoveryScore: generateAthleteRecovery(sessions).score
              })

              const teamName =
                teams.find(t => t.id === a.teamId)?.name || 'Unknown'

              const waiting = hasPendingForAthlete(a.id)

              return (
                <div
                  key={a.id}
                  className="card"
                  style={{
                    padding: 12,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12
                  }}
                >
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      overflow: 'hidden',
                      background: '#f1f5f9',
                      border: '1px solid #e5e7eb',
                      flexShrink: 0
                    }}
                  >
                    {a.photoBase64 ? (
                      <img
                        src={a.photoBase64}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                      />
                    ) : (
                      <div style={{ textAlign: 'center', marginTop: 12 }}>👤</div>
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>
                      {a.fullName}
                    </div>

                    <div className="text-xs text-muted">
                      {teamName} • {a.position || 'No position'}
                    </div>

                    <div style={{ fontSize: 12, marginTop: 2 }}>
                      {status === 'full' && '🟢 Full'}
                      {status === 'modified' && '🟡 Modified'}
                      {status === 'hold' && '🔴 Hold'}
                      {' • '}
                      {risk.level === 'high' && '🔴 High Risk'}
                      {risk.level === 'moderate' && '🟡 Moderate'}
                      {risk.level === 'low' && '🟢 Low'}
                    </div>

                    <div style={{ fontSize: 11, marginTop: 4, color: '#64748b' }}>
                      Fatigue {fatigue}% • ACWR {ratio?.toFixed?.(2)} • Sessions {sessions.length}
                      {' • '}
                      Phase: {a.seasonPhase || 'in_season'}
                    </div>
<div style={{ marginTop: 4, fontSize: 11 }}>
  {waiting && (
    <span style={{
      background: '#fef3c7',
      color: '#92400e',
      padding: '2px 6px',
      borderRadius: 6,
      fontWeight: 600
    }}>
      ⏳ Waiting Approval
    </span>
  )}

  {!waiting && a.seasonPhase === 'rehab' && (
    <span style={{
      background: '#ede9fe',
      color: '#5b21b6',
      padding: '2px 6px',
      borderRadius: 6,
      fontWeight: 600
    }}>
      🟣 In Rehab
    </span>
  )}

  {!waiting && a.seasonPhase === 'return_to_play' && (
    <span style={{
      background: '#dcfce7',
      color: '#166534',
      padding: '2px 6px',
      borderRadius: 6,
      fontWeight: 600
    }}>
      🟢 RTP
    </span>
  )}
</div>

                    {!isAdmin && (
                      <div style={{ marginTop: 6, display: 'flex', gap: 6 }}>
                        {waiting ? (
                          <button
                            className="btn btn-outline"
                            style={{ fontSize: 11, padding: '4px 8px', opacity: 0.6 }}
                            disabled
                          >
                            Waiting for approval
                          </button>
                        ) : (
                          <>
                            {a.seasonPhase !== 'rehab' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  requestPhaseChange(a, 'rehab')
                                }}
                                className="btn btn-outline"
                                style={{ fontSize: 11, padding: '4px 8px' }}
                              >
                                Request Rehab
                              </button>
                            )}

                            {a.seasonPhase === 'rehab' && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  requestPhaseChange(a, 'return_to_play')
                                }}
                                className="btn btn-outline"
                                style={{ fontSize: 11, padding: '4px 8px' }}
                              >
                                Request RTP
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {isAdmin && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <select
                        value={a.teamId}
                        onChange={e => moveTeam(a, e.target.value)}
                        style={{ fontSize: 11 }}
                      >
                        {teams.map(t => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={a.seasonPhase || ''}
                        onChange={e => changePhase(a, e.target.value)}
                        style={{ fontSize: 11 }}
                      >
                        <option value="preseason">Preseason</option>
                        <option value="in_season">In Season</option>
                        <option value="rehab">Rehab</option>
                        <option value="return_to_play">RTP</option>
                        <option value="off_season">Off</option>
                      </select>
                    </div>
                  )}

                  <button
                    onClick={() => router.push(`/athletes/${a.id}`)}
                    className="btn btn-outline"
                    style={{ height: 32 }}
                  >
                    Open
                  </button>
                </div>
              )
            })}
          </div>

          {athletes.length === 0 && (
            <div style={{ textAlign: 'center', padding: 20, opacity: 0.6 }}>
              No athletes added yet.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
