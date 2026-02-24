import { getLicense } from '../db/licenseStore'

/*
Backup policy layer
Central place to control who can:
- create backups
- restore backups

Later you can extend with:
- license tier
- expiry checks
- cloud sync requirement
- device validation
*/

function isAdmin(): boolean {
  if (typeof window === 'undefined') return false
  return localStorage.getItem('triontotte_role') === 'TRIONTOTTE_ADMIN'
}

export async function canCreateBackup(): Promise<boolean> {
  if (!isAdmin()) return false

  const license = await getLicense()
  if (!license) return false

  if (license.expiresAt && license.expiresAt < Date.now()) {
    return false
  }

  return true
}

export async function canRestoreBackup(): Promise<boolean> {
  if (!isAdmin()) return false

  const license = await getLicense()
  if (!license) return false

  if (license.expiresAt && license.expiresAt < Date.now()) {
    return false
  }

  return true
}
