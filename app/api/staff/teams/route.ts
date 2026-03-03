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

    /* ================= LOAD ASSIGNED TEAMS ================= */

    const { data, error } =
      await supabaseAdmin
        .from('staff_teams')
        .select(`
          teams (
            id,
            name,
            sport,
            category,
            logo,
            created_at,
            org_id
          )
        `)
        .eq('staff_id', userId)

    if (error) throw error

    /* ================= RETURN CLEAN TEAM LIST ================= */

    const teams =
      (data || [])
        .map((row: any) => row.teams)
        .filter(Boolean)

    return NextResponse.json(teams)

  } catch (err) {

    console.error('STAFF TEAM LOAD ERROR:', err)

    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    )
  }
}