'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { getDeviceIdentity } from '../../app/lib/governance/deviceIdentity'
import { supabase } from '../../app/lib/cloud/supabaseClient'

export default function ActivatePage() {

  const router = useRouter()

  const [key, setKey] = useState('')
  const [orgType, setOrgType] = useState('club')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  /* =================================================
     ACTIVATE DEVICE
  ================================================= */

  async function activate() {

  if (!key.trim()) {
    setError('Please enter a license key')
    return
  }

  setLoading(true)
  setError('')

  try {

    const deviceId = getDeviceIdentity()

    /* ================= LICENSE ACTIVATION ================= */

    const res = await fetch('/api/license/activate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        key: key.trim(),
        deviceId,
        orgType,
      }),
    })

    const data = await res.json()

    if (!res.ok || !data.success) {
      setError(data.message || 'Activation failed')
      setLoading(false)
      return
    }

    /* ================= SAVE DEVICE CONTEXT ================= */

    localStorage.setItem(
      'tt_license_key',
      key.trim()
    )

    localStorage.setItem(
      'tt_org_id',
      data.orgId
    )

    localStorage.setItem(
      'tt_org_type',
      orgType
    )

    localStorage.setItem(
      'tt_expiry',
      data.expires || ''
    )

    localStorage.setItem(
      'tt_device_id',
      deviceId
    )

    localStorage.setItem(
      'tt_license_active',
      'true'
    )

    localStorage.setItem(
      'tt_activated_at',
      new Date().toISOString()
    )

    if (data.club) {
      localStorage.setItem(
        'tt_club_name',
        data.club
      )
    }

    /* ================= SUCCESS ================= */

    /* ================= FINALIZE ACTIVATION ================= */

// ⭐ FORCE STORAGE COMMIT
await new Promise(resolve =>
  setTimeout(resolve, 150)
)

/* verify storage */
const check =
  localStorage.getItem('tt_license_key')

if (!check) {
  setError('Activation storage failed')
  setLoading(false)
  return
}

/* SUCCESS FLOW */
router.push('/login')

  } catch (err) {

    console.error(err)

    setError(
      'Network error. Please try again.'
    )

    setLoading(false)
  }
}
  /* =================================================
     UI
  ================================================= */

  return (
    <div style={{ padding: '40px 20px' }}>
      <div
        style={{
          maxWidth: 720,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >

        <div style={{ textAlign: 'center' }}>
          <h1
            style={{
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            System Activation
          </h1>

          <div
            className="text-muted"
            style={{ marginTop: 6 }}
          >
            Activate this installation using your
            organisation license key
          </div>
        </div>

        <div className="card" style={{ padding: 24 }}>
          <div className="stack">

            {/* LICENSE KEY */}
            <div>
              <div className="text-xs text-muted mb-1">
                License Key
              </div>

              <input
                value={key}
                onChange={(e) =>
                  setKey(e.target.value)
                }
                onKeyDown={(e) =>
                  e.key === 'Enter' && activate()
                }
                placeholder="Enter organisation license key"
              />
            </div>

            {/* ORG TYPE */}
            <div>
              <div className="text-xs text-muted mb-1">
                Organisation Type
              </div>

              <select
                value={orgType}
                onChange={(e) =>
                  setOrgType(e.target.value)
                }
              >
                <option value="club">Sports Club</option>
                <option value="clinic">Clinic</option>
                <option value="hospital">Hospital</option>
                <option value="academy">Academy</option>
                <option value="performance">
                  Performance Lab
                </option>
              </select>
            </div>

            {error && (
              <div
                style={{
                  fontSize: 13,
                  color: '#b91c1c',
                }}
              >
                {error}
              </div>
            )}

            <button
              onClick={activate}
              disabled={loading}
              className="btn btn-primary w-full h-12"
            >
              {loading
                ? 'Verifying License…'
                : 'Activate Device'}
            </button>

          </div>
        </div>
      </div>
    </div>
  )
}