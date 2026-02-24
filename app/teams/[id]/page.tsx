'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { teamStore } from '../../lib/db/teamStore'
import { athleteStore } from '../../lib/db/athleteStore'
import { calculateTeamRisk } from '../../lib/ai/teamRiskEngine'
import { fatigueIndex, acwr } from '../../lib/ai/elitePerformanceEngine'
import { generateAthleteRecovery } from '../../lib/ai/athleteRecoveryEngine'
import { predictInjuryRisk } from '../../lib/ai/injuryRiskEngine'

/* ================================
   AVAILABILITY ENGINE
================================ */
function availabilityStatus(a: any) {
  const sessions = a.sessions || []

  const fatigue = fatigueIndex(sessions)
  const loadRatio = acwr(sessions)
  const recovery = generateAthleteRecovery(sessions)
  const risk = predictInjuryRisk({
    sessions,
    recoveryScore: recovery.score
  })

  const stopEvents = sessions.filter((s: any) => s.stopped).length

  if (
    risk.level === 'high' ||
    fatigue > 70 ||
    loadRatio > 1.6 ||
    stopEvents >= 2
  ) {
    return 'hold'
  }

  if (
    risk.level === 'moderate' ||
    fatigue > 45 ||
    loadRatio > 1.3
  ) {
    return 'modified'
  }

  return 'full'
}

export default function TeamDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const teamId = id as string

  const [team, setTeam] = useState<any>(null)
  const [athletes, setAthletes] = useState<any[]>([])
  const [grouped, setGrouped] = useState<Record<string, any[]>>({})
  const [heatmap, setHeatmap] = useState<Record<string, any>>({})

  const [availability, setAvailability] = useState({
    full: 0,
    modified: 0,
    hold: 0
  })

  const [alerts, setAlerts] = useState({
    highRisk: 0,
    highFatigue: 0,
    highACWR: 0,
    stopFlags: 0
  })

  const [readinessPercent, setReadinessPercent] = useState(0)

  useEffect(() => {
    async function load() {
      const t = await teamStore.get(teamId)
      setTeam(t)

      const list = await athleteStore.listByTeam(teamId)
      setAthletes(list)

      const groups: Record<string, any[]> = {}
      list.forEach(a => {
        const key = a.position || 'Unassigned'
        if (!groups[key]) groups[key] = []
        groups[key].push(a)
      })
      setGrouped(groups)

      setHeatmap(calculateTeamRisk(list))

      let full = 0
      let modified = 0
      let hold = 0

      let highRisk = 0
      let highFatigue = 0
      let highACWR = 0
      let stopFlags = 0

      list.forEach(a => {
        const status = availabilityStatus(a)
        if (status === 'full') full++
        if (status === 'modified') modified++
        if (status === 'hold') hold++

        const sessions = a.sessions || []
        const fatigue = fatigueIndex(sessions)
        const ratio = acwr(sessions)
        const risk = predictInjuryRisk({
          sessions,
          recoveryScore: generateAthleteRecovery(sessions).score
        })

        if (risk.level === 'high') highRisk++
        if (fatigue > 70) highFatigue++
        if (ratio > 1.6) highACWR++
        if (sessions.filter((s: any) => s.stopped).length >= 2) stopFlags++
      })

      const total = list.length || 1
      const readiness = Math.round((full / total) * 100)

      setAvailability({ full, modified, hold })
      setAlerts({ highRisk, highFatigue, highACWR, stopFlags })
      setReadinessPercent(readiness)
    }

    if (teamId) load()
  }, [teamId])

  return (
    <div style={{ padding: '32px 20px' }}>
      {/* TRUE CENTERED COLUMN */}
      <div
        style={{
          maxWidth: 900,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 22
        }}
      >
        {/* BACK */}
        

        {/* TEAM HEADER */}
        <div className="card" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
          {team?.logo ? (
            <img
              src={team.logo}
              alt="Team Logo"
              style={{
                width: 70,
                height: 70,
                borderRadius: 14,
                objectFit: 'cover',
                border: '1px solid var(--tt-border)'
              }}
            />
          ) : (
            <div
              style={{
                width: 70,
                height: 70,
                borderRadius: 14,
                background: '#e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 12,
                color: '#64748b'
              }}
            >
              Logo
            </div>
          )}

          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700 }}>{team?.name}</h1>
            {team?.category && (
              <div style={{ fontSize: 13, color: 'var(--tt-muted)' }}>
                {team.category}
              </div>
            )}
            {team?.sport && (
              <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
                {team.sport}
              </div>
            )}
          </div>
        </div>

        {/* ACTIONS */}
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => router.push(`/teams/${teamId}/add-athlete`)}
            className="btn btn-primary"
            style={{ flex: 1 }}
          >
            Add Athlete
          </button>

          <button
            onClick={() => router.push(`/teams/${teamId}/sessions`)}
            className="btn btn-secondary"
            style={{ flex: 1 }}
          >
            View All Sessions
          </button>
        </div>

        {/* READINESS */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#475569' }}>
            Squad Readiness Index
          </div>
          <div style={{ fontSize: 34, fontWeight: 800 }}>
            {readinessPercent}%
          </div>
          <div style={{ fontSize: 13, color: 'var(--tt-muted)' }}>
            Players fully ready for training
          </div>
        </div>

        {/* AVAILABILITY */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            Squad Availability Today
          </div>

          <div className="flex justify-between"><div>🟢 Full Train</div><div>{availability.full}</div></div>
          <div className="flex justify-between"><div>🟡 Modified</div><div>{availability.modified}</div></div>
          <div className="flex justify-between"><div>🔴 Hold</div><div>{availability.hold}</div></div>
        </div>

        {/* ALERTS */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            Coach Intelligence Alerts
          </div>

          <div className="flex justify-between"><div>🔴 Injury Risk</div><div>{alerts.highRisk}</div></div>
          <div className="flex justify-between"><div>🟠 Fatigue</div><div>{alerts.highFatigue}</div></div>
          <div className="flex justify-between"><div>🟡 ACWR Spike</div><div>{alerts.highACWR}</div></div>
          <div className="flex justify-between"><div>⛔ Stop Flags</div><div>{alerts.stopFlags}</div></div>
        </div>

        {/* HEATMAP */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
            Position Risk Heatmap
          </div>

          {Object.entries(heatmap).map(([pos, data]: any) => (
            <div key={pos} className="flex justify-between">
              <div>{pos}</div>
              <div>
                {data.level === 'low' && '🟢 Low'}
                {data.level === 'moderate' && '🟡 Moderate'}
                {data.level === 'high' && '🔴 High'}
              </div>
            </div>
          ))}
        </div>

        {/* POSITION GROUPS */}
        {Object.entries(grouped).map(([position, players]) => (
          <div key={position} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="flex justify-between items-center">
              <div style={{ fontSize: 14, fontWeight: 600, color: '#64748b' }}>
                {position} ({players.length})
              </div>

              <button
                onClick={() =>
                  router.push(`/teams/${teamId}/group-session?position=${position}`)
                }
                className="btn btn-outline"
              >
                Start Group Session
              </button>
            </div>

            {players.map((a: any) => {
              const status = availabilityStatus(a)

              return (
                <div
                  key={a.id}
                  className="card"
                  style={{ padding: 16, cursor: 'pointer' }}
                  onClick={() => router.push(`/athletes/${a.id}`)}
                >
                  <div style={{ fontWeight: 600 }}>{a.fullName}</div>
                  <div style={{ fontSize: 13, color: 'var(--tt-muted)' }}>
                    {a.sport} • {a.position}
                  </div>

                  <div style={{ fontSize: 13, marginTop: 6 }}>
                    {status === 'full' && '🟢 Full'}
                    {status === 'modified' && '🟡 Modified'}
                    {status === 'hold' && '🔴 Hold'}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
