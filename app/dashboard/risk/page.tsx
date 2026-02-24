'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { patientStore } from '../../lib/db/patientStore'
import { calculatePatientRisk } from '../../lib/ai/patientRiskScore'

type Patient = {
  id: string
  fullName: string
  sessions?: any[]
}

export default function RiskDashboardPage() {
  const router = useRouter()
  const [patients, setPatients] = useState<Patient[]>([])
  const [showHighOnly, setShowHighOnly] = useState(false)

  useEffect(() => {
    async function load() {
      const all = await patientStore.list()
      setPatients(all)
    }
    load()
  }, [])

  let list = [...patients]

  if (showHighOnly) {
    list = list.filter(p =>
      calculatePatientRisk(p.sessions || []).level === 'high'
    )
  }

  const sorted = list.sort((a, b) => {
    const ra = calculatePatientRisk(a.sessions || []).score
    const rb = calculatePatientRisk(b.sessions || []).score
    return rb - ra
  })

  return (
    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <h1 className="heading-lg">Team Risk Dashboard</h1>

        <button
          onClick={() => setShowHighOnly(!showHighOnly)}
          className="btn btn-outline h-10 px-4"
        >
          {showHighOnly ? 'Show All' : 'Show High Risk Only'}
        </button>
      </div>

      {sorted.map(p => {
        const risk = calculatePatientRisk(p.sessions || [])

        return (
          <div
            key={p.id}
            className="card p-5 flex items-center justify-between cursor-pointer"
            onClick={() => router.push(`/patients/${p.id}`)}
          >
            <div className="font-semibold text-lg">
              {p.fullName}
            </div>

            <span
              className={`px-3 py-1 rounded-full text-sm font-semibold ${
                risk.level === 'high'
                  ? 'bg-red-100 text-red-700'
                  : risk.level === 'moderate'
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {risk.level === 'high' && '🔴 HIGH'}
              {risk.level === 'moderate' && '🟡 MODERATE'}
              {risk.level === 'low' && '🟢 LOW'}
            </span>
          </div>
        )
      })}
    </div>
  )
}
