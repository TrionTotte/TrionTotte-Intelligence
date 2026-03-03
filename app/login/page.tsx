'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/app/lib/cloud/supabaseClient'
 import { refreshAuth } from '@/app/lib/auth/authEngine'
 import { getOrgId } from '@/app/lib/cloud/getOrgId'
 import { getDeviceIdentity } from '@/app/lib/governance/deviceIdentity'
 

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [staffMode, setStaffMode] = useState(false)
const [staffId, setStaffId] = useState('')
const [pin, setPin] = useState('')
const [staffLoading, setStaffLoading] = useState(false)
/* ================= STAFF LOGIN STATE ================= */
const [staffUsers, setStaffUsers] = useState<any[]>([])
const [selectedStaff, setSelectedStaff] =
  useState<any | null>(null)

  /* ================= LOGIN ================= */
  async function login() {
    if (!email || !password) {
      setMessage('Enter email and password')
      return
    }

    setLoading(true)
    setMessage(null)

    const { error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      })

    setLoading(false)

    if (error) {
      setMessage(error.message)
      return
    }
/* ================= ADMIN RUNTIME SESSION ================= */

const {
  data: { user },
} = await supabase.auth.getUser()

if (user) {

  const { data: profile } =
    await supabase
      .from('profiles')
      .select('role, org_id')
      .eq('id', user.id)
      .single()

  if (profile) {

    localStorage.setItem(
      'tt_admin_session',
      JSON.stringify({
        userId: user.id,
        orgId: profile.org_id,
        role: profile.role,
        type: 'admin',
      })
    )
  }
}
   
  await refreshAuth()
router.replace('/')
  }

  /* ================= RESET PASSWORD ================= */
  async function resetPassword() {
    if (!email) {
      setMessage(
        'Enter email to reset password'
      )
      return
    }

    const { error } =
      await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo:
            window.location.origin +
            '/auth/reset',
        }
      )

    if (error) {
      setMessage(error.message)
      return
    }

    setMessage(
      'Password reset email sent'
    )
  }



/* ✅ STEP 2 GOES EXACTLY HERE */

/* ================= STAFF LOGIN ================= */
async function loginStaff() {

  if (!selectedStaff || !pin) {
    setMessage('Select staff and enter PIN')
    return
  }

  console.log('LOGIN ATTEMPT', selectedStaff.id)

  setStaffLoading(true)
  setMessage(null)

  try {

    const res = await fetch('/api/auth/staff-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: selectedStaff.id,
        pin,
      }),
    })

    console.log('RESPONSE STATUS:', res.status)

    const result = await res.json()

    if (!res.ok) {
      setMessage(result?.error || 'Invalid PIN')
      setStaffLoading(false)
      return
    }

    console.log('✅ STAFF LOGIN SUCCESS')

    /* ✅ CREATE STAFF RUNTIME SESSION */
    /* ✅ remove admin session so staff becomes authority */
localStorage.removeItem('tt_admin_session')

/* ✅ create valid staff runtime session */
localStorage.setItem(
  'tt_staff_session',
  JSON.stringify({
    userId: result.userId || selectedStaff.id,
    orgId:
      result.orgId ||
      localStorage.getItem('tt_org_id'),
    role:
      result.role ||
      selectedStaff.role ||
      'staff',
  })
)

/* ✅ refresh auth engine */
await refreshAuth()

router.replace('/')

  } catch (err) {

    console.error('STAFF LOGIN ERROR:', err)
    setMessage('Staff login failed')

  } finally {
    setStaffLoading(false)
  }
}
/* ================= LOAD STAFF ================= */
useEffect(() => {

  console.log('STAFF MODE:', staffMode)

  if (!staffMode) return

  async function loadStaff() {

    console.log('Loading staff...')

    const orgId = await getOrgId()

    console.log('ORG ID:', orgId)

    if (!orgId) return

    try {

      const res = await fetch('/api/staff/list', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orgId }),
      })

      const data = await res.json()

      console.log('API DATA:', data)

      if (!res.ok) {
        console.error('API ERROR:', data)
        return
      }

      setStaffUsers(data ?? [])

    } catch (err) {
      console.error('Staff load failed:', err)
    }
  }

  loadStaff()

}, [staffMode])
/* ================= UI ================= */

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{
        background: '#f8fafc',
        padding: 24,
      }}
    >
      <div
        className="card"
        style={{
          width: 420,
          padding: 32,
          textAlign: 'center',
        }}
      >
        {/* BRAND */}
        <div style={{ marginBottom: 24 }}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
            }}
          >
            TrionTotte
          </div>

          <div
            style={{
              fontSize: 12,
              color: '#6366f1',
              fontWeight: 600,
            }}
          >
          INTELLIGENCE
          </div>
        </div>

        <h2
          style={{
            fontSize: 18,
            marginBottom: 16,
          }}
        >
          Organisation Admin Login
        </h2>

        {/* EMAIL */}
        <input
          type="email"
          placeholder="Work Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="input"
          style={{
            width: '100%',
            marginBottom: 12,
            padding: 12,
          }}
        />

        {/* PASSWORD */}
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="input"
          style={{
            width: '100%',
            marginBottom: 14,
            padding: 12,
          }}
        />

        {/* LOGIN */}
        <button
          onClick={login}
          disabled={loading}
          className="btn btn-primary"
          style={{
            width: '100%',
            height: 44,
          }}
        >
          {loading
            ? 'Signing in…'
            : 'Login'}
        </button>

        {/* RESET PASSWORD */}
        <button
          onClick={resetPassword}
          style={{
            marginTop: 10,
            fontSize: 13,
            color: '#6366f1',
          }}
        >
          Forgot Password?
        </button>

        {/* MESSAGE */}
        {message && (
          <div
            style={{
              marginTop: 14,
              fontSize: 13,
              color: '#6366f1',
            }}
          >
            {message}
          </div>
        )}
{staffMode && (
  <div
    className="card"
    style={{
      marginTop: 20,
      padding: 20,
      textAlign: 'left',
    }}
  >
    <div
      style={{
        fontWeight: 700,
        marginBottom: 12,
      }}
    >
      Staff Login
    </div>

    {/* STAFF LIST */}
    <div
      style={{
        marginBottom: 12,
        maxHeight: 200,
        overflowY: 'auto',
      }}
    >
      {staffUsers.map((user) => (
        <button
          key={user.id}
          type="button"
          onClick={() => setSelectedStaff(user)}
          className="card"
          style={{
            width: '100%',
            padding: 12,
            marginBottom: 8,
            textAlign: 'left',
            border:
              selectedStaff?.id === user.id
                ? '2px solid #6366f1'
                : '1px solid #e2e8f0',
            background:
              selectedStaff?.id === user.id
                ? '#eef2ff'
                : '#ffffff',
            cursor: 'pointer',
          }}
        >
          <div style={{ fontWeight: 600 }}>
            {user.full_name}
          </div>

          <div
            style={{
              fontSize: 12,
              color: '#64748b',
            }}
          >
            {user.role}
          </div>
        </button>
      ))}
    </div>

    {/* PIN */}
    <input
      type="password"
      placeholder="PIN"
      value={pin}
      onChange={(e) => setPin(e.target.value)}
      style={{
        width: '100%',
        padding: 12,
        marginBottom: 12,
      }}
    />

    {/* CONTINUE */}
    <button
      type="button"
      onClick={loginStaff}
      className="btn btn-primary"
      style={{ width: '100%' }}
      disabled={staffLoading}
    >
      {staffLoading ? 'Checking…' : 'Continue'}
    </button>

    {/* BACK */}
    <button
      type="button"
      onClick={() => setStaffMode(false)}
      style={{
        marginTop: 10,
        fontSize: 12,
      }}
    >
      Back to Admin Login
    </button>
  </div>
)}  
        {/* SECURITY NOTE */}
        <div
          style={{
            marginTop: 22,
            fontSize: 11,
            color: 'var(--tt-muted)',
          }}
        >
          Organisation-secured access •
          Device controlled
        </div>
      </div>
    </div>
  )
}