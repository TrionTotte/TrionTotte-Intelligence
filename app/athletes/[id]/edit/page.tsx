'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { athleteStore } from '../../../lib/db/athleteStore'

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
  Cricket: ['Batsman', 'Bowler', 'All-Rounder', 'Wicket Keeper'],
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

export default function EditAthletePage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [athlete, setAthlete] = useState<any>({
  performanceProfile: {}
})

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [photoBase64, setPhotoBase64] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      const data = await athleteStore.get(id)
      setAthlete(data)

      if (data?.photoBase64) {
        setPhotoBase64(data.photoBase64)
      } else {
        const savedPhoto = localStorage.getItem(`athlete_photo_${id}`)
        if (savedPhoto) setPhotoBase64(savedPhoto)
      }

      setLoading(false)
    }
    load()
  }, [id])

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onloadend = () => {
      const base64 = reader.result as string

      setPhotoBase64(base64)

      setAthlete((prev: any) => ({
        ...prev,
        photoBase64: base64
      }))

      localStorage.setItem(`athlete_photo_${id}`, base64)
    }

    reader.readAsDataURL(file)
  }

  if (loading) return <div style={{ padding: 32 }}>Loading athlete…</div>
  if (!athlete) return <div style={{ padding: 32 }}>Athlete not found</div>

  async function handleSave() {
    setSaving(true)

    await athleteStore.update(id, {
  fullName: athlete.fullName || '',
  sport: athlete.sport || null,
  position: athlete.position || null,
  seasonPhase: athlete.seasonPhase || null,
  notes: athlete.notes || null,
  photoBase64: athlete.photoBase64 || null,
  nextMatchInDays:
    athlete.nextMatchInDays === '' || athlete.nextMatchInDays == null
      ? null
      : Number(athlete.nextMatchInDays),
  lopLower:
    athlete.lopLower === '' || athlete.lopLower == null
      ? null
      : Number(athlete.lopLower),
  lopUpper:
    athlete.lopUpper === '' || athlete.lopUpper == null
      ? null
      : Number(athlete.lopUpper),

  // Latest baseline (AI reads this)
  performanceProfile: athlete.performanceProfile || null,

  
})


    router.push(`/athletes/${id}`)
    router.refresh()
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
          Edit Athlete
        </h1>

        {/* PROFILE CARD */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>

            {/* PHOTO */}
            <label className="cursor-pointer">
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
                {photoBase64 ? (
                  <img src={photoBase64} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 22 }}>📷</span>
                )}
              </div>

              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>

            {/* BASIC INFO */}
            <div style={{ flex: 1 }}>
              <div className="text-xs text-muted mb-1">Name</div>
              <input
                value={athlete.fullName ?? ''}
                onChange={e =>
                  setAthlete({ ...athlete, fullName: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        {/* SPORT & POSITION */}
        <div className="card">
          <div className="text-sm font-semibold text-slate-600 mb-3">
            Sport Details
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted mb-1">Sport</div>
              <select
                value={athlete.sport ?? ''}
                onChange={e =>
                  setAthlete({
                    ...athlete,
                    sport: e.target.value,
                    position: ''
                  })
                }
              >
                <option value="">Select Sport</option>
                {SPORT_OPTIONS.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="text-xs text-muted mb-1">Position</div>
              <select
                value={athlete.position ?? ''}
                onChange={e =>
                  setAthlete({ ...athlete, position: e.target.value })
                }
              >
                <option value="">Select Position</option>
                {(POSITION_MAP[athlete.sport] || []).map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* PHASE + MATCH */}
        <div className="card">
          <div className="text-sm font-semibold text-slate-600 mb-3">
            Season Intelligence
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted mb-1">Season Phase</div>
              <select
                value={athlete.seasonPhase ?? ''}
                onChange={e =>
                  setAthlete({ ...athlete, seasonPhase: e.target.value })
                }
              >
                <option value="">Select Phase</option>
                {PHASE_OPTIONS.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="text-xs text-muted mb-1">Days Until Match</div>
              <input
                type="number"
                value={athlete.nextMatchInDays ?? ''}
                onChange={e =>
                  setAthlete({
                    ...athlete,
                    nextMatchInDays:
                      e.target.value === '' ? '' : parseInt(e.target.value)
                  })
                }
              />
            </div>
          </div>
        </div>

        {/* LOP CARD */}
        <div className="card">
          <div className="text-sm font-semibold text-slate-600 mb-3">
            BFR Calibration
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-muted mb-1">Lower Limb LOP</div>
              <input
                type="number"
                value={athlete.lopLower ?? ''}
                onChange={e =>
                  setAthlete({
                    ...athlete,
                    lopLower:
                      e.target.value === '' ? '' : parseInt(e.target.value)
                  })
                }
              />
            </div>

            <div>
              <div className="text-xs text-muted mb-1">Upper Limb LOP</div>
              <input
                type="number"
                value={athlete.lopUpper ?? ''}
                onChange={e =>
                  setAthlete({
                    ...athlete,
                    lopUpper:
                      e.target.value === '' ? '' : parseInt(e.target.value)
                  })
                }
              />
            </div>
          </div>
        </div>

        {/* NOTES */}
        <div className="card">
          <div className="text-xs text-muted mb-1">Notes</div>
          <textarea
            value={athlete.notes ?? ''}
            onChange={e =>
              setAthlete({ ...athlete, notes: e.target.value })
            }
            rows={4}
          />
        </div>
{/* PERFORMANCE BASELINE (COACH INPUT) */}
<div className="card">
  <div className="text-sm font-semibold text-slate-600 mb-3">
    Performance Baseline (Coach Input)
  </div>

  <div className="grid grid-cols-2 gap-4">

    <div>
      <div className="text-xs text-muted mb-1">Resting Heart Rate (RHR)</div>
      <input
        type="number"
        value={athlete.performanceProfile?.rhr ?? ''}
        onChange={e =>
          setAthlete({
            ...athlete,
            performanceProfile: {
              ...athlete.performanceProfile,
              rhr: e.target.value === '' ? null : Number(e.target.value)
            }
          })
        }
      />
    </div>

    <div>
      <div className="text-xs text-muted mb-1">HRV</div>
      <input
        type="number"
        value={athlete.performanceProfile?.hrv ?? ''}
        onChange={e =>
          setAthlete({
            ...athlete,
            performanceProfile: {
              ...athlete.performanceProfile,
              hrv: e.target.value === '' ? null : Number(e.target.value)
            }
          })
        }
      />
    </div>

    <div>
      <div className="text-xs text-muted mb-1">VO2 Max</div>
      <input
        type="number"
        value={athlete.performanceProfile?.vo2max ?? ''}
        onChange={e =>
          setAthlete({
            ...athlete,
            performanceProfile: {
              ...athlete.performanceProfile,
              vo2max: e.target.value === '' ? null : Number(e.target.value)
            }
          })
        }
      />
    </div>

    <div>
      <div className="text-xs text-muted mb-1">Sprint Speed (km/h)</div>
      <input
        type="number"
        value={athlete.performanceProfile?.sprintSpeed ?? ''}
        onChange={e =>
          setAthlete({
            ...athlete,
            performanceProfile: {
              ...athlete.performanceProfile,
              sprintSpeed: e.target.value === '' ? null : Number(e.target.value)
            }
          })
        }
      />
    </div>

    <div>
      <div className="text-xs text-muted mb-1">Acceleration</div>
      <input
        type="number"
        value={athlete.performanceProfile?.acceleration ?? ''}
        onChange={e =>
          setAthlete({
            ...athlete,
            performanceProfile: {
              ...athlete.performanceProfile,
              acceleration: e.target.value === '' ? null : Number(e.target.value)
            }
          })
        }
      />
    </div>

    <div>
      <div className="text-xs text-muted mb-1">Weekly Distance (km)</div>
      <input
        type="number"
        value={athlete.performanceProfile?.totalDistanceWeekly ?? ''}
        onChange={e =>
          setAthlete({
            ...athlete,
            performanceProfile: {
              ...athlete.performanceProfile,
              totalDistanceWeekly: e.target.value === '' ? null : Number(e.target.value)
            }
          })
        }
      />
    </div>

  </div>
</div>

        {/* ACTION */}
        <div className="card" style={{ padding: 16 }}>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn btn-primary w-full h-12"
          >
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  )
}
