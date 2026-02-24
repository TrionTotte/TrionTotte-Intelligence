import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

/* ================= ADMIN CLIENT ================= */

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/* ================= POST ================= */

export async function POST(req: Request) {

  try {

    const { userId, orgId } = await req.json()

    if (!userId || !orgId) {
      return NextResponse.json(
        { error: 'Missing staff identity' },
        { status: 400 }
      )
    }

    /* ===== LOAD ASSIGNED TEAMS ===== */

    const { data, error } =
      await supabaseAdmin
        .from('teams')
        .select('*')
        .eq('staff_id', userId)
        .eq('org_id', orgId)
        .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json(data ?? [])

  } catch (err) {

    console.error('STAFF TEAM LOAD ERROR:', err)

    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    )
  }
}