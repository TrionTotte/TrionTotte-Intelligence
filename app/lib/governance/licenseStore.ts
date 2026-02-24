// app/lib/governance/licenseStore.ts

export type License = {
  orgId: string
  expiresAt: number
  roles: string[]
  maxDevices: number
  allowedDevices: string[]
  activatedAt: number
  demo?: boolean
}

const KEY = 'triontotte_license'

export async function saveLicense(license: License) {
  localStorage.setItem(KEY, JSON.stringify(license))
}

export async function getLicense(): Promise<License | null> {
  const raw = localStorage.getItem(KEY)
  return raw ? JSON.parse(raw) : null
}

export async function clearLicense() {
  localStorage.removeItem(KEY)
}
