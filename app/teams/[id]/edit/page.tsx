'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'

export default function EditAthletePage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [athlete, setAthlete] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function load() {
      const data = await athleteStore.get(id)
      setAthlete(data)
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <div className="p-6">Loading athlete…</div>
  if (!athlete) return <div className="p-6">Athlete not found</div>

  async function handleSave() {
    setSaving(true)

    await athleteStore.update(id, {
      fullName: athlete.fullName || '',
      sport: athlete.sport || null,
      position: athlete.position || null,
      seasonPhase: athlete.seasonPhase || null,
      notes: athlete.notes || null,

      nextMatchInDays:
        athlete.nextMatchInDays === '' || athlete.nextMatchInDays == null
          ? null
          : Number(athlete.nextMatchInDays),

      lop:
        athlete.lop === '' || athlete.lop == null
          ? null
          : Number(athlete.lop),
    })

    router.push(`/athletes/${id}`)
  }

  return (
    <div className="min-h-screen px-5 py-6 bg-slate-50">
      <div className="max-w-xl mx-auto space-y-6">

        <h1 className="heading-lg">Edit Athlete</h1>

        <div className="card space-y-4">

          {/* NAME */}
          <div>
            <div className="text-xs text-muted mb-1">Name</div>
            <input
              value={athlete.fullName ?? ''}
              onChange={e =>
                setAthlete({ ...athlete, fullName: e.target.value })
              }
              className="w-full border rounded-xl px-4 py-3"
            />
          </div>

          {/* SPORT */}
          <div>
            <div className="text-xs text-muted mb-1">Sport</div>
            <input
              value={athlete.sport ?? ''}
              onChange={e =>
                setAthlete({ ...athlete, sport: e.target.value })
              }
              className="w-full border rounded-xl px-4 py-3"
            />
          </div>

          {/* POSITION */}
          <div>
            <div className="text-xs text-muted mb-1">Position / Role</div>
            <input
              value={athlete.position ?? ''}
              onChange={e =>
                setAthlete({ ...athlete, position: e.target.value })
              }
              className="w-full border rounded-xl px-4 py-3"
            />
          </div>

          {/* SEASON PHASE */}
          <div>
            <div className="text-xs text-muted mb-1">Season Phase</div>
            <input
              value={athlete.seasonPhase ?? ''}
              onChange={e =>
                setAthlete({ ...athlete, seasonPhase: e.target.value })
              }
              placeholder="preseason / in_season / rehab"
              className="w-full border rounded-xl px-4 py-3"
            />
          </div>

          {/* NEXT MATCH DAYS */}
          <div>
            <div className="text-xs text-muted mb-1">
              Days Until Next Match
            </div>
            <input
              type="number"
              value={athlete.nextMatchInDays ?? ''}
              onChange={e =>
                setAthlete({
                  ...athlete,
                  nextMatchInDays:
                    e.target.value === ''
                      ? ''
                      : parseInt(e.target.value)
                })
              }
              className="w-full border rounded-xl px-4 py-3"
              placeholder="e.g. 3"
            />
          </div>

          {/* LOP FIELD (NEW ELITE FEATURE) */}
          <div>
            <div className="text-xs text-muted mb-1">
              Limb Occlusion Pressure (mmHg)
            </div>
            <input
              type="number"
              value={athlete.lop ?? ''}
              onChange={e =>
                setAthlete({
                  ...athlete,
                  lop:
                    e.target.value === ''
                      ? ''
                      : parseInt(e.target.value)
                })
              }
              className="w-full border rounded-xl px-4 py-3"
              placeholder="Optional — if measured by physio"
            />
          </div>

          {/* NOTES */}
          <div>
            <div className="text-xs text-muted mb-1">Notes</div>
            <textarea
              value={athlete.notes ?? ''}
              onChange={e =>
                setAthlete({ ...athlete, notes: e.target.value })
              }
              rows={3}
              className="w-full border rounded-xl p-3"
            />
          </div>
        </div>

        {/* SAVE */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="btn btn-primary w-full h-12"
        >
          {saving ? 'Saving…' : 'Save Changes'}
        </button>

      </div>
    </div>
  )
}
