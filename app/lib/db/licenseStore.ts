import { getDb, STORES } from './db'

export type StoredLicense = {
key: string
expiresAt: number
allowedDevices: string[]
}

/* ===============================
SAVE LICENSE (called after activation)
=============================== */
export async function saveLicense(data: StoredLicense) {
const db = await getDb()

await db.put(STORES.LICENSE, {
id: 'license',
...data,
createdAt: Date.now(),
})
}

/* ===============================
GET LICENSE (used by validator)
=============================== */
export async function getLicense(): Promise<StoredLicense | null> {
const db = await getDb()
const data = await db.get(STORES.LICENSE, 'license')

if (!data) return null

return {
key: data.key,
expiresAt: data.expiresAt,
allowedDevices: data.allowedDevices || [],
}
}

/* ===============================
CLEAR LICENSE (logout/reset)
=============================== */
export async function clearLicense() {
const db = await getDb()
await db.delete(STORES.LICENSE, 'license')
}
