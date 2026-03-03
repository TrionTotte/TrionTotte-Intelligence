import { getDb, STORES } from '../db/db'
import { supabase } from '../cloud/supabaseClient'
import { getOrgId } from '../cloud/getOrgId'

const STORE = STORES.TEAMS

export type Team = {
  id: string
  name: string
  sport?: string | null
  category?: string | null
  logo?: string | null
  createdAt?: number
  orgId: string
  maxDevices?: number
}

/* ===============================
   STORE API
=============================== */

export const teamStore = {
  /* ================= LIST ================= */
  async list(): Promise<Team[]> {
    const db = await getDb()
    const orgId = await getOrgId()
    const all = await db.getAll(STORE)

    return all.filter((t: Team) => {
      if (!t.orgId) return true // allow legacy teams
      return t.orgId === orgId
    })
  },

  /* ================= GET ================= */
  async get(id?: string): Promise<Team | null> {
    if (!id) return null

    const db = await getDb()
    const team = await db.get(STORE, id)
    const orgId = await getOrgId()

    if (!team) return null
    if (!team.orgId) return team
    if (team.orgId !== orgId) return null

    return team
  },

  /* ================= CREATE ================= */
  async create(input: Omit<Team, 'id' | 'createdAt' | 'orgId'>): Promise<Team> {
    const db = await getDb()
    const orgId = await getOrgId()

    if (!orgId) {
      throw new Error('No orgId found. Activation may be incomplete.')
    }

    const team: Team = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      orgId,
      ...input,
    }

    // 1️⃣ Save locally (offline-first)
    await db.put(STORE, team)

    // 2️⃣ Cloud sync (same pattern as athleteStore)
    try {
      await supabase.from('teams').upsert({
        id: team.id,
        name: team.name,
        sport: team.sport || null,
        category: team.category || null,
        logo: team.logo || null,
        org_id: orgId,
        created_at: team.createdAt
      })
    } catch (e) {
      console.log('Cloud team sync skipped')
    }

    return team
  },

  /* ================= UPDATE ================= */
  async update(id: string, updates: Partial<Team>): Promise<Team | null> {
    if (!id) return null

    const db = await getDb()
    const existing = await db.get(STORE, id)
    const orgId = getOrgId()

    if (!existing) return null
    if (existing.orgId && existing.orgId !== orgId) return null

    const updated: Team = {
      ...existing,
      ...updates,
      orgId: existing.orgId || orgId,
    }

    await db.put(STORE, updated)
    return updated
  },

  /* ================= REMOVE ================= */
  async remove(id: string): Promise<void> {
    if (!id) return

    const db = await getDb()
    const existing = await db.get(STORE, id)
    const orgId = await getOrgId()

    if (!existing) return
    if (existing.orgId && existing.orgId !== orgId) return

    await db.delete(STORE, id)
  }
}
