'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../app/lib/cloud/supabaseClient'

export default function UsersPage() {

  /* ================= DEVICE ORG ================= */

  const [orgId, setOrgId] = useState<string | null>(null)

  useEffect(() => {
    const storedOrg = localStorage.getItem('tt_org_id')
    setOrgId(storedOrg)
  }, [])

  /* ================= CREATE USER ================= */

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('staff')

  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  /* ================= USERS ================= */

  const [users, setUsers] = useState<any[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
/* ================= TEAMS ================= */

const [teams, setTeams] = useState<any[]>([])
const [loadingTeams, setLoadingTeams] = useState(false)
const [selectedTeamId, setSelectedTeamId] =
  useState<string | null>(null)
  /* ================= PIN ================= */

  const [pinUserId, setPinUserId] = useState<string | null>(null)
  const [pin, setPin] = useState('')
  const [assignUserId, setAssignUserId] =
  useState<string | null>(null)
  

  /* ================= LOAD USERS ================= */

  async function loadUsers(id: string) {

  try {

    const { data, error } = await supabase
      .from('users')   // ✅ STAFF TABLE
      .select(`
        id,
        full_name,
        email,
        role,
        org_id
      `)
      .eq('org_id', id)
      .order('full_name')

    if (error) {
      console.error('Users query failed:', error.message)
      throw error
    }

    setUsers(data ?? [])

  } catch (err) {

    console.error('LOAD USERS FAILED →', err)
    setUsers([])

  } finally {

    setLoadingUsers(false)
  }
} 
async function loadTeams() {

  const licenseKey = localStorage.getItem('tt_license_key')

  console.log('LICENSE USED FOR TEAMS:', licenseKey)

  if (!licenseKey) {
    console.warn('No license key found on device')
    setTeams([])
    return
  }

  try {

    setLoadingTeams(true)

    const { data, error } = await supabase
      .from('teams')
      .select('id, name')
      .eq('org_id', licenseKey)
      .order('name')

    if (error) throw error

    console.log('TEAMS LOADED:', data)

    setTeams(data ?? [])

  } catch (err) {

    console.error('TEAM LOAD FAILED', err)
    setTeams([])

  } finally {

    setLoadingTeams(false)
  }
}
  /* ================= LOAD ON DEVICE READY ================= */

  useEffect(() => {

    if (!orgId) return

    setLoadingUsers(true)
    loadUsers(orgId)

  }, [orgId])

  useEffect(() => {

  if (!assignUserId) return

  console.log('Assign panel opened → loading teams')

  loadTeams()

}, [assignUserId, orgId])

  /* ================= CREATE USER ================= */

  async function createUser() {

  if (!name.trim() || !email.trim()) {
    setMessage('Enter name and email')
    return
  }

  if (!orgId) {
    setMessage('Device not activated')
    return
  }

  setLoading(true)
  setMessage(null)

  try {

    /* ================= GET AUTH TOKEN ================= */

    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session?.access_token) {
      setMessage('Admin session expired')
      setLoading(false)
      return
    }

    /* ================= API CALL ================= */

    const res = await fetch('/api/admin/create-user', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        fullName: name,
        email,
        role,
        orgId,
      }),
    })

    if (!res.ok) {
      const err = await res.json()
      throw new Error(err?.error || 'Create failed')
    }

    setName('')
    setEmail('')
    setRole('staff')

    setMessage('User created successfully')

    setLoadingUsers(true)
    await loadUsers(orgId)

  } catch (err) {

    console.error(err)
    setMessage('User creation failed')

  } finally {

    setLoading(false)
  }
}

  /* ================= SET PIN ================= */

  async function setPinForUser() {

    if (!pinUserId || pin.length < 4) {
      alert('PIN must be at least 4 digits')
      return
    }

    const res = await fetch('/api/admin/set-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: pinUserId,
        pin,
      }),
    })

    if (res.ok) {
      alert('PIN updated')
      setPin('')
      setPinUserId(null)
    } else {
      alert('Failed to update PIN')
    }
  }
  
/* ================= ASSIGN TEAM ================= */


  async function handleTeamAssign(teamId: string) {

  console.log('TEAM CLICKED:', teamId)
  console.log('ASSIGN USER:', assignUserId)

  if (!assignUserId) {
    console.warn('No user selected')
    return
  }

  setSelectedTeamId(teamId)

  const { error } = await supabase
    .from('teams')
    .update({
      staff_id: assignUserId
    })
    .eq('id', teamId)

  if (error) {
    console.error('Assignment failed:', error)
    alert('Failed to assign team')
    return
  }

  console.log('✅ TEAM ASSIGNED')
  alert('Team assigned successfully')
}

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', paddingBottom: 40 }}>

      {/* HEADER */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>
          Organisation Users
        </h1>

        <div style={{ fontSize: 13, opacity: 0.6 }}>
          Device Organisation Active
        </div>
      </div>

      {/* CREATE USER */}
      <div className="card" style={{ padding: 26 }}>

        <div style={{ fontWeight: 700, marginBottom: 18 }}>
          Add Team Member
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>

          <input
            placeholder="Full Name"
            value={name}
            onChange={e => setName(e.target.value)}
            className="input"
          />

          <input
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="input"
          />

          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            className="input"
          >
            <option value="staff">Staff</option>
            <option value="coach">Coach</option>
            <option value="analyst">Analyst</option>
            <option value="physio">Physio</option>
          </select>

          <button
            onClick={createUser}
            disabled={loading || !orgId}
            className="btn btn-primary"
          >
            {loading ? 'Creating…' : 'Create User'}
          </button>

        </div>

        {message && <div style={{ marginTop: 12 }}>{message}</div>}
      </div>

      {/* MEMBERS */}
      <div className="card" style={{ marginTop: 26, padding: 24 }}>

        <div style={{ fontWeight: 700, marginBottom: 16 }}>
          Organisation Members
        </div>

        {loadingUsers && <div>Loading users...</div>}

        {!loadingUsers && users.length === 0 && (
          <div>No organisation members found.</div>
        )}

        {!loadingUsers && users.map(user => (

          <div
            key={user.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: '1px solid #eee',
              padding: '12px 0'
            }}
          >
            <div>
              <strong>{user.full_name}</strong>

              <div style={{ fontSize: 12 }}>
                {user.email}
              </div>

              <div style={{ fontSize: 11, opacity: 0.6 }}>
                {user.role}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn" onClick={() => setAssignUserId(user.id)}>
                Assign Team
              </button>

              <button
                className="btn"
                onClick={() => setPinUserId(user.id)}
              >
                Set PIN
              </button>
            </div>

          </div>

        ))}

      </div>

      {/* PIN PANEL */}
     {pinUserId && (
  <div className="card" style={{ marginTop: 20, padding: 20 }}>
    <h3>Set Staff PIN</h3>

    <input
      type="password"
      placeholder="Enter PIN"
      value={pin}
      onChange={e => setPin(e.target.value)}
      className="input"
    />

    <div style={{ marginTop: 12 }}>
      <button
        className="btn btn-primary"
        onClick={setPinForUser}
      >
        Save PIN
      </button>

      <button
        className="btn"
        onClick={() => setPinUserId(null)}
        style={{ marginLeft: 10 }}
      >
        Cancel
      </button>
    </div>
  </div>
)}

{/* ================= ASSIGN TEAM PANEL ================= */}
{assignUserId && (
  <div className="card" style={{ marginTop: 20, padding: 20 }}>
    <h3>Assign Team</h3>

    {/* LOAD STATE */}
    {loadingTeams && <div>Loading teams...</div>}

    {/* EMPTY STATE */}
    {!loadingTeams && teams.length === 0 && (
      <div>No teams found</div>
    )}

   {/* TEAM LIST */}
{teams.map(team => (

  <div
    key={team.id}
    onClick={() => handleTeamAssign(team.id)}
    style={{
      padding: 10,
      borderBottom: '1px solid #eee',
      cursor: 'pointer',
      background:
        selectedTeamId === team.id
          ? '#e8f2ff'
          : 'transparent'
    }}
  >
    {team.name}
  </div>




))}

    <button
      className="btn"
      onClick={() => setAssignUserId(null)}
      style={{ marginTop: 12 }}
    >
      Close
    </button>
  </div>
)}
    </div>
  )
}