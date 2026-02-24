import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/* ================= LICENSE KEY ================= */
function generateKey() {
  const a = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()

  const b = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase()

  return `TT-${a}-${b}`
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const {
      club,
      devices,
      months,
      adminEmail,
      adminPassword,
      requesterId,
    } = body

    if (
      !club ||
      !adminEmail ||
      !adminPassword ||
      !requesterId
    ) {
      return NextResponse.json({
        success: false,
        message: 'Missing fields',
      })
    }

    /* =====================================================
       ✅ TT ADMIN AUTHORITY CHECK
    ===================================================== */

    const { data: requester } =
      await supabase
        .from('profiles')
        .select('role')
        .eq('id', requesterId)
        .single()

    if (!requester || requester.role !== 'tt_admin') {
      return NextResponse.json({
        success: false,
        message: 'Unauthorized',
      })
    }

    /* =====================================================
       ✅ DUPLICATE ADMIN CHECK
    ===================================================== */

    const { data: existingUsers } =
      await supabase.auth.admin.listUsers()

    const users =
      existingUsers?.users ?? []

    const exists = users.find(
      (u: { email?: string | null }) =>
        typeof u.email === 'string' &&
        u.email.toLowerCase() ===
          adminEmail.toLowerCase()
    )

    if (exists) {
      return NextResponse.json({
        success: false,
        message: 'Admin already exists',
      })
    }

    /* =====================================================
       ✅ CREATE ORGANISATION
    ===================================================== */

    const { data: org, error: orgError } =
      await supabase
        .from('orgs')
        .insert({ name: club })
        .select()
        .single()

    if (orgError || !org) {
      throw new Error('Org creation failed')
    }

    const key = generateKey()

    const expiry = new Date()
    expiry.setMonth(
      expiry.getMonth() + Number(months)
    )

    /* =====================================================
       ✅ CREATE LICENSE
    ===================================================== */

    const { error: licenseError } =
      await supabase.from('licenses').insert({
        key,
        org_id: org.id,
        club_name: club,
        expires_at: expiry.toISOString(),
        max_devices: devices,
        allowed_devices: [],
        status: 'active',
      })

    if (licenseError) {
      throw new Error('License creation failed')
    }

    /* =====================================================
       ✅ CREATE ADMIN USER
    ===================================================== */

    const {
      data: userRes,
      error: userError,
    } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
    })

    if (userError || !userRes.user) {
      throw new Error(
        'Admin user creation failed'
      )
    }

    /* =====================================================
       ✅ CREATE PROFILE
    ===================================================== */

    const { error: profileError } =
      await supabase.from('profiles').insert({
        id: userRes.user.id,
        org_id: org.id,
        role: 'org_admin',
        org_license_key: key,
        must_reset_password: true,
      })

    if (profileError) {
      throw new Error(
        'Profile creation failed'
      )
    }

    /* =====================================================
       ✅ SUCCESS
    ===================================================== */

    return NextResponse.json({
      success: true,
      key,
    })
  } catch (e: any) {
    console.error('TT ADMIN ERROR:', e)

    return NextResponse.json({
      success: false,
      message:
        e?.message ||
        'Server error',
    })
  }
}