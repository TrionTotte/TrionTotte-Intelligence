import { NextResponse } from 'next/server'
import { suggestNextSession } from '../../../lib/ai/nextSessionEngine'

export async function POST(req: Request) {
  const body = await req.json()

  const suggestion = suggestNextSession({
    mode: body.mode,
    lop: body.lop,
    pressurePercent: body.pressurePercent,
    exercises: body.exercises,
    physioNotes: body.physioNotes ?? '',
  })

  return NextResponse.json(suggestion)
}
