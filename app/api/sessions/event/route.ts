import { NextResponse } from 'next/server'
import { createSession } from '../../../lib/sessions/sessionStore'

export async function POST(req: Request) {
  const body = await req.json()

  const session = await createSession({
    patientId: body.patientId ?? 'test-patient',
    organisationId: body.organisationId ?? 'test-org',
    createdByUserId: body.userId ?? 'test-user',
    mode: body.mode ?? 'rehab',
  })

  return NextResponse.json(session)
}
