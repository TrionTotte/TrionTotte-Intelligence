import { getDb, STORES } from '../db/db'

const STORE = STORES.ORG

type OrgSettings = {
  id: string
  mode: 'clinic' | 'club'
  createdAt: number
}

export const orgStore = {
  async setMode(mode: 'clinic' | 'club') {
    const db = await getDb()

    const data: OrgSettings = {
      id: 'main',
      mode,
      createdAt: Date.now(),
    }

    await db.put(STORE, data)
  },

  async getMode(): Promise<'clinic' | 'club' | null> {
    try {
      const db = await getDb()
      const data = await db.get(STORE, 'main')
      return data?.mode ?? null
    } catch {
      return null
    }
  },
}
