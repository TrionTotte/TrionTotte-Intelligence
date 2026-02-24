import { getDb } from './db'

type ClinicalContext = {
  personId: string
  [key: string]: any
}

const STORE = 'clinicalContexts'

export const clinicalStore = {
  async upsert(ctx: ClinicalContext) {
    const db = await getDb()

    await db.put(STORE, {
      ...ctx,
      id: ctx.personId,
      updatedAt: Date.now(),
    })

    return ctx
  },

  async getByPerson(personId: string) {
    const db = await getDb()
    return await db.get(STORE, personId)
  },
}
