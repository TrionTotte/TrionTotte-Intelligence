import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET() {
  try {

    const { data, error } = await supabaseAdmin
  .from('devices')
  .select(`
    device_id,
    device_name,
    license_key,
    org_id,
    approved,
    activated_at,
    last_seen,
    revoked
  `)
  .order('activated_at', { ascending: false })

    if (error) throw error

    return NextResponse.json(data ?? [])

  } catch (e:any) {

    console.error(e)

    return NextResponse.json(
      { error:e.message },
      { status:500 }
    )
  }
}