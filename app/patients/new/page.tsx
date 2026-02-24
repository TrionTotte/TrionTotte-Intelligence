'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { patientStore } from '../../lib/db/patientStore'

type PatientType = 'clinical' | 'athlete'

export default function AddPatientPage() {
  const router = useRouter()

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

  const canSave = fullName.trim().length > 1

  async function handleSave() {
    if (!canSave) return
    setSaving(true)

    await patientStore.create({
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

    router.push('/patients')
  }

  return (
    <div className="space-y-6">

      {/* TITLE */}
      <h1 className="heading-lg">Add Patient</h1>

      {/* NAME */}
      <div className="card p-5 space-y-2">
        <div className="text-sm text-muted">Full Name</div>
        <input
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          className="input"
          placeholder="Patient full name"
        />
      </div>

      {/* TYPE */}
      <div className="card p-5 space-y-3">
        <div className="text-sm text-muted">Patient Type</div>

        <div className="flex gap-3">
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
      <div className="card p-5 space-y-4">

        <div>
          <div className="text-xs text-muted">Age</div>
          <input
            type="number"
            value={age}
            onChange={e => setAge(e.target.value)}
            className="input"
            placeholder="Years"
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
      <div className="card p-5 space-y-2">
        <div className="text-sm text-muted">
          Limb Occlusion Pressure (mmHg)
        </div>
        <input
          type="number"
          value={lop}
          onChange={e => setLop(e.target.value)}
          className="input"
          placeholder="Example: 160"
        />
      </div>

      {/* LIMBS */}
      <div className="card p-5 space-y-4">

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

      {/* GOAL / FOCUS */}
      <div className="card p-5 space-y-2">
        <div className="text-sm text-muted">
          {type === 'athlete'
            ? 'Training Goal'
            : 'Clinical Focus'}
        </div>

        <input
          value={primaryGoal}
          onChange={e => setPrimaryGoal(e.target.value)}
          className="input"
          placeholder={
            type === 'athlete'
              ? 'Strength, hypertrophy, return to play'
              : 'ACL rehab, post-op recovery, pain management'
          }
        />
      </div>

      {/* NOTES */}
      <div className="card p-5 space-y-2">
        <div className="text-sm text-muted">Notes</div>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="input h-24"
          placeholder="Optional clinical notes"
        />
      </div>

      {/* SAVE */}
      <button
        onClick={handleSave}
        disabled={!canSave || saving}
        className="btn btn-primary w-full h-12"
      >
        {saving ? 'Saving…' : 'Save Patient'}
      </button>

    </div>
  )
}
