import { NextResponse } from 'next/server'
import { runSafetyChecks } from '../../../lib/safety/engine'

export async function POST(req: Request) {
  const body = await req.json()

  const alerts = runSafetyChecks({
    patientLOP: body.patientLOP,
    workingPressure: body.workingPressure,
    pressurePercent: body.pressurePercent,
    limb: body.limb,
    mode: body.mode,
    sessionMinutes: body.sessionMinutes,
    contraindications: body.contraindications ?? [],
  })

  return NextResponse.json({ alerts })
}
