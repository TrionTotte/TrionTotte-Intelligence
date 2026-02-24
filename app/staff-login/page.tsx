'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  getUsers,
  verifyPin,
  setCurrentUser,
} from '../lib/db/userStore'

export default function StaffLoginPage() {
  const router = useRouter()

  const [users, setUsers] = useState<any[]>([])
  const [selectedUser, setSelectedUser] = useState<any | null>(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const staff = getUsers().filter(u => u.active)
    setUsers(staff)
  }, [])

  function selectUser(user: any) {
    setSelectedUser(user)
    setPin('')
    setError('')
  }

  function login() {
    if (!selectedUser) return

    const ok = verifyPin(selectedUser.id, pin)

    if (!ok) {
      setError('Invalid PIN')
      return
    }

    setCurrentUser(selectedUser.id)

    // Route based on org type
    const orgType = localStorage.getItem('tt_org_type')

    if (orgType === 'clinic' || orgType === 'hospital') {
      router.push('/patients')
    } else {
      router.push('/teams')
    }
  }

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
          Staff Login
        </h1>

        {!selectedUser && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {users.map(u => (
              <button
                key={u.id}
                onClick={() => selectUser(u)}
                className="card"
                style={{
                  padding: 14,
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
              >
                <div style={{ fontWeight: 600 }}>{u.name}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  {u.role}
                </div>
              </button>
            ))}
          </div>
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
              onClick={login}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              Login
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
