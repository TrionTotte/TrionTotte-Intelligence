import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

function hashPin(pin: string) {
  return crypto
    .createHash('sha256')
    .update(pin)
    .digest('hex')
}

export async function POST(req: Request) {

  try {

    const { userId, pin } = await req.json()

    if (!userId || !pin || pin.length < 4) {
      return NextResponse.json(
        { error: 'Invalid PIN' },
        { status: 400 }
      )
    }

    const pinHash = hashPin(pin)

    const { error } =
      await supabaseAdmin
        .from('users')
        .update({
          pin_hash: pinHash
        })
        .eq('id', userId)

    if (error) {
      console.error(error)

      return NextResponse.json(
        { error: 'PIN update failed' },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true })

  } catch (err) {

    console.error(err)

    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    )
  }
}