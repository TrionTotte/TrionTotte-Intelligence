import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const body = await req.json()

  /**
   * Expected payload:
   * patientId, intent, context, limb, protocol, aiUsed, aiModified
   */

  // TODO: insert into DB
  const sessionId = crypto.randomUUID()

  // TODO: insert audit log → SESSION_CREATED

  return NextResponse.json({ sessionId })
}
