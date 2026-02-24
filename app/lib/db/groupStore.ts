import { getDb } from './db'

/* Minimal local types (old ../domain was removed) */
export type TrainingGroup = {
  id: string
  name: string
  createdAt?: number
  [key: string]: any
}

export type GroupMember = {
  id: string
  groupId: string
  memberId: string
  role?: string
  [key: string]: any
}

export const groupStore = {
  async create(group: TrainingGroup) {
    const db = await getDb()
    await db.put('trainingGroups', group)
    return group
  },

  async addMember(member: GroupMember) {
    const db = await getDb()
    await db.put('groupMembers', member)
  },

  async getMembers(groupId: string) {
    const db = await getDb()
    return db.getAllFromIndex('groupMembers', 'by-group', groupId)
  },
}
