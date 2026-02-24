'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'

const SPORTS = [
  'Football',
  'Cricket',
  'Hockey',
  'Tennis',
  'Badminton',
  'Rugby',
  'Athletics',
  'Other'
]

const POSITIONS = [
  'Goalkeeper',
  'Defender',
  'Midfielder',
  'Forward',
  'Bowler',
  'Batsman',
  'Wicket Keeper',
  'Striker',
  'Sprinter',
  'Jumper',
  'Thrower',
  'Other'
]

const PHASES = [
  'preseason',
  'in_season',
  'rehab',
  'return_to_play'
]

export default function AddAthletePage() {
  const params = useParams()
  const router = useRouter()
  const teamId = params.id as string

  const [fullName, setFullName] = useState('')
  const [sport, setSport] = useState('')
  const [position, setPosition] = useState('')
  const [seasonPhase, setSeasonPhase] = useState('')

  async function addSingleAthlete() {
    if (!fullName.trim()) return

    await athleteStore.create({
      fullName: fullName.trim(),
      sport: sport || null,
      position: position || null,
      seasonPhase: seasonPhase || null,
      teamId
    })

    router.push(`/teams/${teamId}`)
  }

  async function handleCSV(e: any) {
    const file = e.target.files?.[0]
    if (!file) return

    const text = await file.text()
    const rows = text.split('\n').slice(1)

    for (const row of rows) {
      const [name, sport, position, phase] = row.split(',')

      if (!name?.trim()) continue

      await athleteStore.create({
        fullName: name.trim(),
        sport: sport?.trim() || null,
        position: position?.trim() || null,
        seasonPhase: phase?.trim() || null,
        teamId
      })
    }

    router.push(`/teams/${teamId}`)
  }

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
          Add Athletes
        </h1>

        {/* CSV UPLOAD CARD */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm font-semibold mb-3">
            Upload CSV
          </div>

          <input type="file" accept=".csv" onChange={handleCSV} />

          <div className="text-xs text-muted mt-2">
            Format: Name, Sport, Position, Season Phase
          </div>
        </div>

        {/* MANUAL ENTRY CARD */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm font-semibold mb-4">
            Add Athlete Manually
          </div>

          <div className="stack">

            {/* NAME */}
            <div>
              <div className="text-xs text-muted mb-1">Full Name</div>
              <input
                value={fullName}
                onChange={e => setFullName(e.target.value)}
              />
            </div>

            {/* SPORT */}
            <div>
              <div className="text-xs text-muted mb-1">Sport</div>
              <select
                value={sport}
                onChange={e => setSport(e.target.value)}
              >
                <option value="">Select Sport</option>
                {SPORTS.map(s => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* POSITION */}
            <div>
              <div className="text-xs text-muted mb-1">Position</div>
              <select
                value={position}
                onChange={e => setPosition(e.target.value)}
              >
                <option value="">Select Position</option>
                {POSITIONS.map(p => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* PHASE */}
            <div>
              <div className="text-xs text-muted mb-1">Season Phase</div>
              <select
                value={seasonPhase}
                onChange={e => setSeasonPhase(e.target.value)}
              >
                <option value="">Select Phase</option>
                {PHASES.map(p => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ACTION CARD */}
        <div className="card" style={{ padding: 16 }}>
          <button
            onClick={addSingleAthlete}
            className="btn btn-primary w-full h-12"
          >
            Add Athlete
          </button>
        </div>
      </div>
    </div>
  )
}
