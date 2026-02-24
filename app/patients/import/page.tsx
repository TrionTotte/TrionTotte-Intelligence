'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { teamStore, Team } from '../../lib/db/teamStore'
import { auditLog } from '../../lib/governance/auditLog'
import { requireCapability } from '../../lib/governance/routeGuard'
import { parseAthleteCsv } from '../../lib/import/csvAthleteParser'
import { patientStore } from '../../lib/db/patientStore'
import { demoMode } from '../../lib/governance/demoMode'

type ParsedRow = {
  fullName: string
  sex?: string
  primaryGoal?: string
  dominantLimb?: string
}

export default function ImportAthletesPage() {
  const router = useRouter()

  const [teams, setTeams] = useState<Team[]>([])
  const [teamId, setTeamId] = useState('')
  const [rows, setRows] = useState<ParsedRow[]>([])
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  /* ================= GOVERNANCE ================= */
  useEffect(() => {
    requireCapability('IMPORT_ATHLETES')
  }, [])

/* ================= LOAD TEAMS ================= */
useEffect(() => {
  teamStore.list().then(setTeams)
}, [])

/* ================= FILE HANDLER ================= */

  async function handleFile(file: File) {
    setErrors([])
    setRows([])

    try {
      const text = await file.text()
      const result = parseAthleteCsv(text)

      setRows(result.rows)
      setErrors(result.errors)
    } catch (e) {
      setErrors(['Failed to parse CSV file'])
    }
  }

  /* ================= CONFIRM IMPORT ================= */
  async function confirmImport() {
    if (!teamId || rows.length === 0) return

    setLoading(true)

    try {
  // Create each athlete as a patient record
  for (const r of rows) {
  await patientStore.create({
    fullName: r.fullName,
    teamId,
    ...r
  })
}


  await auditLog.record(
    'ATHLETE_BULK_IMPORT',
    'Athletes imported via file',
    {
      teamId,
      count: rows.length
    }
  )


      router.push('/patients')
    } catch (e) {
      setErrors(['Failed to import athletes'])
    } finally {
      setLoading(false)
    }
  }

  const ready =
    teamId !== '' &&
    rows.length > 0 &&
    errors.length === 0 &&
    !loading

  return (
    <div className="min-h-screen px-5 py-6">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* HEADER */}
        <div>
          <h1 className="heading-lg">Import Athletes</h1>
          <p className="text-sm text-muted">
            Upload athletes for a specific team via CSV
          </p>
        </div>
        {demoMode.isEnabled() && (
  <div className="card border-amber-300 bg-amber-50 text-amber-800 text-sm">
    Demo Mode Active — athletes will NOT be saved
  </div>
)}


        {/* TEAM SELECT */}
        <div className="card space-y-2">
          <label className="text-sm font-medium">Team</label>
          <select
            value={teamId}
            onChange={e => setTeamId(e.target.value)}
            className="w-full border rounded-xl px-4 py-3 text-base bg-white"
          >
            <option value="">Select team</option>
            {teams.map(t => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        {/* FILE UPLOAD */}
        <div className="card space-y-3">
          <label className="text-sm font-medium">CSV File</label>
          <input
            type="file"
            accept=".csv"
            onChange={e => {
              if (e.target.files?.[0]) {
                handleFile(e.target.files[0])
              }
            }}
          />
        </div>

        {/* ERRORS */}
        {errors.length > 0 && (
          <div className="card border-red-300 bg-red-50 text-sm text-red-700">
            {errors.map((e, i) => (
              <div key={i}>• {e}</div>
            ))}
          </div>
        )}

        {/* PREVIEW */}
        {rows.length > 0 && (
          <div className="card space-y-2">
            <p className="text-sm font-medium">
              Preview ({rows.length} athletes)
            </p>
            <ul className="text-sm text-muted space-y-1 max-h-40 overflow-auto">
              {rows.slice(0, 8).map((r, i) => (
                <li key={i}>{r.fullName}</li>
              ))}
              {rows.length > 8 && <li>…</li>}
            </ul>
          </div>
        )}

        {/* ACTION */}
        <button
  disabled={!ready}
  onClick={confirmImport}
  className="btn btn-primary w-full py-4 text-base"
>
  {demoMode.isEnabled()
    ? 'Preview Import (Demo)'
    : loading
    ? 'Importing…'
    : 'Confirm Import'}
</button>

      </div>
    </div>
  )
}
