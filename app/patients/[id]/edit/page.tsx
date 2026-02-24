'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { patientStore } from '../../../lib/db/patientStore'

type PatientType = 'clinical' | 'athlete'

export default function EditPatientPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [fullName, setFullName] = useState('')
  const [type, setType] = useState<PatientType>('clinical')

  const [age, setAge] = useState('')
  const [sex, setSex] = useState('')

  const [primaryGoal, setPrimaryGoal] = useState('')
  const [notes, setNotes] = useState('')

  const [affectedLimb, setAffectedLimb] = useState('')
  const [dominantLimb, setDominantLimb] = useState('')
  const [lop, setLop] = useState('')

  /* ================= LOAD PATIENT ================= */
  useEffect(() => {
    let active = true

    async function load() {
      const p = await patientStore.get(id)
      if (!p) return

      if (!active) return

      setFullName(p.fullName)
      setType(p.type || 'clinical')

      setAge(p.age?.toString() || '')
      setSex(p.sex || '')

      setPrimaryGoal(p.primaryGoal || '')
      setNotes(p.notes || '')

      setAffectedLimb(p.affectedLimb || '')
      setDominantLimb(p.dominantLimb || '')
      setLop(p.lop?.toString() || '')

      setLoading(false)
    }

    if (id) load()

    return () => {
      active = false
    }
  }, [id])

  const canSave = fullName.trim().length > 1

  /* ================= SAVE ================= */
  async function handleSave() {
    if (!canSave) return

    setSaving(true)

    await patientStore.update(id, {
      fullName: fullName.trim(),
      type,

      age: age ? Number(age) : null,
      sex: sex || null,

      primaryGoal: primaryGoal || null,
      notes: notes || null,

      affectedLimb: affectedLimb || null,
      dominantLimb: dominantLimb || null,

      lop: lop ? Number(lop) : null,
    })

    router.push(`/patients/${id}`)
  }

  if (loading) {
    return (
      <div style={{ padding: 32, textAlign: 'center' }}>
        Loading patient…
      </div>
    )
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
          Edit Patient
        </h1>

        {/* NAME */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm text-muted mb-2">Full Name</div>
          <input
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            className="input"
          />
        </div>

        {/* TYPE */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm text-muted mb-3">Patient Type</div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              onClick={() => setType('clinical')}
              className={`btn w-full ${
                type === 'clinical'
                  ? 'btn-primary'
                  : 'btn-secondary'
              }`}
            >
              Clinical
            </button>

            <button
              onClick={() => setType('athlete')}
              className={`btn w-full ${
                type === 'athlete'
                  ? 'btn-primary'
                  : 'btn-secondary'
              }`}
            >
              Athlete
            </button>
          </div>
        </div>

        {/* AGE + SEX */}
        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="text-xs text-muted">Age</div>
            <input
              type="number"
              value={age}
              onChange={e => setAge(e.target.value)}
              className="input"
            />
          </div>

          <div>
            <div className="text-xs text-muted">Sex</div>
            <select
              value={sex}
              onChange={e => setSex(e.target.value)}
              className="input"
            >
              <option value="">Select</option>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        {/* LOP */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm text-muted mb-2">
            Limb Occlusion Pressure (mmHg)
          </div>
          <input
            type="number"
            value={lop}
            onChange={e => setLop(e.target.value)}
            className="input"
          />
        </div>

        {/* LIMBS */}
        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div className="text-xs text-muted">Affected Limb</div>
            <select
              value={affectedLimb}
              onChange={e => setAffectedLimb(e.target.value)}
              className="input"
            >
              <option value="">Select</option>
              <option>Left Arm</option>
              <option>Right Arm</option>
              <option>Left Leg</option>
              <option>Right Leg</option>
            </select>
          </div>

          <div>
            <div className="text-xs text-muted">Dominant Limb</div>
            <select
              value={dominantLimb}
              onChange={e => setDominantLimb(e.target.value)}
              className="input"
            >
              <option value="">Select</option>
              <option>Left Arm</option>
              <option>Right Arm</option>
              <option>Left Leg</option>
              <option>Right Leg</option>
            </select>
          </div>
        </div>

        {/* GOAL */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm text-muted mb-2">
            {type === 'athlete'
              ? 'Training Goal'
              : 'Clinical Focus'}
          </div>

          <input
            value={primaryGoal}
            onChange={e => setPrimaryGoal(e.target.value)}
            className="input"
          />
        </div>

        {/* NOTES */}
        <div className="card" style={{ padding: 20 }}>
          <div className="text-sm text-muted mb-2">Notes</div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="input"
            style={{ height: 100 }}
          />
        </div>

        {/* SAVE */}
        <button
          onClick={handleSave}
          disabled={!canSave || saving}
          className="btn btn-primary"
          style={{ height: 52, fontSize: 16 }}
        >
          {saving ? 'Saving…' : 'Update Patient'}
        </button>
      </div>
    </div>
  )
}
