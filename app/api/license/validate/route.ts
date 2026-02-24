import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const { key, deviceId } = await req.json()

    if (!key || !deviceId) {
      return NextResponse.json({
        valid: false,
        message: 'Missing license context'
      })
    }

    const { data: license, error } = await supabase
      .from('licenses')
      .select('*')
      .eq('key', key)
      .single()

    if (error || !license) {
      return NextResponse.json({
        valid: false,
        message: 'License not found'
      })
    }

    // Status check
    if (license.status !== 'active') {
      return NextResponse.json({
        valid: false,
        message: 'License blocked'
      })
    }

    // Expiry check
    if (license.expires_at && new Date(license.expires_at) < new Date()) {
      return NextResponse.json({
        valid: false,
        message: 'License expired'
      })
    }

    // Device binding check
    const devices: string[] = license.allowed_devices || []

    if (!devices.includes(deviceId)) {
      return NextResponse.json({
        valid: false,
        message: 'Device not authorised'
      })
    }

    return NextResponse.json({
      valid: true,
      club: license.club_name,
      expires: license.expires_at
    })

  } catch (err) {
    console.error('License validation error:', err)

    return NextResponse.json({
      valid: false,
      message: 'Server error'
    })
  }
}
