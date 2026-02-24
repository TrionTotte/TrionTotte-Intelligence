import { NextResponse } from 'next/server'
import { createSession } from '../../../lib/sessions/sessionStore'

export async function POST(req: Request) {
  const body = await req.json()

  // 🔒 HARD VALIDATION — NO FALLBACKS
  if (!body.patientId) {
    return NextResponse.json(
      { error: 'patientId is required' },
      { status: 400 }
    )
  }

  if (!body.organisationId) {
    return NextResponse.json(
      { error: 'organisationId is required' },
      { status: 400 }
    )
  }

  if (!body.userId) {
    return NextResponse.json(
      { error: 'userId is required' },
      { status: 400 }
    )
  }

  if (!body.mode) {
    return NextResponse.json(
      { error: 'mode is required' },
      { status: 400 }
    )
  }

  const session = await createSession({
    patientId: body.patientId,          // ✅ STRICT
    organisationId: body.organisationId,
    createdByUserId: body.userId,
    mode: body.mode,
  })

  return NextResponse.json(session)
}
