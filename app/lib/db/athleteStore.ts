import { getDb, STORES } from './db'
import { teamStore } from './teamStore'
import { supabase } from '../cloud/supabaseClient'
import { getOrgId } from '../cloud/getOrgId'

const STORE = STORES.ATHLETES

export const athleteStore = {

/* ================= CREATE ================= */
async create(input: any): Promise<any> {
  const db = await getDb()

  if (!input.teamId) {
    throw new Error('Athlete must belong to a team')
  }

  // Try local team first
let team = await teamStore.get(input.teamId)

// If not found locally, allow creation (team may exist in cloud)
if (!team) {
  console.warn('Team not found locally, allowing cloud-linked creation')
}


  const athlete = {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    sessions: [],
    teamId: input.teamId,

    adaptiveProfile: {
      pressureTolerance: 60,
      fatigueSensitivity: 50,
      painSensitivity: 50,
      recoverySpeed: 50,
      stopRiskScore: 0,
      loadTolerance: 60,
      learningConfidence: 0,
      sessionsAnalyzed: 0
    },

    ...input
  }

  await db.put(STORE, athlete)

  // 🔵 CLOUD BACKUP
  try {
    const orgId = await getOrgId()
    console.log('ORG ID USED FOR INSERT:', orgId)
    const { data: userCheck } = await supabase.auth.getUser()
console.log('INSERT AUTH USER:', userCheck?.user)
    if (!orgId) return athlete

    const { error } = await supabase.from('athletes').upsert({
      id: athlete.id,
      org_id: orgId,
      team_id: athlete.teamId,
      full_name: athlete.fullName,
      sport: athlete.sport || null,
      position: athlete.position || null,
      data: athlete,
      created_at: athlete.createdAt,
      updated_at: athlete.createdAt
    })

    if (error) console.error('Athlete cloud sync failed:', error)
  } catch (e) {
    console.warn('Supabase athlete sync skipped:', e)
  }

  return athlete
},

/* ================= GET (DETAIL PAGE FIX) ================= */
async get(id: string): Promise<any | null> {
  if (!id) return null

  const db = await getDb()

  // 1️⃣ Try local DB first
  let athlete = await db.get(STORE, id)
  if (athlete) return athlete

  // 2️⃣ If missing → fetch from cloud
  try {
    const orgId = await getOrgId()
    if (!orgId) return null

    const { data } = await supabase
      .from('athletes')
      .select('*')
      .eq('org_id', orgId)
      .eq('id', id)
      .single()

    if (data?.data) {
      await db.put(STORE, data.data)
      return data.data
    }
  } catch {
    console.log('Cloud athlete fetch failed')
  }

  return null
},

/* ================= LIST ALL (ROSTER SYNC FIX) ================= */
async list(): Promise<any[]> {
  const db = await getDb()

  // 🔵 Pull all org athletes from cloud
  try {
    const orgId = await getOrgId()
    if (orgId) {
      const { data } = await supabase
        .from('athletes')
        .select('*')
        .eq('org_id', orgId)

      if (data && data.length) {
        for (const row of data) {
          if (row.data) {
            await db.put(STORE, row.data)
          }
        }
      }
    }
  } catch {
    console.log('Cloud roster fetch skipped')
  }

  const all = await db.getAll(STORE)
  return all || []
},

/* ================= LIST BY TEAM (TEAM PAGE SYNC FIX) ================= */
async listByTeam(teamId: string): Promise<any[]> {
  if (!teamId) return []
const { data: authData } = await supabase.auth.getUser()
console.log("AUTH USER:", authData?.user)
  const db = await getDb()

  // Do NOT block if team not locally cached
  await teamStore.get(teamId)

  // 🔵 Pull from cloud
  try {
    const orgId = await getOrgId()
    if (orgId) {
      const { data } = await supabase
        .from('athletes')
        .select('*')
        .eq('org_id', orgId)
        .eq('team_id', teamId)

      if (data && data.length) {
        for (const row of data) {
          if (row.data) {
            await db.put(STORE, row.data)
          }
        }
      }
    }
  } catch {
    console.log('Athlete cloud fetch skipped')
  }

  const all = await db.getAll(STORE)
  return all.filter(a => a.teamId === teamId)
},

/* ================= UPDATE (STABLE EDIT FIX) ================= */
async update(id: string, updates: any): Promise<any | null> {
  if (!id) return null  

  const db = await getDb()

  // Always get existing from local DB first
  let existing = await db.get(STORE, id)

  // If not in local DB, fetch from cloud
  if (!existing) {
    try {
      const orgId = await getOrgId()
      if (!orgId) return null

      const { data } = await supabase
        .from('athletes')
        .select('*')
        .eq('org_id', orgId)
        .eq('id', id)
        .single()

      if (data?.data) {
        existing = data.data
        await db.put(STORE, existing)
      }
    } catch {
      console.log('Update fallback fetch failed')
    }
  }

  if (!existing) return null

const history = (existing.performanceHistory || []).filter(h => h?.date)

const incomingProfile = updates.performanceProfile

let newHistory = history
let newProfile = existing.performanceProfile || null

// Only create snapshot if coach actually changed baseline values
if (incomingProfile) {
  const prev = existing.performanceProfile || {}

  const changed =
    prev.rhr !== incomingProfile.rhr ||
    prev.hrv !== incomingProfile.hrv ||
    prev.vo2max !== incomingProfile.vo2max ||
    prev.sprintSpeed !== incomingProfile.sprintSpeed ||
    prev.acceleration !== incomingProfile.acceleration ||
    prev.totalDistanceWeekly !== incomingProfile.totalDistanceWeekly

  if (changed) {
    newHistory = [
      ...history,
      {
        ...incomingProfile,
        date: Date.now()
      }
    ]
  }

  newProfile = incomingProfile
}

const updated = {
  ...existing,
  ...updates,

  photoBase64:
    updates.photoBase64 ??
    existing.photoBase64 ??
    null,

  updatedAt: Date.now(),

  performanceProfile: newProfile,
  performanceHistory: newHistory
}




  // Save locally FIRST
  await db.put(STORE, updated)

  // Push to cloud
  try {
    const orgId = await getOrgId()
    if (!orgId) return updated

    await supabase.from('athletes').upsert({
  id: updated.id,
  org_id: orgId,
  team_id: updated.teamId,
  full_name: updated.fullName,
  sport: updated.sport || null,
  position: updated.position || null,
  data: updated,
  created_at: existing.createdAt,   // ← ADD THIS
  updated_at: updated.updatedAt
})

  } catch {
    console.log('Cloud update skipped')
  }

  return updated
}
,



/* ================= ADD SESSION ================= */
async addSession(athleteId: string, session: any): Promise<any | undefined> {
  if (!athleteId) return

  const db = await getDb()
  const athlete = await db.get(STORE, athleteId)
  if (!athlete) return
  if (!athlete.teamId) return

  const team = await teamStore.get(athlete.teamId)
if (!team) {
  console.warn('Team not found locally, allowing session save')
}


  const newSession = {
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    ...session
  }

  const profile = athlete.adaptiveProfile || {
    pressureTolerance: 60,
    fatigueSensitivity: 50,
    painSensitivity: 50,
    recoverySpeed: 50,
    stopRiskScore: 0,
    loadTolerance: 60,
    learningConfidence: 0,
    sessionsAnalyzed: 0
  }

  const sessionsAnalyzed = (profile.sessionsAnalyzed || 0) + 1

  const pain = session.pain ?? 0
  const rpe = session.rpe ?? 0
  const pressure = session.pressure ?? 60
  const stopped = session.stopped === true

  const noteText = (session.notes || '').toLowerCase()
  const reasonText = (session.stopReason || '').toLowerCase()

  let aiPainBoost = 0
  let aiRiskBoost = 0
  let aiToleranceBoost = 0
  let aiRecoveryBoost = 0
  let aiFatigueBoost = 0

  if (!stopped && pain <= 2 && rpe <= 6) aiToleranceBoost += 1
  if (noteText.includes('numb') || reasonText.includes('numb')) aiRiskBoost += 4
  if (noteText.includes('dizzy') || reasonText.includes('dizzy')) aiRiskBoost += 3
  if (noteText.includes('pain increased')) { aiPainBoost += 2; aiToleranceBoost -= 2 }
  if (noteText.includes('cramp')) aiRiskBoost += 2
  if (noteText.includes('good tolerance') || noteText.includes('felt strong')) aiToleranceBoost += 2
  if (noteText.includes('easy') || noteText.includes('comfortable')) aiToleranceBoost += 1
  if (noteText.includes('recovered fast') || noteText.includes('quick recovery')) aiRecoveryBoost += 2
  if (noteText.includes('slow recovery') || noteText.includes('sore next day')) aiRecoveryBoost -= 2
  if (noteText.includes('very tired') || noteText.includes('exhausted')) aiFatigueBoost += 2
  if (noteText.includes('low fatigue') || noteText.includes('felt fresh')) aiFatigueBoost -= 1

  const updatedProfile = {
    pressureTolerance: clamp(profile.pressureTolerance + (pain <= 3 ? 0.5 : -0.7) + aiToleranceBoost, 40, 80),
    fatigueSensitivity: clamp(profile.fatigueSensitivity + (rpe >= 8 ? 1 : -0.3) + aiFatigueBoost, 0, 100),
    painSensitivity: clamp(profile.painSensitivity + (pain >= 6 ? 1 : -0.2) + aiPainBoost, 0, 100),
    stopRiskScore: clamp(profile.stopRiskScore + (stopped ? 4 : -0.2) + aiRiskBoost, 0, 100),
    loadTolerance: clamp(profile.loadTolerance + (pressure > 65 && pain <= 3 && rpe <= 6 ? 0.6 : -0.3), 40, 90),
    recoverySpeed: clamp(profile.recoverySpeed + (pain <= 2 ? 0.4 : -0.3) + aiRecoveryBoost, 0, 100),
    learningConfidence: Math.min(100, sessionsAnalyzed * 2),
    sessionsAnalyzed
  }

  await db.put(STORE, {
    ...athlete,
    adaptiveProfile: updatedProfile,
    sessions: [...(athlete.sessions || []), newSession],
    updatedAt: Date.now(),
  })

  try {
    const orgId = await getOrgId()
    if (!orgId) return newSession

    await supabase.from('sessions').insert({
      id: newSession.id,
      org_id: orgId,
      athlete_id: athleteId,
      data: newSession,
      created_at: newSession.createdAt
    })
  } catch {
    console.log('Cloud session sync skipped')
  }

  return newSession
},

/* ================= GET SESSIONS ================= */
async getSessions(athleteId: string): Promise<any[]> {
  if (!athleteId) return []

  const db = await getDb()
  const athlete = await db.get(STORE, athleteId)
  if (!athlete) return []

  const team = await teamStore.get(athlete.teamId)
  if (!team) return []

  return athlete.sessions || []
}

}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}
