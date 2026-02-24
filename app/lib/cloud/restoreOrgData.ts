import { supabase } from './supabaseClient'
import { getOrgId } from './getOrgId'
import { getDb, STORES } from '../db/db'

export async function restoreOrgData() {
  const orgId = getOrgId()
  if (!orgId) return

  const db = await getDb()

  try {
    // =============================
    // RESTORE ATHLETES
    // =============================
    const { data: athletes } = await supabase
      .from('athletes')
      .select('*')
      .eq('org_id', orgId)

    if (athletes?.length) {
      for (const row of athletes) {
        if (!row.data) continue

        await db.put(STORES.ATHLETES, row.data)
      }
    }

    // =============================
    // RESTORE SESSIONS
    // =============================
    const { data: sessions } = await supabase
      .from('sessions')
      .select('*')
      .eq('org_id', orgId)

    if (sessions?.length) {
      for (const row of sessions) {
        const session = row.data
        const athleteId = row.athlete_id

        if (!session || !athleteId) continue

        const athlete = await db.get(STORES.ATHLETES, athleteId)
        if (!athlete) continue

        const updated = {
          ...athlete,
          sessions: [...(athlete.sessions || []), session]
        }

        await db.put(STORES.ATHLETES, updated)
      }
    }

    console.log('Cloud restore complete')
  } catch (e) {
    console.log('Restore failed', e)
  }
}
