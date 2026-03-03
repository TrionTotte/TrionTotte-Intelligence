import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/* =====================================================
   GET
===================================================== */

export async function GET() {
  try {

    const { data: orgs, error: orgErr } =
      await supabaseAdmin
        .from('orgs')
        .select('*')
        .order('created_at', { ascending: false })

    if (orgErr) throw orgErr

    const { data: profiles, error: profErr } =
      await supabaseAdmin
        .from('profiles')
        .select('*')

    if (profErr) throw profErr

    const { data: devices, error: devErr } =
      await supabaseAdmin
        .from('devices')
        .select('*')

    if (devErr) throw devErr

    return NextResponse.json({
      success: true,
      orgs: orgs ?? [],
      profiles: profiles ?? [],
      devices: devices ?? []
    })

  } catch (e: any) {
    console.error('GET ERROR:', e)
    return NextResponse.json(
      { success: false, error: e.message },
      { status: 500 }
    )
  }
}

/* =====================================================
   POST
===================================================== */

export async function POST(req: Request) {

  try {

    const body = await req.json()
    const { action } = body

    /* ================= CREATE ORG ================= */

    if (action === 'create_org') {

      const { orgName, adminEmail, licenseMonths } = body

      if (!orgName || !adminEmail)
        throw new Error('Missing fields')

      const expires = new Date()
      expires.setMonth(
        expires.getMonth() + (licenseMonths || 12)
      )

      const part = () =>
        Math.random()
          .toString(36)
          .substring(2, 7)
          .toUpperCase()

      const licenseKey = `TT-${part()}-${part()}`

      const { error: licenseError } =
        await supabaseAdmin
          .from('licenses')
          .insert({
            key: licenseKey,
            club_name: orgName,
            expires_at: expires.toISOString(),
            status: 'active',
            max_devices: 5,
            allowed_devices: []
          })

      if (licenseError) throw licenseError

      const { data: org, error: orgError } =
        await supabaseAdmin
          .from('orgs')
          .insert({
            name: orgName,
            license_key: licenseKey,
            expires_at: expires.toISOString(),
            status: 'active'
          })
          .select()
          .single()

      if (orgError) throw orgError

      return NextResponse.json({
        success: true,
        orgId: org.id,
        licenseKey
      })
    }

    /* ================= CREATE STAFF ================= */

    if (action === 'create_staff') {

      const { email, orgId, role } = body

      if (!email || !orgId)
        throw new Error('Missing fields')

      const tempPassword =
        Math.random().toString(36).slice(-8) + 'A1!'

      /* Create Auth User */

      const { data, error } =
        await supabaseAdmin.auth.admin.createUser({
          email,
          password: tempPassword,
          email_confirm: true
        })

      if (error || !data.user)
        throw error || new Error('User creation failed')

      /* Insert Profile */

      const { error: profileError } =
        await supabaseAdmin
          .from('profiles')
          .upsert({
            id: data.user.id,
            email,
            role: role || 'staff',
            org_id: orgId,
            approved: false,
        
            must_change_password: true
          })

      if (profileError) {
        console.error('PROFILE INSERT ERROR:', profileError)
        throw profileError
      }

      return NextResponse.json({
        success: true,
        tempPassword
      })
    }

    throw new Error('Invalid POST action')

  } catch (e: any) {

    console.error('POST ERROR:', e)

    return NextResponse.json(
      { success: false, error: e.message },
      { status: 500 }
    )
  }
}

/* =====================================================
   PATCH
===================================================== */

export async function PATCH(req: Request) {

  try {

    const body = await req.json()
    const { action } = body

    if (action === 'extend_license') {

      const { orgId, months } = body

      const { data: org, error } =
        await supabaseAdmin
          .from('orgs')
          .select('expires_at')
          .eq('id', orgId)
          .single()

      if (error || !org)
        throw new Error('Org not found')

      const newDate = new Date(org.expires_at)
      newDate.setMonth(newDate.getMonth() + months)

      await supabaseAdmin
        .from('orgs')
        .update({
          expires_at: newDate.toISOString()
        })
        .eq('id', orgId)

      return NextResponse.json({ success: true })
    }

    if (action === 'approve_user') {

      await supabaseAdmin
        .from('profiles')
        .update({
          approved: true,
          status: 'active'
        })
        .eq('id', body.userId)

      return NextResponse.json({ success: true })
    }

    if (action === 'toggle_role') {

      const newRole =
        body.currentRole === 'admin'
          ? 'staff'
          : 'admin'

      await supabaseAdmin
        .from('profiles')
        .update({ role: newRole })
        .eq('id', body.userId)

      return NextResponse.json({ success: true })
    }

    if (action === 'approve_device') {

      await supabaseAdmin
        .from('devices')
        .update({ approved: true })
        .eq('device_id', body.deviceId)

      return NextResponse.json({ success: true })
    }

    if (action === 'revoke_device') {

      await supabaseAdmin
        .from('devices')
        .update({ approved: false })
        .eq('device_id', body.deviceId)

      return NextResponse.json({ success: true })
    }

    if (action === 'rename_device') {

      await supabaseAdmin
        .from('devices')
        .update({
          device_name: body.name
        })
        .eq('device_id', body.deviceId)

      return NextResponse.json({ success: true })
    }

    throw new Error('Invalid PATCH action')

  } catch (e: any) {

    console.error('PATCH ERROR:', e)

    return NextResponse.json(
      { success: false, error: e.message },
      { status: 500 }
    )
  }
}

/* =====================================================
   DELETE
===================================================== */

export async function DELETE(req: Request) {

  try {

    const { deviceId } = await req.json()

    await supabaseAdmin
      .from('devices')
      .delete()
      .eq('device_id', deviceId)

    return NextResponse.json({ success: true })

  } catch (e: any) {

    console.error('DELETE ERROR:', e)

    return NextResponse.json(
      { success: false, error: e.message },
      { status: 500 }
    )
  }
}