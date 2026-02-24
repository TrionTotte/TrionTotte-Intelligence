'use client'

import { useEffect, useState } from 'react'
import { patientStore } from '../lib/db/patientStore'
import { restoreOrgData } from '../lib/cloud/restoreOrgData'

import {
  computeCommandCenterStats
} from '../lib/ai/clinicalCoreSystem'

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null)
  useEffect(() => {
  restoreOrgData()
}, [])
const [restoring, setRestoring] = useState(false)



  useEffect(() => {
    async function load() {
      const patients = await patientStore.list()
      setStats(computeCommandCenterStats(patients))
    }

    load()
  }, [])

  if (!stats) return <div>Loading…</div>

  return (
    <div className="space-y-6">
      <h1 className="heading-lg">Medical Command Center</h1>

      <div className="card p-5">
        Total Profiles: {stats.totalProfiles}
      </div>

      <div className="card p-5">
        High Risk: {stats.highRiskCount}
      </div>

      <div className="card p-5">
        Avg Compliance: {stats.avgCompliance}%
      </div>
    </div>
  )
}
