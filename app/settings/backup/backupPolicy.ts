// app/lib/backup/backupPolicy.ts
// Purpose: Decide whether a backup can be CREATED or RESTORED

'use client'

import { hasCapability } from '../../lib/governance/roleGuard'
import { getDeviceId } from '../../lib/governance/deviceIdentity'
import { auditLog } from '../../lib/governance/auditLog'

/* ------------------------------------------------------------------
   TYPES
------------------------------------------------------------------- */

export type Scope = 'ATHLETE' | 'CLINIC' | 'TEAM' | 'ADMIN'

export type BackupMeta = {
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

/* ------------------------------------------------------------------
   CREATE BACKUP POLICY
------------------------------------------------------------------- */

export async function canExport(scope: Scope): Promise<boolean> {
  switch (scope) {
    case 'ATHLETE':
      return await hasCapability('SELF_EXPORT' as any)

    case 'CLINIC':
      return await hasCapability('BACKUP_CREATE' as any)

    default:
      return false
  }
}

/* ------------------------------------------------------------------
   RESTORE BACKUP POLICY
------------------------------------------------------------------- */

export async function canRestoreBackup(
  meta: BackupMeta,
  options?: {
    allowCrossDevice?: boolean
    expectedOrgId?: string
  }
): Promise<void> {
  const now = new Date().toISOString()
  const currentDeviceId = await getDeviceId()

  /* -------------------------------
     1. CAPABILITY CHECK
  -------------------------------- */

  if (!(await hasCapability('BACKUP_RESTORE' as any))) {
    await auditLog.record(
      'RESTORE_BLOCKED',
      'Backup restore blocked',
      {
        entity: 'system',
        reason: 'MISSING_CAPABILITY',
        timestamp: now,
      }
    )

    throw new Error('You are not authorised to restore backups')
  }

  /* -------------------------------
     2. DEVICE LOCK
  -------------------------------- */

  if (
    !options?.allowCrossDevice &&
    meta.deviceId !== currentDeviceId
  ) {
    await auditLog.record(
      'RESTORE_BLOCKED',
      'Backup restore blocked - device mismatch',
      {
        entity: 'system',
        reason: 'DEVICE_MISMATCH',
        sourceDevice: meta.deviceId,
        targetDevice: currentDeviceId,
        timestamp: now,
      }
    )

    throw new Error('This backup belongs to another device')
  }

  /* -------------------------------
     3. ORGANISATION LOCK
  -------------------------------- */

  if (
    options?.expectedOrgId &&
    meta.orgId !== options.expectedOrgId
  ) {
    await auditLog.record(
      'RESTORE_BLOCKED',
      'Backup restore blocked - organisation mismatch',
      {
        entity: 'system',
        reason: 'ORG_MISMATCH',
        backupOrg: meta.orgId,
        expectedOrg: options.expectedOrgId,
        timestamp: now,
      }
    )

    throw new Error('Backup does not belong to this organisation')
  }

  /* -------------------------------
     4. VERSION SAFETY
  -------------------------------- */

  if (meta.version !== '1.0') {
    await auditLog.record(
      'RESTORE_BLOCKED',
      'Backup restore blocked - unsupported version',
      {
        entity: 'system',
        reason: 'UNSUPPORTED_BACKUP_VERSION',
        version: meta.version,
        timestamp: now,
      }
    )

    throw new Error('Unsupported backup version')
  }
}
