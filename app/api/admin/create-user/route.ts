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
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )

    const token = authHeader.replace('Bearer ', '')

    const {
      data: { user },
      error: userError,
    } = await supabaseAnon.auth.getUser(token)

    if (userError || !user)
      return NextResponse.json(
        { error: 'Invalid session' },
        { status: 401 }
      )

    /* ========= BODY ========= */

    const { email, fullName, role } = await req.json()

    if (!email || !fullName || !role)
      return NextResponse.json(
        { error: 'Missing fields' },
        { status: 400 }
      )

    /* ========= VERIFY ADMIN ========= */

    const { data: adminProfile, error: profileError } =
      await supabaseAdmin
        .from('profiles')
        .select('role, org_id')
        .eq('id', user.id)
        .single()

    if (
      profileError ||
      !adminProfile ||
      !['admin', 'org_admin', 'tt_admin']
        .includes(adminProfile.role)
    ) {
      return NextResponse.json(
        { error: 'Admin permission required' },
        { status: 403 }
      )
    }

    /* ✅ TRUST BACKEND ORG ONLY */
    const orgId = adminProfile.org_id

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

    /* ========= UPSERT USERS ========= */

    const { error: usersError } =
      await supabaseAdmin
        .from('users')
        .upsert({
          id: userId,
          email,
          full_name: fullName,
          role,
          org_id: orgId,
        })

    if (usersError) throw usersError

    return NextResponse.json({ success: true })

  } catch (err: any) {

    console.error('CREATE USER ERROR →', err)

    return NextResponse.json(
      {
        error:
          err?.message ||
          err?.toString() ||
          'Unknown error'
      },
      { status: 500 }
    )
  }
}