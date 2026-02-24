import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {

  try {

    const { teamId, orgId } = await req.json()

    const { data, error } =
      await supabaseAdmin
        .from('sessions')
        .select(`
          id,
          date,
          session_type,
          stopped,
          excluded_mid,
          pain,
          rpe,
          athlete:athlete_id (
            full_name
          )
        `)
        .eq('team_id', teamId)
        .eq('org_id', orgId)

    if (error) throw error

    return NextResponse.json(data ?? [])

  } catch (err) {

    console.error(err)

    return NextResponse.json(
      { error: 'Failed' },
      { status: 500 }
    )
  }
}