import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

/* ================= CLIENTS ================= */

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const supabaseAnon = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

/* ================= POST ================= */

export async function POST(req: Request) {

  try {

    /* ========= AUTH ========= */

    const authHeader = req.headers.get('authorization')

    if (!authHeader)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const token = authHeader.replace('Bearer ', '')

    const {
      data: { user },
      error: userError,
    } = await supabaseAnon.auth.getUser(token)

    if (userError || !user)
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 })


    /* ========= BODY ========= */

    const { email, fullName, role, orgId } = await req.json()

    if (!email || !fullName || !role || !orgId)
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })


    /* ========= VERIFY ADMIN ========= */

    const { data: adminProfile } =
      await supabaseAdmin
        .from('profiles')
        .select('role, org_id')
        .eq('id', user.id)
        .single()

    if (
      !adminProfile ||
      adminProfile.role !== 'org_admin' ||
      adminProfile.org_id !== orgId
    ) {
      return NextResponse.json(
        { error: 'Admin permission required' },
        { status: 403 }
      )
    }


    /* ========= LICENSE ========= */

    const { data: orgProfile } =
      await supabaseAdmin
        .from('profiles')
        .select('org_license_key')
        .eq('org_id', orgId)
        .eq('role', 'org_admin')
        .maybeSingle()

    if (!orgProfile)
      return NextResponse.json(
        { error: 'License not found' },
        { status: 400 }
      )

    const licenseKey = orgProfile.org_license_key


    /* ========= CREATE AUTH USER ========= */

    let userId: string

    const { data: authData, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password: crypto.randomUUID(),
        email_confirm: true,
      })

    if (createError) {

      if (createError.code === 'email_exists') {

        const { data } =
          await supabaseAdmin.auth.admin.listUsers()

        const existing =
          data?.users?.find(
            (u: any) => u.email === email
          )

        if (!existing)
          throw new Error('Existing user lookup failed')

        userId = existing.id

      } else {
        throw createError
      }

    } else {
      userId = authData.user.id
    }


    /* ========= UPSERT PROFILE ========= */

    const { error: profileError } =
      await supabaseAdmin
        .from('users')
        .upsert({
          id: userId,
          email,
          full_name: fullName,
          role,
          org_id: orgId,
          
        })

    if (profileError) throw profileError


    /* ========= UPSERT USERS ========= */

    /* ========= UPSERT USERS ========= */

const { error: usersError } =
  await supabaseAdmin
    .from('users')
    .upsert({
      id: userId,
      full_name: fullName,
      email,
      role,
      org_id: orgId
    })

if (usersError) throw usersError


    return NextResponse.json({ success: true })

  } catch (err: any) {

  console.error('CREATE USER ERROR →', err)

  return NextResponse.json(
    {
      error: err?.message || err?.toString() || 'Unknown error'
    },
    { status: 500 }
  )
}
}