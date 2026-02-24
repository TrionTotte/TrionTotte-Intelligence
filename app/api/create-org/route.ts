import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

/* ================= ADMIN CLIENT ================= */

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/* ================= LICENSE KEY ================= */

function generateKey() {
  const a = Math.random().toString(36).substring(2, 8).toUpperCase()
  const b = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `TT-${a}-${b}`
}

/* ================= POST ================= */

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const {
      club,
      devices,
      months,
      adminEmail,
      adminPassword
    } = body

    if (!club || !adminEmail || !adminPassword) {
      return NextResponse.json(
        { error: 'Missing fields' },
        { status: 400 }
      )
    }

    const licenseKey = generateKey()

    const expiry = new Date()
    expiry.setMonth(expiry.getMonth() + months)

    /* ---------- CREATE ORG ---------- */

   const { data: org, error: orgError } =
  await supabaseAdmin
    .from('orgs')
    .insert({
      name: club,
      license_key: licenseKey
    })
    .select()
    .single()

    if (orgError || !org)
      throw orgError

    /* ---------- CREATE LICENSE ---------- */

    const { error: licenseError } =
      await supabaseAdmin
        .from('licenses')
        .insert({
          key: licenseKey,
          org_id: org.id,
          club_name: club,
          expires_at: expiry.toISOString(),
          max_devices: devices,
          allowed_devices: [],
          status: 'active'
        })

    if (licenseError)
      throw licenseError

    /* ---------- CREATE AUTH USER ---------- */

    const { data: userRes, error: userError } =
      await supabaseAdmin.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true
      })

    if (userError || !userRes.user)
      throw userError

    /* ---------- CREATE PROFILE ---------- */

    const { error: profileError } =
      await supabaseAdmin
        .from('profiles')
        .insert({
          id: userRes.user.id,
          org_id: org.id,
          role: 'org_admin',
          org_license_key: licenseKey
        })

    if (profileError)
      throw profileError

    return NextResponse.json({
      success: true,
      license: licenseKey
    })

  } catch (err: any) {
    console.error(err)

    return NextResponse.json(
      { error: err?.message || 'Server error' },
      { status: 500 }
    )
  }
}