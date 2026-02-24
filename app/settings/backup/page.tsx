'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { createBackup, downloadBackupFile } from '../../lib/backup/backupEngine'
import { restoreBackup } from '../../lib/backup/restoreEngine'
import { canCreateBackup, canRestoreBackup } from '../../lib/backup/backupPolicy'
import { auditLog } from '../../lib/governance/auditLog'
import { hasCapability } from '../../lib/governance/roleGuard'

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

export default function BackupAdminPage() {
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [bundle, setBundle] = useState<BackupBundle | null>(null)

  const [canBackup, setCanBackup] = useState<boolean | null>(null)
  const [canRestore, setCanRestore] = useState<boolean | null>(null)

  /* -----------------------------
     PERMISSIONS
  ------------------------------ */

  useEffect(() => {
    canCreateBackup().then(setCanBackup)

    hasCapability('BACKUP_RESTORE' as any).then(setCanRestore)
  }, [])

  if (canBackup === null || canRestore === null) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        Checking permissions...
      </div>
    )
  }

  /* -----------------------------
     CREATE BACKUP
  ------------------------------ */

  async function handleCreateBackup() {
    setLoading(true)
    setError(null)

    try {
      const b = await createBackup()
      setBundle(b)
      downloadBackupFile(b)

      await auditLog.record(
        'BACKUP_UI_CREATED',
        'Backup created from admin UI',
        {
          patients: b.meta.recordCounts.patients,
          teams: b.meta.recordCounts.teams,
        }
      )
    } catch (err: any) {
      setError(err.message ?? 'Backup failed')

      await auditLog.record(
        'BACKUP_UI_FAILED',
        'Backup creation failed from UI',
        {
          reason: err?.message,
        }
      )
    } finally {
      setLoading(false)
    }
  }

  /* -----------------------------
     RESTORE BACKUP
  ------------------------------ */

  async function handleRestore(file: File) {
    setLoading(true)
    setError(null)

    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as BackupBundle

      await canRestoreBackup()

      await restoreBackup(parsed as any)


      await auditLog.record(
        'RESTORE_UI_SUCCESS',
        'Backup restored from admin UI',
        {
          patients: parsed.meta.recordCounts.patients,
          teams: parsed.meta.recordCounts.teams,
        }
      )

      router.push('/patients')
    } catch (err: any) {
      setError(err.message ?? 'Restore failed')

      await auditLog.record(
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

  /* -----------------------------
     UI
  ------------------------------ */

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-6">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="card">
          <h1 className="text-xl font-semibold">
            Backup & Restore
          </h1>
          <p className="text-sm text-muted mt-1">
            Encrypted, device-bound backups for TrionTotte
          </p>
        </div>

        {/* BACKUP SECTION */}
        <div className="card space-y-3">
          <h2 className="font-semibold text-sm">
            Create Backup
          </h2>

          <p className="text-sm text-muted">
            Creates an encrypted backup of all patients, teams, and sessions
            on this device.
          </p>

          <button
            disabled={!canBackup || loading}
            onClick={handleCreateBackup}
            className="btn btn-primary w-full py-4 disabled:opacity-50"
          >
            {loading ? 'Creating Backup…' : 'Create Encrypted Backup'}
          </button>
        </div>

        {/* RESTORE SECTION */}
        <div className="card space-y-3">
          <h2 className="font-semibold text-sm">
            Restore Backup
          </h2>

          <p className="text-sm text-muted">
            Restoring will permanently replace all data on this device.
          </p>

          {canRestore ? (
            <input
              type="file"
              accept=".json"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) handleRestore(f)
              }}
              className="block w-full text-sm"
            />
          ) : (
            <p className="text-sm text-muted">
              You are not authorised to restore backups.
            </p>
          )}
        </div>

        {/* LAST BACKUP INFO */}
        {bundle && (
          <div className="card space-y-1 text-sm text-muted">
            <div>
              Last backup:{' '}
              {new Date(bundle.meta.createdAt).toLocaleString()}
            </div>
            <div>
              Patients: {bundle.meta.recordCounts.patients}
            </div>
            <div>
              Teams: {bundle.meta.recordCounts.teams}
            </div>
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="card bg-red-50 text-red-700 text-sm">
            {error}
          </div>
        )}

      </div>
    </div>
  )
}
