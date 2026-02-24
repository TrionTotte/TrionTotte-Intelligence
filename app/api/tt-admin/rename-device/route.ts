import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {

  try {

    const { deviceId, name } = await req.json()

    if (!deviceId || !name) {
      return NextResponse.json(
        { error: 'Missing data' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('devices')
      .update({
        device_name: name.trim()
      })
      .eq('device_id', deviceId)   // ✅ CRITICAL FIX

    if (error) throw error

    return NextResponse.json({
      success: true
    })

  } catch (e:any) {

    console.error('Rename error:', e)

    return NextResponse.json(
      { error: e.message },
      { status: 500 }
    )
  }
}