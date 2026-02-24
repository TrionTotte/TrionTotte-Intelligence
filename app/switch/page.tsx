'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../lib/cloud/supabaseClient'
import { setCurrentUser } from '../lib/db/userStore'

export default function SwitchUserPage() {

  const router = useRouter()

  const [users, setUsers] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<any | null>(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [checking, setChecking] = useState(false)

  /* ================= LOAD STAFF ================= */

  useEffect(() => {

    async function loadStaff() {

      const orgId = localStorage.getItem('tt_org_id')

      if (!orgId) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase
        .from('users')
        .select('id, full_name, role')
        .eq('org_id', orgId)
        .order('full_name')

      if (error) {
        console.error('Staff load failed', error)
        setLoading(false)
        return
      }

      setUsers(
        data?.map(u => ({
          id: u.id,
          name: u.full_name,
          role: u.role,
        })) ?? []
      )

      setLoading(false)
    }

    loadStaff()

  }, [])

  /* ================= USER SELECT ================= */

  function selectUser(user: any) {
    setSelectedUser(user)
    setPin('')
    setError('')
  }

  /* ================= STAFF LOGIN ================= */

  async function loginStaff() {

    if (!selectedUser || !pin) return

    setChecking(true)
    setError('')

    try {

      const res = await fetch('/api/auth/staff-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser.id,
          pin,
        }),
      })

      const result = await res.json()

      if (!res.ok) {
        setError(result?.error || 'Invalid PIN')
        setChecking(false)
        return
      }

      setCurrentUser(selectedUser.id)

      const orgType = localStorage.getItem('tt_org_type')

      if (orgType === 'clinic' || orgType === 'hospital') {
        router.push('/patients')
      } else {
        router.push('/teams')
      }

    } catch (err) {

      console.error(err)
      setError('Login failed')

    } finally {
      setChecking(false)
    }
  }

  /* ================= ADMIN LOGIN ================= */

  function goAdminLogin() {
    router.push('/login')
  }

  /* ================= UI ================= */

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc',
      }}
    >
      <div style={{ width: 420 }}>

        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 20 }}>
          Who is using the system?
        </h1>

        {!selectedUser && (
          <>
            <button
              onClick={goAdminLogin}
              className="card"
              style={{
                width: '100%',
                padding: 14,
                marginBottom: 14,
                textAlign: 'left',
                fontWeight: 600,
              }}
            >
              Admin Login
            </button>

            {loading && (
              <div style={{ padding: 10 }}>Loading staff...</div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {users.map(u => (
                <button
                  key={u.id}
                  onClick={() => selectUser(u)}
                  className="card"
                  style={{ padding: 14, textAlign: 'left' }}
                >
                  <div style={{ fontWeight: 600 }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    {u.role}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {selectedUser && (
          <div className="card" style={{ padding: 20 }}>

            <div style={{ marginBottom: 12, fontWeight: 600 }}>
              {selectedUser.name}
            </div>

            <input
              placeholder="Enter PIN"
              value={pin}
              onChange={e => setPin(e.target.value)}
              style={{
                width: '100%',
                padding: 12,
                marginBottom: 10,
              }}
            />

            {error && (
              <div style={{ color: 'red', marginBottom: 10 }}>
                {error}
              </div>
            )}

            <button
              onClick={loginStaff}
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={checking}
            >
              {checking ? 'Checking…' : 'Continue'}
            </button>

            <button
              onClick={() => setSelectedUser(null)}
              style={{ marginTop: 10 }}
            >
              Back
            </button>

          </div>
        )}

      </div>
    </div>
  )
}