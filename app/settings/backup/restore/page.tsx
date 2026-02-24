'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { restoreBackup } from '../../../lib/backup/restoreEngine'
import { logAudit } from '../../../lib/governance/auditLog'
import { hasCapability } from '../../../lib/governance/roleGuard'

type BackupBundle = {
  meta: {
    version: string
    createdAt: string
    deviceId: string
    orgId?: string
    recordCounts: {
      patients: number
      teams: number
    }
    checksum: string
  }
  encryptedPayload: string
}

export default function RestoreBackupPage() {
  const router = useRouter()

  const [file, setFile] = useState<File | null>(null)
  const [bundle, setBundle] = useState<BackupBundle | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [canRestore, setCanRestore] = useState<boolean | null>(null)

  /* -------------------------------
     PERMISSION CHECK
  -------------------------------- */

  useEffect(() => {
    hasCapability('BACKUP_RESTORE' as any).then(setCanRestore)
  }, [])

  /* -------------------------------
     FILE LOAD & PARSE
  -------------------------------- */

  async function handleFileSelect(f: File) {
    setError(null)
    setBundle(null)

    try {
      const text = await f.text()
      const parsed = JSON.parse(text)

      if (!parsed?.meta || !parsed?.encryptedPayload) {
        throw new Error('Invalid backup format')
      }

      setBundle(parsed)
    } catch {
      setError('This file is not a valid TrionTotte backup')
    }
  }

  /* -------------------------------
     RESTORE ACTION
  -------------------------------- */

  async function handleRestore() {
    if (!bundle) return

    setLoading(true)
    setError(null)

    try {
      await restoreBackup(bundle as any)

      await logAudit(
        'RESTORE_UI_SUCCESS',
        'Backup restored from UI',
        {
          patients: bundle.meta.recordCounts.patients,
          teams: bundle.meta.recordCounts.teams,
        }
      )

      router.push('/patients')
    } catch (err: any) {
      setError(err?.message ?? 'Restore failed')

      await logAudit(
        'RESTORE_UI_FAILED',
        'Backup restore failed from UI',
        {
          reason: err?.message,
        }
      )
    } finally {
      setLoading(false)
    }
  }

  /* -------------------------------
     PERMISSION LOADING
  -------------------------------- */

  if (canRestore === null) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        Checking permissions...
      </div>
    )
  }

  /* -------------------------------
     PERMISSION BLOCK
  -------------------------------- */

  if (canRestore === false) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        You are not authorised to restore backups.
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-6">
      <div className="max-w-2xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="card">
          <h1 className="text-lg font-semibold">
            Restore Backup
          </h1>
          <p className="text-sm text-muted mt-1">
            Restoring will replace all existing data on this device.
          </p>
        </div>

        {/* FILE PICKER */}
        <div className="card space-y-3">
          <label className="text-sm font-medium">
            Select backup file
          </label>

          <input
            type="file"
            accept=".json"
            onChange={e => {
              const f = e.target.files?.[0]
              if (f) {
                setFile(f)
                handleFileSelect(f)
              }
            }}
            className="block w-full text-sm"
          />
        </div>

        {/* BACKUP SUMMARY */}
        {bundle && (
          <div className="card space-y-2">
            <h2 className="text-sm font-semibold">
              Backup Details
            </h2>

            <div className="text-sm text-muted space-y-1">
              <div>
                Created:{' '}
                {new Date(bundle.meta.createdAt).toLocaleString()}
              </div>
              <div>
                Patients:{' '}
                {bundle.meta.recordCounts.patients}
              </div>
              <div>
                Teams:{' '}
                {bundle.meta.recordCounts.teams}
              </div>
            </div>
          </div>
        )}

        {/* WARNING */}
        {bundle && (
          <div className="card border-red-300 bg-red-50 text-sm">
            <strong className="block mb-1 text-red-700">
              Warning
            </strong>
            This action will permanently delete current data on
            this device before restoring the backup.
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="card bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* ACTION */}
        <div className="card">
          <button
            disabled={!bundle || loading}
            onClick={handleRestore}
            className="btn btn-danger w-full py-4 text-base disabled:opacity-50"
          >
            {loading ? 'Restoring…' : 'Restore Backup'}
          </button>
        </div>

      </div>
    </div>
  )
}
