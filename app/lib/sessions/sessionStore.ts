type Session = {
  id: string
  patientId: string
  organisationId: string
  createdByUserId: string
  mode: 'rehab' | 'training'
  startedAt: string
  endedAt?: string
  status: 'active' | 'completed' | 'terminated'
  summaryNotes?: string
}

type SessionEvent = {
  id: string
  sessionId: string
  timestamp: string
  type: string
  payload: any
}

const sessions: Session[] = []
const events: SessionEvent[] = []

export async function createSession(input: {
  patientId: string
  organisationId: string
  createdByUserId: string
  mode: 'rehab' | 'training'
}) {
  const session: Session = {
    id: crypto.randomUUID(),
    patientId: input.patientId,
    organisationId: input.organisationId,
    createdByUserId: input.createdByUserId,
    mode: input.mode,
    startedAt: new Date().toISOString(),
    status: 'active',
  }

  sessions.push(session)

  events.push({
    id: crypto.randomUUID(),
    sessionId: session.id,
    timestamp: new Date().toISOString(),
    type: 'SESSION_STARTED',
    payload: {},
  })

  return session
}

export async function appendSessionEvent(input: {
  sessionId: string
  type: string
  payload: any
}) {
  events.push({
    id: crypto.randomUUID(),
    sessionId: input.sessionId,
    timestamp: new Date().toISOString(),
    type: input.type,
    payload: input.payload,
  })
}

export async function endSession(input: {
  sessionId: string
  status: 'completed' | 'terminated'
  summaryNotes?: string
}) {
  const session = sessions.find(s => s.id === input.sessionId)
  if (!session) return

  session.status = input.status
  session.endedAt = new Date().toISOString()
  session.summaryNotes = input.summaryNotes

  events.push({
    id: crypto.randomUUID(),
    sessionId: session.id,
    timestamp: new Date().toISOString(),
    type: 'SESSION_ENDED',
    payload: {
      status: input.status,
    },
  })
}
export async function getSessionsByPatient(patientId: string) {
  return sessions.filter(s => s.patientId === patientId)
}
