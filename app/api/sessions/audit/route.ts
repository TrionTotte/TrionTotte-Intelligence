import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const { sessionId, eventType, payload } = await req.json()

  // TODO: insert audit log

  return NextResponse.json({ success: true })
}
