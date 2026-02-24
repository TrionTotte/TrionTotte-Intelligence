// app/lib/backup/backupEngine.ts
// Purpose: Collect → encrypt → checksum → package offline backup

'use client'

import { encryptPayload, sha256Checksum } from '../../settings/backup/crypto'
import { getDeviceId } from '../governance/deviceIdentity'
import { patientStore } from '../db/patientStore'
import { teamStore } from '../db/teamStore'
import { auditLog } from '../governance/auditLog'

/* ------------------------------------------------------------------
   TYPES
------------------------------------------------------------------- */

export type BackupMeta = {
  version: '1.0'
  createdAt: string
  deviceId: string
  orgId?: string
  recordCounts: {
    patients: number
    teams: number
  }
  checksum: string
}

export type BackupBundle = {
  meta: BackupMeta
  encryptedPayload: string
}

/* ------------------------------------------------------------------
   BACKUP ENGINE
------------------------------------------------------------------- */

export async function createBackup(
  options?: { orgId?: string }
): Promise<BackupBundle> {
  const deviceId = await getDeviceId()
  const createdAt = new Date().toISOString()

  /* -------------------------------
     1. COLLECT DATA (OFFLINE)
  -------------------------------- */

  const patients = await patientStore.list()
  const teams = await teamStore.list()

  const rawPayload = {
    patients,
    teams,
  }

  /* -------------------------------
     2. ENCRYPT PAYLOAD
  -------------------------------- */

  const encryptedPayload = await encryptPayload(
    rawPayload,
    deviceId,
    options?.orgId
  )

  /* -------------------------------
     3. CHECKSUM (TAMPER DETECTION)
  -------------------------------- */

  const checksum = await sha256Checksum(encryptedPayload)

  /* -------------------------------
     4. BUILD METADATA
  -------------------------------- */

  const meta: BackupMeta = {
    version: '1.0',
    createdAt,
    deviceId,
    orgId: options?.orgId,
    recordCounts: {
      patients: patients.length,
      teams: teams.length,
    },
    checksum,
  }

  const bundle: BackupBundle = {
    meta,
    encryptedPayload,
  }

  /* -------------------------------
     5. AUDIT LOG (FIXED)
  -------------------------------- */

  await auditLog.record(
    'BACKUP_CREATED',
    `Backup created for device ${deviceId}`,
    {
      entity: 'system',
      deviceId,
      orgId: options?.orgId,
      patients: patients.length,
      teams: teams.length,
      timestamp: createdAt,
    }
  )

  return bundle
}

/* ------------------------------------------------------------------
   EXPORT AS FILE (JSON)
------------------------------------------------------------------- */

export function downloadBackupFile(bundle: BackupBundle) {
  const blob = new Blob(
    [JSON.stringify(bundle, null, 2)],
    { type: 'application/json' }
  )

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')

  a.href = url
  a.download = `triontotte-backup-${bundle.meta.createdAt}.json`
  a.click()

  URL.revokeObjectURL(url)
}
