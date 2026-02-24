import { NextResponse } from 'next/server'
import { getSessionsByPatient } from '../../../lib/sessions/sessionStore'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const patientId = searchParams.get('patientId')

  if (!patientId) {
    return NextResponse.json([], { status: 400 })
  }

  const sessions = await getSessionsByPatient(patientId)
  return NextResponse.json(sessions)
}
