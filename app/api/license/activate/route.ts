import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {

    const { key, deviceId } = await req.json()

    /* =====================================================
       ✅ BASIC VALIDATION
    ===================================================== */

    if (!key || !deviceId) {
      return NextResponse.json({
        success: false,
        message: 'Missing license or device identity',
      })
    }

    /* =====================================================
       ✅ FETCH LICENSE
    ===================================================== */

    const { data: license, error } =
      await supabase
        .from('licenses')
        .select('*')
        .eq('key', key)
        .maybeSingle()
        console.log('LICENSE RESULT:', license)
console.log('LICENSE ERROR:', error)

    if (error || !license) {
      return NextResponse.json({
        success: false,
        message: 'Invalid license key',
      })
    }

    if (license.status !== 'active') {
      return NextResponse.json({
        success: false,
        message: 'License blocked',
      })
    }

    if (
      license.expires_at &&
      new Date(license.expires_at) < new Date()
    ) {
      return NextResponse.json({
        success: false,
        message: 'License expired',
      })
    }

    /* =====================================================
       ✅ DEVICE ALREADY REGISTERED
    ===================================================== */

    const { data: existingDevice } =
      await supabase
        .from('devices')
        .select('device_id')
        .eq('device_id', deviceId)
        .single()

    if (existingDevice) {

      await supabase
        .from('devices')
        .update({
          last_seen: new Date().toISOString(),
        })
        .eq('device_id', deviceId)

      return NextResponse.json({
        success: true,
        orgId: license.org_id,
        expires: license.expires_at,
        club: license.club_name,
      })
    }

    /* =====================================================
       ✅ DEVICE LIMIT CHECK (ENTERPRISE VERSION)
    ===================================================== */

    const { count } =
      await supabase
        .from('devices')
        .select('*', {
          count: 'exact',
          head: true,
        })
        .eq('license_key', key)
        .eq('revoked', false)

    if (
      count !== null &&
      license.max_devices &&
      count >= license.max_devices
    ) {
      return NextResponse.json({
        success: false,
        message: 'Device limit reached',
      })
    }

    /* =====================================================
       ✅ REGISTER DEVICE
    ===================================================== */

    const { error: deviceError } =
  await supabase
    .from('devices')
    .insert({
      device_id: deviceId,
      license_key: key,
      org_id: license.org_id,

      approved: false,   // ✅ REQUIRE TT-ADMIN APPROVAL
      revoked: false,

      activated_at: new Date().toISOString(),
      last_seen: new Date().toISOString(),
    })
    /* =====================================================
       ✅ SUCCESS
    ===================================================== */

 return NextResponse.json({
  success: true,
  orgId: license.org_id,   // ⭐ MUST MATCH FRONTEND
  expires: license.expires_at,
  club: license.club_name,
})

  } catch (err) {

    console.error('Activation error:', err)

    return NextResponse.json({
      success: false,
      message: 'Server error',
    })
  }
}