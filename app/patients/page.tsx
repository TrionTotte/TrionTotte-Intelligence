'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { patientStore } from '../lib/db/patientStore'

type Patient = {
  id: string
  fullName: string
  sex: string | null
  primaryGoal: string | null
  dominantLimb: string | null
}

export default function PatientsPage() {
  const router = useRouter()
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadPatients() {
      try {
        const list = await patientStore.list()
        if (active) setPatients(list as any)

      } catch (err) {
        console.error('[patients] load failed', err)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadPatients()
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading patients…
      </div>
    )
  }

  return (
    <div className="min-h-screen px-5 py-6">
  <div className="max-w-3xl mx-auto space-y-6">
    {/* header */}
    {/* patient list */}
  

        {/* TITLE */}
<h1 className="heading-lg mb-4">Patients</h1>

{/* ADD PATIENT — FULL WIDTH TABLET BUTTON */}
<button
  onClick={() => router.push('/patients/new')}
  className="btn btn-primary w-full h-12 mb-6"
>
  Add Patient
</button>

{/* EMPTY STATE */}
{patients.length === 0 && (
  <div className="card text-center text-muted py-10">
    No patients found.
  </div>
)}

{/* PATIENT LIST — HARD STACK (TABLET SAFE) */}
<div
  style={{
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    width: '100%',
  }}
>
  {patients.map((p) => (
    <button
      key={p.id}
      onClick={() => router.push(`/patients/${p.id}`)}
      className="card w-full text-left p-5 rounded-2xl"
      style={{ width: '100%' }}
    >
      <div className="flex justify-between items-center">
        <div>
          <div className="font-semibold text-lg">{p.fullName}</div>
          <div className="text-sm text-muted">
            {p.primaryGoal ?? '—'}
          </div>
        </div>

        <div className="text-sm text-muted text-right">
          {p.sex && <div>{p.sex}</div>}
          {p.dominantLimb && <div>{p.dominantLimb}</div>}
        </div>
      </div>
    </button>
  ))}
</div>

</div>
      </div>
    
  )
}
