'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { athleteStore } from '../../lib/db/athleteStore'

const SPORT_OPTIONS = [
  'Football',
  'Cricket',
  'Rugby',
  'Basketball',
  'Hockey',
  'Tennis',
  'Athletics'
]

const POSITION_MAP: Record<string, string[]> = {
  Football: [
    'Goalkeeper',
    'Center Back',
    'Full Back',
    'Wing Back',
    'Defensive Midfielder',
    'Central Midfielder',
    'Attacking Midfielder',
    'Winger',
    'Striker'
  ],
  Cricket: [
    'Batsman',
    'Bowler',
    'All-Rounder',
    'Wicket Keeper'
  ],
  Rugby: ['Forward', 'Back'],
  Basketball: ['Guard', 'Forward', 'Center']
}

const PHASE_OPTIONS = [
  'preseason',
  'in_season',
  'return_to_play',
  'rehab',
  'off_season'
]

export default function NewAthletePage() {
  const router = useRouter()

  const [athlete, setAthlete] = useState<any>({
    fullName: '',
    sport: '',
    position: '',
    seasonPhase: '',
    nextMatchInDays: '',
    lopLower: '',
    lopUpper: '',
    notes: ''
  })

  async function handleCreate() {
    if (!athlete.fullName.trim()) return

    await athleteStore.create({
      fullName: athlete.fullName.trim(),
      sport: athlete.sport || null,
      position: athlete.position || null,
      seasonPhase: athlete.seasonPhase || null,

      nextMatchInDays:
        athlete.nextMatchInDays === ''
          ? null
          : Number(athlete.nextMatchInDays),

      // NEW
      lopLower:
        athlete.lopLower === ''
          ? null
          : Number(athlete.lopLower),

      // NEW
      lopUpper:
        athlete.lopUpper === ''
          ? null
          : Number(athlete.lopUpper),

      notes: athlete.notes || null
    })

    router.push('/athletes')
  }

  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-xl mx-auto space-y-6">

        <h1 className="heading-lg">Add Athlete</h1>

        <div className="card space-y-4">

          <input
            placeholder="Full Name"
            value={athlete.fullName}
            onChange={e =>
              setAthlete({ ...athlete, fullName: e.target.value })
            }
            className="w-full border rounded-xl px-4 py-3"
          />

          <select
            value={athlete.sport}
            onChange={e =>
              setAthlete({
                ...athlete,
                sport: e.target.value,
                position: ''
              })
            }
            className="w-full border rounded-xl px-4 py-3"
          >
            <option value="">Select Sport</option>
            {SPORT_OPTIONS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={athlete.position}
            onChange={e =>
              setAthlete({ ...athlete, position: e.target.value })
            }
            className="w-full border rounded-xl px-4 py-3"
          >
            <option value="">Select Position</option>
            {(POSITION_MAP[athlete.sport] || []).map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <select
            value={athlete.seasonPhase}
            onChange={e =>
              setAthlete({ ...athlete, seasonPhase: e.target.value })
            }
            className="w-full border rounded-xl px-4 py-3"
          >
            <option value="">Season Phase</option>
            {PHASE_OPTIONS.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Days until next match"
            value={athlete.nextMatchInDays}
            onChange={e =>
              setAthlete({
                ...athlete,
                nextMatchInDays: e.target.value
              })
            }
            className="w-full border rounded-xl px-4 py-3"
          />

          {/* LOWER LIMB LOP */}
          <input
            type="number"
            placeholder="Lower Limb LOP (mmHg) — e.g. 180"
            value={athlete.lopLower}
            onChange={e =>
              setAthlete({ ...athlete, lopLower: e.target.value })
            }
            className="w-full border rounded-xl px-4 py-3"
          />

          {/* UPPER LIMB LOP */}
          <input
            type="number"
            placeholder="Upper Limb LOP (mmHg) — e.g. 140"
            value={athlete.lopUpper}
            onChange={e =>
              setAthlete({ ...athlete, lopUpper: e.target.value })
            }
            className="w-full border rounded-xl px-4 py-3"
          />

          <textarea
            placeholder="Notes"
            value={athlete.notes}
            onChange={e =>
              setAthlete({ ...athlete, notes: e.target.value })
            }
            rows={3}
            className="w-full border rounded-xl p-3"
          />

        </div>

        <button
          onClick={handleCreate}
          className="btn btn-primary w-full py-4"
        >
          Create Athlete
        </button>

      </div>
    </div>
  )
}
