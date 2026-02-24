// app/lib/governance/roleGuard.ts

import { getLicense } from './licenseStore'
import { logAudit } from './auditLog'

export type AppRole =
  | 'triontotte_admin'
  | 'org_admin'
  | 'clinician'
  | 'coach'
  | 'athlete'
  | 'read_only'

type Capability =
  | 'MANAGE_LICENSE'
  | 'MANAGE_ORG'
  | 'MANAGE_PATIENTS'
  | 'VIEW_PATIENTS'
  | 'RUN_SESSIONS'
  | 'GROUP_SESSIONS'
  | 'VIEW_OWN_DATA'
  | 'EXPORT_DATA'
  | 'VIEW_AUDIT_LOGS'

const ROLE_PERMISSIONS: Record<AppRole, Capability[]> = {
  triontotte_admin: [
    'MANAGE_LICENSE',
    'MANAGE_ORG',
    'MANAGE_PATIENTS',
    'VIEW_PATIENTS',
    'RUN_SESSIONS',
    'GROUP_SESSIONS',
    'VIEW_OWN_DATA',
    'EXPORT_DATA',
    'VIEW_AUDIT_LOGS',
  ],

  org_admin: [
    'MANAGE_ORG',
    'MANAGE_PATIENTS',
    'VIEW_PATIENTS',
    'RUN_SESSIONS',
    'GROUP_SESSIONS',
    'VIEW_OWN_DATA',
    'EXPORT_DATA',
  ],

  clinician: [
    'MANAGE_PATIENTS',
    'VIEW_PATIENTS',
    'RUN_SESSIONS',
    'VIEW_OWN_DATA',
  ],

  coach: [
    'VIEW_PATIENTS',
    'RUN_SESSIONS',
    'GROUP_SESSIONS',
    'VIEW_OWN_DATA',
  ],

  athlete: [
    'VIEW_OWN_DATA',
  ],

  read_only: [
    'VIEW_PATIENTS',
  ],
}

export async function hasCapability(
  capability: Capability
): Promise<boolean> {
  const license = await getLicense()

  if (!license || !license.roles?.length) {
    return false
  }

  for (const role of license.roles as AppRole[]) {
    if (ROLE_PERMISSIONS[role]?.includes(capability)) {
      return true
    }
  }

  await logAudit('ROLE_ACCESS_DENIED', 'warning', {
    capability,
    roles: license.roles,
  })

  return false
}
