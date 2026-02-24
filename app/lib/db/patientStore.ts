import { getDb, STORES } from '../db/db'
import { logAudit } from '../governance/auditLog'

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

/* ===============================
   ORG CONTEXT
=============================== */

function getOrgId(): string {
  if (typeof window === 'undefined') return ''
  return localStorage.getItem('tt_license_key') || ''
}

/* ===============================
   TYPES
=============================== */

export type Session = {
  id: string
  createdAt: number

  pressurePercent: number
  pressureMmhg: number | null
  focus: string

  exercises: {
    name: string
    sets: number
    reps: number
  }[]

  status?: 'draft' | 'completed'

  rpe?: number
  painDuring?: number
  painAfter?: number
  outcomeNotes?: string
  notes?: string
  sessionType?: string
  date?: number
}

export type Patient = {
  id: string
  fullName: string
  teamId?: string
  type?: 'clinical' | 'athlete'
  age?: number | null
  sex?: string | null

  primaryGoal?: string | null
  notes?: string | null

  affectedLimb?: string | null
  dominantLimb?: string | null
  lop?: number | null

  sport?: string | null
  position?: string | null
  seasonPhase?:
    | 'rehab'
    | 'return_to_play'
    | 'preseason'
    | 'in_season'
    | null

  sessions?: Session[]

  athleteConsent?: {
    accepted: boolean
    acceptedAt: number
    version: string
    deviceId?: string
  }

  adaptiveProfile?: {
    painSensitivity: number
    recoverySpeed: number
    flareRisk: number
    toleranceLevel: number
    sessionsAnalyzed: number
  }

  createdAt: number
  updatedAt: number
  orgId: string
}

/* ===============================
   STORE API (ORG PROTECTED)
=============================== */

export const patientStore = {
  async create(
    input: Partial<Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'orgId'>> & {
      fullName: string
    }
  ): Promise<Patient> {
    const db = await getDb()
    const now = Date.now()
    const orgId = getOrgId()

    const patient: Patient = {
      id: crypto.randomUUID(),
      fullName: input.fullName,

      type: input.type ?? 'clinical',
      age: input.age ?? null,
      sex: input.sex ?? null,

      primaryGoal: input.primaryGoal ?? null,
      notes: input.notes ?? null,

      affectedLimb: input.affectedLimb ?? null,
      dominantLimb: input.dominantLimb ?? null,
      lop: input.lop ?? null,

      sport: input.sport ?? null,
      position: input.position ?? null,
      seasonPhase: input.seasonPhase ?? null,

      sessions: [],
      orgId,

      adaptiveProfile: {
        painSensitivity: 50,
        recoverySpeed: 50,
        flareRisk: 0,
        toleranceLevel: 50,
        sessionsAnalyzed: 0,
      },

      createdAt: now,
      updatedAt: now,
    }

    await db.put(STORES.PATIENTS, patient)

    await logAudit('PATIENT_CREATED', 'Patient created', {
      patientId: patient.id,
      type: patient.type,
      orgId,
    })

    return patient
  },

  async get(id: string): Promise<Patient | null> {
    if (!id) return null

    const db = await getDb()
    const patient = await db.get(STORES.PATIENTS, id)
    const orgId = getOrgId()

    if (!patient || patient.orgId !== orgId) return null
    return patient
  },

  async list(): Promise<Patient[]> {
    const db = await getDb()
    const orgId = getOrgId()
    const all = await db.getAll(STORES.PATIENTS)

    return all.filter((p: Patient) => p.orgId === orgId)
  },
  async listByTeam(teamId: string): Promise<Patient[]> {
  const all = await this.list()

  // If teamId is stored on patient (recommended)
  return all.filter((p: any) => p.teamId === teamId)
},

  async update(id: string, updates: Partial<Patient>) {
    const db = await getDb()
    const existing = await db.get(STORES.PATIENTS, id)
    const orgId = getOrgId()

    if (!existing || existing.orgId !== orgId)
      throw new Error('Patient not found')

    const updated: Patient = {
      ...existing,
      ...updates,
      updatedAt: Date.now(),
    }

    await db.put(STORES.PATIENTS, updated)

    await logAudit('PATIENT_UPDATED', 'Patient updated', {
      patientId: id,
    })

    return updated
  },

  async remove(id: string) {
    const db = await getDb()
    const existing = await db.get(STORES.PATIENTS, id)
    const orgId = getOrgId()

    if (!existing || existing.orgId !== orgId) return

    await db.delete(STORES.PATIENTS, id)

    await logAudit('PATIENT_DELETED', 'Patient deleted', {
      patientId: id,
    })
  },

  async addSession(
    patientId: string,
    session: Omit<Session, 'id' | 'createdAt'>
  ) {
    const db = await getDb()
    const patient = await db.get(STORES.PATIENTS, patientId)
    const orgId = getOrgId()

    if (!patient || patient.orgId !== orgId)
      throw new Error('Patient not found')

    const newSession: Session = {
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      ...session,
    }

    const updatedSessions = [
      ...(patient.sessions ?? []),
      newSession,
    ]

    const profile = patient.adaptiveProfile || {
      painSensitivity: 50,
      recoverySpeed: 50,
      flareRisk: 0,
      toleranceLevel: 50,
      sessionsAnalyzed: 0,
    }

    const sessionsAnalyzed = (profile.sessionsAnalyzed || 0) + 1

    const painAfter = session.painAfter ?? 0
    const rpe = session.rpe ?? 0

    const painSensitivity =
      profile.painSensitivity + (painAfter >= 6 ? 1 : -0.2)

    const recoverySpeed =
      profile.recoverySpeed + (painAfter <= 2 ? 0.4 : -0.3)

    const flareRisk =
      profile.flareRisk + (painAfter >= 7 ? 3 : -0.2)

    const toleranceLevel =
      profile.toleranceLevel +
      (rpe <= 5 && painAfter <= 3 ? 0.5 : -0.3)

    const updatedProfile = {
      painSensitivity: clamp(painSensitivity, 0, 100),
      recoverySpeed: clamp(recoverySpeed, 0, 100),
      flareRisk: clamp(flareRisk, 0, 100),
      toleranceLevel: clamp(toleranceLevel, 20, 80),
      sessionsAnalyzed,
    }

    await db.put(STORES.PATIENTS, {
      ...patient,
      sessions: updatedSessions,
      adaptiveProfile: updatedProfile,
      updatedAt: Date.now(),
    })

    await logAudit('SESSION_CREATED', 'Session added', {
      patientId,
      sessionId: newSession.id,
    })

    return newSession
  },

  async updateSession(
    patientId: string,
    sessionId: string,
    updates: Partial<Session>
  ) {
    const db = await getDb()
    const patient = await db.get(STORES.PATIENTS, patientId)
    const orgId = getOrgId()

    if (!patient || patient.orgId !== orgId)
      throw new Error('Patient not found')

    const updatedSessions = (patient.sessions ?? []).map(
      (s: Session) =>
        s.id === sessionId ? { ...s, ...updates } : s
    )

    await db.put(STORES.PATIENTS, {
      ...patient,
      sessions: updatedSessions,
      updatedAt: Date.now(),
    })

    await logAudit('SESSION_UPDATED', 'Session updated', {
      patientId,
      sessionId,
    })
  },

  async getSession(
    patientId: string,
    sessionId: string
  ): Promise<Session | null> {
    const db = await getDb()
    const patient = await db.get(STORES.PATIENTS, patientId)
    const orgId = getOrgId()

    if (!patient || patient.orgId !== orgId || !patient.sessions)
      return null

    return (
      patient.sessions.find(
        (s: Session) => s.id === sessionId
      ) ?? null
    )
  },
}

/* ===============================
   AI HELPER (ORG SAFE)
=============================== */

export async function getLastSession(
  patientId: string
): Promise<Session | null> {
  const db = await getDb()
  const patient = await db.get(STORES.PATIENTS, patientId)
  const orgId = getOrgId()

  if (!patient || patient.orgId !== orgId || !patient.sessions?.length)
    return null

  return [...patient.sessions].sort(
    (a, b) => b.createdAt - a.createdAt
  )[0]
}
