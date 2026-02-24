import { NextRequest, NextResponse } from 'next/server'
import { hasCapability } from '../../../lib/governance/roleGuard'
import { logAudit } from '../../../lib/governance/auditLog'
import { patientStore } from '../../../lib/db/patientStore'

/* =====================================================
   GET /api/patients/[id]
   → Fetch single patient
   Capability: VIEW_PATIENTS
   ===================================================== */
export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const allowed = await hasCapability('VIEW_PATIENTS')
  if (!allowed) {
    await logAudit('API_ACCESS_DENIED', 'warning', {
      action: 'GET_PATIENT',
    })
    return NextResponse.json({ error: 'Not authorised' }, { status: 403 })
  }

  const { id } = await context.params

  if (!id) {
    return NextResponse.json(
      { error: 'Patient ID is required' },
      { status: 400 }
    )
  }

  try {
    const patient = await patientStore.get(id)

    if (!patient) {
      return NextResponse.json(
        { error: 'Patient not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(patient)
  } catch (error) {
    console.error('GET PATIENT ERROR:', error)
    return NextResponse.json(
      { error: 'Failed to load patient' },
      { status: 500 }
    )
  }
}

/* =====================================================
   PATCH /api/patients/[id]
   → Update patient
   Capability: MANAGE_PATIENTS
   ===================================================== */
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const allowed = await hasCapability('MANAGE_PATIENTS')
  if (!allowed) {
    await logAudit('API_ACCESS_DENIED', 'critical', {
      action: 'UPDATE_PATIENT',
    })
    return NextResponse.json({ error: 'Not authorised' }, { status: 403 })
  }

  const { id } = await context.params

  if (!id) {
    return NextResponse.json(
      { error: 'Patient ID is required' },
      { status: 400 }
    )
  }

  try {
    const body = await req.json()

    const updated = await patientStore.update(id, {
      fullName: body.fullName,
      sex: body.sex ?? null,
      primaryGoal: body.primaryGoal ?? null,
      dominantLimb: body.dominantLimb ?? null,
      notes: body.notes ?? null,
    })

    if (!updated) {
      return NextResponse.json(
        { error: 'Patient not found' },
        { status: 404 }
      )
    }

    await logAudit('PATIENT_UPDATED', 'info', {
      patientId: id,
      fields: Object.keys(body),
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('UPDATE PATIENT ERROR:', error)
    return NextResponse.json(
      { error: 'Failed to update patient' },
      { status: 500 }
    )
  }
}
