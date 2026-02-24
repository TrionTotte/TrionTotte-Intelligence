import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req:Request){

  const { deviceId } = await req.json()

  await supabaseAdmin
    .from('devices')
    .update({
      revoked:true
    })
    .eq('id',deviceId)

  return NextResponse.json({success:true})
}