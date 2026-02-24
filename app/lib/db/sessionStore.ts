import { getDb } from './db'

/* Local type replacement (old ../domain removed) */
export type BfrSession = {
  id: string
  patientId: string
  createdAt?: number
  pressurePercent?: number
  pressureMmhg?: number | null
  notes?: string
  exercises?: any[]
  [key: string]: any
}

export const sessionStore = {
  async create(session: BfrSession) {
    const db = await getDb()
    await db.put('sessions', session)
    return session
  },

  async listAll() {
    const db = await getDb()
    return db.getAll('sessions')
  },

  async listByPatient(patientId: string) {
    const db = await getDb()
    return db.getAllFromIndex('sessions', 'by-patient', patientId)
  },

  async get(sessionId: string) {
    const db = await getDb()
    return db.get('sessions', sessionId)
  },

  async remove(sessionId: string) {
    const db = await getDb()
    return db.delete('sessions', sessionId)
  },
}
