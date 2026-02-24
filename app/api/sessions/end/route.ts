import { NextResponse } from 'next/server'
import { endSession } from '../../../lib/sessions/sessionStore'

export async function POST(req: Request) {
  const body = await req.json()

  await endSession({
    sessionId: body.sessionId,
    status: 'completed',
    summaryNotes: body.summaryNotes ?? '',
  })

  return NextResponse.json({ ok: true })
}
