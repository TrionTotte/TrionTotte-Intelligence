import { getDb, STORES } from './db'

const KEY = 'team_policies'

export type TeamPolicy = {
  teamId: string
  allowSharing?: boolean
  retentionDays?: number
  notes?: string
}

export const teamPolicyStore = {
  async list(): Promise<TeamPolicy[]> {
    const db = await getDb()
    const data = await db.get(STORES.LICENSE, KEY)
    return data?.value ?? []
  },

  async get(teamId: string): Promise<TeamPolicy | undefined> {
    const all = await this.list()
    return all.find(p => p.teamId === teamId)
  },

  async upsert(policy: TeamPolicy) {
    const db = await getDb()

    const existing = await db.get(STORES.LICENSE, KEY)
    const all: TeamPolicy[] = existing?.value ?? []

    const updated = [
      ...all.filter(p => p.teamId !== policy.teamId),
      policy,
    ]

    await db.put(STORES.LICENSE, {
      id: KEY,
      value: updated,
      updatedAt: Date.now(),
    })
  },
}
