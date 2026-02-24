import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {

  const { deviceId } = await req.json()

  // ✅ fetch device
  const { data: device, error: deviceError } =
    await supabaseAdmin
      .from('devices')
      .select('device_id, license_key')
      .eq('device_id', deviceId)
      .single()

  if (deviceError || !device) {
    console.error(deviceError)
    return NextResponse.json(
      { error: 'Device not found' },
      { status: 404 }
    )
  }

  // ✅ approve device
  await supabaseAdmin
    .from('devices')
    .update({
      approved: true,
      revoked: false,
      activated_at: new Date().toISOString()
    })
    .eq('device_id', deviceId)

  // ✅ load license
  const { data: license } =
    await supabaseAdmin
      .from('licenses')
      .select('allowed_devices')
      .eq('key', device.license_key)
      .single()

  const allowed =
    license?.allowed_devices ?? []

  // ✅ avoid duplicate activation
  if (!allowed.find((d:any)=>d.device_id===deviceId)) {
    allowed.push({ device_id: deviceId })
  }

  // ✅ save activated device
  await supabaseAdmin
    .from('licenses')
    .update({
      allowed_devices: allowed
    })
    .eq('key', device.license_key)

  return NextResponse.json({ success: true })
}