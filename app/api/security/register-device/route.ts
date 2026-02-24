import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const { userId, orgId, deviceId } = body

    if (!userId || !orgId || !deviceId) {
      return NextResponse.json(
        { error: 'Missing data' },
        { status: 400 }
      )
    }

    // check existing device
    const { data: existing } =
      await supabaseAdmin
        .from('devices')
        .select('id')
        .eq('device_id', deviceId)
        .eq('user_id', userId)
        .single()

    // already registered → update last seen
    if (existing) {
      await supabaseAdmin
        .from('devices')
        .update({
          last_seen: new Date()
        })
        .eq('id', existing.id)

      return NextResponse.json({ ok: true })
    }

    // new device → create unapproved record
    await supabaseAdmin.from('devices').insert({
      user_id: userId,
      org_id: orgId,
      device_id: deviceId,
      approved: false
    })

    return NextResponse.json({
      pendingApproval: true
    })
  } catch (err) {
    console.error(err)

    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    )
  }
}
