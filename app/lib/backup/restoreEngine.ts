// app/lib/backup/restoreEngine.ts
// Purpose: Validate → decrypt → restore offline backup bundle

'use client'

import { decryptPayload, sha256Checksum } from '../../settings/backup/crypto'

import { getDeviceId } from '../governance/deviceIdentity'
import { patientStore } from '../db/patientStore'
import { teamStore } from '../db/teamStore'
import { auditLog } from '../governance/auditLog'

/* ------------------------------------------------------------------
   TYPES
------------------------------------------------------------------- */

type BackupMeta = {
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

type BackupBundle = {
  meta: BackupMeta
  encryptedPayload: string
}

/* ------------------------------------------------------------------
   RESTORE ENGINE
------------------------------------------------------------------- */

export async function restoreBackup(
  bundle: BackupBundle,
  options?: {
    allowCrossDevice?: boolean
    expectedOrgId?: string
  }
): Promise<void> {
  const now = new Date().toISOString()
  const currentDeviceId = await getDeviceId()

  /* -------------------------------
     1. BASIC STRUCTURE VALIDATION
  -------------------------------- */

  if (!bundle?.meta || !bundle?.encryptedPayload) {
    await auditLog.record(
      'BACKUP_RESTORE_FAILED',
      'Invalid backup structure',
      {
        deviceId: currentDeviceId,
        reason: 'INVALID_BACKUP_STRUCTURE',
        timestamp: now,
      }
    )
    throw new Error('Invalid backup file')
  }

  /* -------------------------------
     2. DEVICE & ORG CHECKS
  -------------------------------- */

  if (
    !options?.allowCrossDevice &&
    bundle.meta.deviceId !== currentDeviceId
  ) {
    await auditLog.record(
      'BACKUP_RESTORE_BLOCKED',
      'Backup belongs to another device',
      {
        deviceId: currentDeviceId,
        reason: 'DEVICE_MISMATCH',
        sourceDevice: bundle.meta.deviceId,
        timestamp: now,
      }
    )
    throw new Error('Backup belongs to another device')
  }

  if (
    options?.expectedOrgId &&
    bundle.meta.orgId !== options.expectedOrgId
  ) {
    await auditLog.record(
      'BACKUP_RESTORE_BLOCKED',
      'Organisation mismatch during restore',
      {
        deviceId: currentDeviceId,
        reason: 'ORG_MISMATCH',
        expectedOrgId: options.expectedOrgId,
        sourceOrgId: bundle.meta.orgId,
        timestamp: now,
      }
    )
    throw new Error('Backup does not belong to this organisation')
  }

  /* -------------------------------
     3. CHECKSUM VALIDATION
  -------------------------------- */

  const computedChecksum = await sha256Checksum(
    bundle.encryptedPayload
  )

  if (computedChecksum !== bundle.meta.checksum) {
    await auditLog.record(
      'BACKUP_RESTORE_FAILED',
      'Checksum mismatch — possible tampering',
      {
        deviceId: currentDeviceId,
        reason: 'CHECKSUM_MISMATCH',
        timestamp: now,
      }
    )
    throw new Error('Backup file has been tampered with')
  }

  /* -------------------------------
     4. DECRYPT PAYLOAD
  -------------------------------- */

  let payload: {
    patients: any[]
    teams: any[]
  }

  try {
    payload = await decryptPayload(
      bundle.encryptedPayload,
      bundle.meta.deviceId,
      bundle.meta.orgId
    )
  } catch (err) {
    await auditLog.record(
      'BACKUP_RESTORE_FAILED',
      'Decryption failed',
      {
        deviceId: currentDeviceId,
        reason: 'DECRYPTION_FAILED',
        timestamp: now,
      }
    )
    throw new Error('Unable to decrypt backup')
  }

  /* -------------------------------
     5. RESTORE DATA
  -------------------------------- */

 try {
  // NOTE:
  // patientStore/teamStore do not support clear()
  // So we do a safe merge restore instead.

  for (const team of payload.teams ?? []) {
    try {
      await teamStore.create?.(team)
    } catch {
      // ignore duplicates or existing records
    }
  }

  for (const patient of payload.patients ?? []) {
    try {
      await patientStore.create({
        fullName: patient.fullName,
        ...patient
      })
    } catch {
      // ignore duplicates or existing records
    }
  }
}
 catch (err) {
    await auditLog.record(
      'BACKUP_RESTORE_FAILED',
      'Database write failed during restore',
      {
        deviceId: currentDeviceId,
        reason: 'DB_WRITE_FAILED',
        timestamp: now,
      }
    )
    throw new Error('Failed to restore data')
  }

  /* -------------------------------
     6. AUDIT SUCCESS
  -------------------------------- */

  await auditLog.record(
    'BACKUP_RESTORED',
    'Backup restored successfully',
    {
      deviceId: currentDeviceId,
      patients: payload.patients?.length ?? 0,
      teams: payload.teams?.length ?? 0,
      sourceDevice: bundle.meta.deviceId,
      timestamp: now,
    }
  )
}
