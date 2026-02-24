import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

const RAZORPAY_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET!

function verifySignature(body: string, signature: string) {
  const expected = crypto
    .createHmac('sha256', RAZORPAY_SECRET)
    .update(body)
    .digest('hex')

  return expected === signature
}

export async function POST(req: Request) {
  const rawBody = await req.text()
  const signature = req.headers.get('x-razorpay-signature') || ''

  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  const event = JSON.parse(rawBody)

  // ✅ Create Supabase client INSIDE handler (prevents build crash)
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  /* ===============================
     PAYMENT SUCCESS
  =============================== */

  if (
    event.event === 'payment.captured' ||
    event.event === 'subscription.charged'
  ) {
    const payment = event.payload.payment?.entity
    const subscription = event.payload.subscription?.entity

    const licenseKey =
      payment?.notes?.license_key ||
      subscription?.notes?.license_key

    if (!licenseKey) {
      return NextResponse.json({ ok: true })
    }

    const newExpiry = new Date()
    newExpiry.setDate(newExpiry.getDate() + 30)

    await supabase
      .from('licenses')
      .update({
        status: 'active',
        expires_at: newExpiry.toISOString()
      })
      .eq('key', licenseKey)

    await supabase.from('payments').insert({
      license_key: licenseKey,
      amount: payment?.amount || 0,
      currency: payment?.currency || 'USD',
      razorpay_payment_id: payment?.id,
      created_at: new Date().toISOString()
    })
  }

  /* ===============================
     PAYMENT FAILED
  =============================== */

  if (event.event === 'payment.failed') {
    const payment = event.payload.payment?.entity
    const licenseKey = payment?.notes?.license_key

    if (licenseKey) {
      await supabase
        .from('licenses')
        .update({ status: 'past_due' })
        .eq('key', licenseKey)
    }
  }

  return NextResponse.json({ received: true })
}
