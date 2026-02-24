'use client'

import { useEffect, useState } from 'react'

declare global {
  interface Window {
    Razorpay: any
  }
}

const KEY_ID = 'rzp_live_SFCTXyknRcmBh1'

const PLANS = {
  starter: 'plan_SFBrnQwsow2sEw',
  pro: 'plan_SFBsTwBHGHJ07s',
  elite: 'plan_SFBt5dPoZ1w3VK'
}

export default function BillingPage() {
  const [loading, setLoading] = useState(false)
  const [tier, setTier] = useState('trial')
  const [org, setOrg] = useState('Organisation')

  useEffect(() => {
    const t = localStorage.getItem('tt_tier') || 'trial'
    const club = localStorage.getItem('tt_club_name') || 'Organisation'

    setTier(t)
    setOrg(club)

    // load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
  }, [])

  async function subscribe(plan: 'starter' | 'pro' | 'elite') {
    const licenseKey = localStorage.getItem('tt_license_key')

    if (!licenseKey) {
      alert('License not found. Please reactivate.')
      return
    }

    setLoading(true)

    try {
      const res = await fetch('/api/billing/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: PLANS[plan],
          tier: plan,
          licenseKey
        })
      })

      const data = await res.json()

      if (!data.subscriptionId) {
        alert('Failed to create subscription')
        setLoading(false)
        return
      }

      const options = {
        key: KEY_ID,
        subscription_id: data.subscriptionId,
        name: 'TrionTotte',
        description: `${plan.toUpperCase()} Plan`,
        handler: function () {
          alert('Payment successful. Activating subscription...')
          window.location.reload()
        },
        theme: {
          color: '#0f172a'
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      console.error(err)
      alert('Payment failed')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <h1 className="text-3xl font-bold mb-2 text-center">
          Billing & Subscription
        </h1>

        <p className="text-center text-sm text-gray-500 mb-8">
          Organisation: {org}
        </p>

        {/* CURRENT STATUS */}
        <div className="card p-5 mb-8 text-center">
          <div className="text-sm text-muted">Current Plan</div>
          <div className="text-2xl font-bold mt-1">
            {tier.toUpperCase()}
          </div>
        </div>

        {/* PLAN CARDS */}
        <div className="grid md:grid-cols-3 gap-6">

          {/* STARTER */}
          <div className="card p-6 space-y-4">
            <h3 className="text-xl font-bold">Starter</h3>
            <div className="text-3xl font-bold">$199</div>
            <div className="text-sm text-muted">per month</div>

            <ul className="text-sm space-y-1">
              <li>• Individual sessions</li>
              <li>• Basic AI pressure</li>
              <li>• 1 team</li>
              <li>• 2 devices</li>
            </ul>

            <button
              disabled={loading}
              onClick={() => subscribe('starter')}
              className="btn btn-primary w-full"
            >
              Subscribe
            </button>
          </div>

          {/* PRO */}
          <div className="card p-6 space-y-4 border-2 border-blue-600">
            <h3 className="text-xl font-bold">Pro</h3>
            <div className="text-3xl font-bold">$499</div>
            <div className="text-sm text-muted">per month</div>

            <ul className="text-sm space-y-1">
              <li>• Group sessions</li>
              <li>• AI intelligence</li>
              <li>• Risk prediction</li>
              <li>• 10 devices</li>
            </ul>

            <button
              disabled={loading}
              onClick={() => subscribe('pro')}
              className="btn btn-primary w-full"
            >
              Upgrade to Pro
            </button>
          </div>

          {/* ELITE */}
          <div className="card p-6 space-y-4">
            <h3 className="text-xl font-bold">Elite</h3>
            <div className="text-3xl font-bold">$699</div>
            <div className="text-sm text-muted">per month</div>

            <ul className="text-sm space-y-1">
              <li>• Unlimited devices</li>
              <li>• Org analytics</li>
              <li>• Remote control</li>
              <li>• Priority support</li>
            </ul>

            <button
              disabled={loading}
              onClick={() => subscribe('elite')}
              className="btn btn-primary w-full"
            >
              Upgrade to Elite
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
