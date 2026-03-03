import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

/* ================= ADMIN CLIENT ================= */

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/* ================= HASH ================= */

function hashPin(pin: string) {
  return crypto
    .createHash('sha256')
    .update(pin)
    .digest('hex')
}

/* ================= POST ================= */

export async function POST(req: Request) {

  try {

   const { userId, pin } = await req.json()

const cleanPin = String(pin ?? '').trim()

if (!userId || !/^\d{4,6}$/.test(cleanPin)) {
  return NextResponse.json(
    { error: 'Invalid PIN format' },
    { status: 400 }
  )
}

    /* ===== Fetch Staff ===== */

    const { data: user, error } =
      await supabaseAdmin
        .from('users')
        .select('id, pin_hash, org_id, email')
        .eq('id', userId)
        .single()

    if (error || !user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    /* ===== Compare PIN ===== */

    const enteredHash = hashPin(cleanPin)
    console.log('ENTERED PIN:', cleanPin)
console.log('ENTERED HASH:', enteredHash)
console.log('DB HASH:', user.pin_hash)

    if (!user.pin_hash || enteredHash !== user.pin_hash) {
      return NextResponse.json(
        { error: 'Invalid PIN' },
        { status: 401 }
      )
    }

    /* ===== SUCCESS ===== */

    return NextResponse.json({
      success: true,
      userId: user.id,
      orgId: user.org_id,
    })

  } catch (err) {

    console.error('STAFF LOGIN ERROR:', err)

    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    )
  }
}