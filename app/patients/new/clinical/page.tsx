'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { uuid } from '../../../lib/utils/uuid'
import { patientStore } from '../../../lib/db/patientStore'
import { clinicalStore } from '../../../lib/db/clinicalStore'
type Limb = 'upper' | 'lower'

export default function AddClinicalPatientPage() {
  const router = useRouter()

  /* ================= FORM STATE ================= */
  const [fullName, setFullName] = useState('')
  const [sex, setSex] = useState<'male' | 'female' | 'other' | ''>('')
  const [dateOfBirth, setDateOfBirth] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [affectedLimb, setAffectedLimb] = useState<Limb | ''>('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const canSubmit =
    fullName.trim() !== '' &&
    diagnosis.trim() !== '' &&
    affectedLimb !== ''

  /* ================= SUBMIT ================= */
  async function handleCreate() {
    if (!canSubmit || saving) return
    setSaving(true)

    const patientId = uuid()
    const now = new Date().toISOString()

    try {
      await patientStore.create({
  fullName: fullName.trim(),
  sex: sex || undefined,
 
      })

      await clinicalStore.upsert({
        personId: patientId,
        diagnosis: diagnosis.trim(),
        affectedLimb,
        notes: notes.trim() || undefined,
        createdAt: now,
      })

      router.push(`/patients/${patientId}`)
    } catch (err) {
      console.error('Failed to create clinical patient', err)
      alert('Failed to save patient')
      setSaving(false)
    }
  }

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-xl">

        <div className="card space-y-6">

          {/* HEADER */}
          <div className="text-center">
            <h1 className="heading-lg">Add Clinical Patient</h1>
            <p className="text-sm text-muted mt-1">
              Create a patient for rehabilitation or clinical BFR
            </p>
          </div>

          {/* PATIENT IDENTITY */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Full name *</label>
            <input
              value={fullName}
              onChange={e => setFullName(e.target.value)}
              className="input"
              placeholder="Patient full name"
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium">Sex</label>
                <select
                  value={sex}
                  onChange={e => setSex(e.target.value as any)}
                  className="input"
                >
                  <option value="">Not specified</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Date of birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={e => setDateOfBirth(e.target.value)}
                  className="input"
                />
              </div>
            </div>
          </div>

          {/* CLINICAL CONTEXT */}
          <div className="space-y-3">
            <label className="text-sm font-medium">
              Clinical diagnosis *
            </label>
            <input
              value={diagnosis}
              onChange={e => setDiagnosis(e.target.value)}
              className="input"
              placeholder="e.g. ACL reconstruction"
            />

            <label className="text-sm font-medium">
              Affected limb *
            </label>
            <select
              value={affectedLimb}
              onChange={e => setAffectedLimb(e.target.value as Limb)}
              className="input"
            >
              <option value="">Select limb</option>
              <option value="left_arm">Left arm</option>
              <option value="right_arm">Right arm</option>
              <option value="left_leg">Left leg</option>
              <option value="right_leg">Right leg</option>
            </select>

            <label className="text-sm font-medium">Clinical notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="input"
              rows={3}
              placeholder="Contraindications, precautions, observations"
            />
          </div>

          {/* ACTION */}
          <button
            disabled={!canSubmit || saving}
            onClick={handleCreate}
            className="btn btn-primary w-full py-4"
          >
            {saving ? 'Saving…' : 'Create Clinical Patient'}
          </button>

        </div>
      </div>
    </div>
  )
}
