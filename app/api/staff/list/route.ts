import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {

  try {

    const { orgId } = await req.json()

    if (!orgId) {
      return NextResponse.json(
        { error: 'Missing org' },
        { status: 400 }
      )
    }

    /* ✅ VERIFY ORG EXISTS */
    const { data: org } =
      await supabaseAdmin
        .from('orgs')
        .select('id')
        .eq('id', orgId)
        .maybeSingle()

    if (!org)
      return NextResponse.json(
        { error: 'Invalid org' },
        { status: 401 }
      )

    /* ✅ RETURN ORG STAFF */
    const { data, error } =
      await supabaseAdmin
        .from('users')
        .select('id, full_name, role')
        .eq('org_id', orgId)
        .order('full_name')

    if (error) throw error

    return NextResponse.json(data ?? [])

  } catch (e) {

    console.error(e)

    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    )
  }
}