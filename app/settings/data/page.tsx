'use client'

import { patientStore } from '../../lib/db/patientStore'
import { useState } from 'react'

type Patient = {
  id: string
  fullName: string
  sex: string | null
  dateOfBirth: string | null
  primaryGoal: string | null
  dominantLimb: string | null
  notes: string | null
  createdAt: string
  userMode?: 'clinical' | 'sports'
  source?: 'manual' | 'bulk-import'
}

export default function DataExportPage() {
  const [exporting, setExporting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function exportJSON() {
    setExporting(true)
    setMessage(null)

    try {
      const patients = await patientStore.list()

      const payload = {
        app: 'triontotte-bfr',
        version: 1,
        exportedAt: new Date().toISOString(),
        patients,
      }

      downloadFile(
        JSON.stringify(payload, null, 2),
        `triontotte-patients-backup-${Date.now()}.json`,
        'application/json'
      )

      setMessage('JSON backup exported successfully')
    } catch (err) {
      console.error(err)
      setMessage('Failed to export JSON backup')
    } finally {
      setExporting(false)
    }
  }

  async function exportCSV() {
    setExporting(true)
    setMessage(null)

    try {
      const patients = await patientStore.list()


      const headers = [
        'fullName',
        'sex',
        'dateOfBirth',
        'primaryGoal',
        'dominantLimb',
        'notes',
        'createdAt',
        'userMode',
        'source',
      ]

      const rows = patients.map(p =>
        headers.map(h => csvEscape((p as any)[h] ?? '')).join(',')
      )

      const csv =
        headers.join(',') + '\n' +
        rows.join('\n')

      downloadFile(
        csv,
        `triontotte-patients-${Date.now()}.csv`,
        'text/csv'
      )

      setMessage('CSV export completed')
    } catch (err) {
      console.error(err)
      setMessage('Failed to export CSV')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="min-h-screen px-5 py-6">
      <div className="max-w-xl mx-auto space-y-6">

        <h1 className="heading-lg">Data Export & Backup</h1>

        <p className="text-sm text-muted">
          Export patient data for backup, transfer, or reporting.
          This works offline and does not use the cloud.
        </p>

        <div className="card space-y-4">
          <button
            onClick={exportJSON}
            disabled={exporting}
            className="btn btn-primary w-full py-4"
          >
            Export Full Backup (JSON)
          </button>

          <button
            onClick={exportCSV}
            disabled={exporting}
            className="btn btn-outline w-full py-4"
          >
            Export Spreadsheet (CSV)
          </button>
        </div>

        {message && (
          <div className="text-sm text-center text-slate-600">
            {message}
          </div>
        )}

      </div>
    </div>
  )
}

/* ================= HELPERS ================= */

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()

  URL.revokeObjectURL(url)
}

function csvEscape(value: string) {
  const str = String(value)
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}
