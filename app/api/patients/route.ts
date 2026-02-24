import { NextResponse } from 'next/server'
import { patientStore } from '../../lib/db/patientStore'
import { hasCapability } from '../../lib/governance/roleGuard'
import { logAudit } from '../../lib/governance/auditLog'

/* =====================================================
   GET /api/patients
   → List patients
   Capability: VIEW_PATIENTS
   ===================================================== */
export async function GET() {
  const allowed = await hasCapability('VIEW_PATIENTS')
  if (!allowed) {
    await logAudit('API_ACCESS_DENIED', 'warning', {
      action: 'LIST_PATIENTS',
    })
    return NextResponse.json(
      { error: 'Not authorised' },
      { status: 403 }
    )
  }

  try {
    const patients = await patientStore.list()
    return NextResponse.json(patients)
  } catch (error) {
    console.error('LIST PATIENTS ERROR:', error)
    return NextResponse.json(
      { error: 'Failed to load patients' },
      { status: 500 }
    )
  }
}

/* =====================================================
   POST /api/patients
   → Create patient
   Capability: MANAGE_PATIENTS
   ===================================================== */
export async function POST(req: Request) {
  const allowed = await hasCapability('MANAGE_PATIENTS')
  if (!allowed) {
    await logAudit('API_ACCESS_DENIED', 'critical', {
      action: 'CREATE_PATIENT',
    })
    return NextResponse.json(
      { error: 'Not authorised' },
      { status: 403 }
    )
  }

  try {
    const body = await req.json()

    if (!body.fullName || body.fullName.trim() === '') {
      return NextResponse.json(
        { error: 'fullName is required' },
        { status: 400 }
      )
    }

    const patient = await patientStore.create({
      fullName: body.fullName.trim(),
      sex: body.sex ?? null,
      primaryGoal: body.primaryGoal ?? null,
      dominantLimb: body.dominantLimb ?? null,
      notes: body.notes ?? null,
    })

    await logAudit('PATIENT_CREATED', 'info', {
      patientId: patient.id,
    })

    return NextResponse.json(patient, { status: 201 })
  } catch (error) {
    console.error('CREATE PATIENT ERROR:', error)
    return NextResponse.json(
      { error: 'Failed to create patient' },
      { status: 500 }
    )
  }
}
