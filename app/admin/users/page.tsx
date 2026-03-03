'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../app/lib/cloud/supabaseClient'
import { getOrgId } from '../../../app/lib/cloud/getOrgId'

export default function UsersPage() {

  /* ================= ORG (DEVICE SOURCE OF TRUTH) ================= */

  const [orgId, setOrgId] = useState<string | null>(null)

  useEffect(() => {
    async function init() {
      const id = await getOrgId()

      console.log('USERS PAGE ORG:', id)

      if (!id) {
        console.warn('Device org missing')
        return
      }

      setOrgId(id)
    }

    init()
  }, [])

  /* ================= USERS ================= */

  const [users, setUsers] = useState<any[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  useEffect(() => {
  async function debugSession() {
    const { data } = await supabase.auth.getSession()
    console.log("FULL SESSION:", data.session)
  }
  debugSession()
}, [])

  async function loadUsers(id: string) {
    try {
      setLoadingUsers(true)

     const { data, error } = await supabase
  .from('profiles')
  .select('id,email,role')
  .eq('org_id', id)
  .in('role', ['coach', 'staff', 'physio', 'analyst'])
  .order('email')

      if (error) throw error

      console.log('STAFF LOADED:', data)

      setUsers(data ?? [])

    } catch (err) {
      console.error('LOAD USERS FAILED →', err)
      setUsers([])
    } finally {
      setLoadingUsers(false)
    }
  }

  useEffect(() => {
  if (!orgId) return

  const run = async () => {
    const { data: { session } } =
      await supabase.auth.getSession()

    if (!session) {
      console.log('No session yet')
      return
    }

    loadUsers(orgId)
  }

  run()

}, [orgId])

  /* ================= TEAMS ================= */

  const [teams, setTeams] = useState<any[]>([])
  const [loadingTeams, setLoadingTeams] = useState(false)
  const [assignUserId, setAssignUserId] =
    useState<string | null>(null)
  const [selectedTeamId, setSelectedTeamId] =
    useState<string | null>(null)

  async function loadTeams() {

    if (!orgId) return

    try {
      setLoadingTeams(true)

      const { data, error } = await supabase
        .from('teams')
        .select('id,name')
        .eq('org_id', orgId)
        .order('name')

      if (error) throw error

      setTeams(data ?? [])

    } catch (err) {
      console.error('TEAM LOAD FAILED', err)
    } finally {
      setLoadingTeams(false)
    }
  }

  useEffect(() => {
    if (!assignUserId) return
    loadTeams()
  }, [assignUserId])

  /* ================= ASSIGN TEAM ================= */

  async function handleTeamAssign(teamId: string) {

    if (!assignUserId) return

    setSelectedTeamId(teamId)

    const { error } = await supabase
      .from('staff_teams')
      .insert({
        staff_id: assignUserId,
        team_id: teamId
      })

    if (error) {
      console.error(error)
      alert('Assignment failed')
      return
    }

    alert('Team assigned successfully')
  }

  /* ================= UI ================= */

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

      {/* ================= MEMBERS CARD ================= */}

      <div className="card" style={{ padding: 24 }}>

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
              <strong>{user.email}</strong>

              <div style={{ fontSize: 11, opacity: 0.6 }}>
                {user.role}
              </div>
            </div>

            <button
              className="btn"
              onClick={() => setAssignUserId(user.id)}
            >
              Assign Team
            </button>

          </div>

        ))}
      </div>

      {/* ================= ASSIGN TEAM CARD ================= */}

      {assignUserId && (

        <div
          className="card"
          style={{ marginTop: 20, padding: 20 }}
        >
          <h3>Assign Team</h3>

          {loadingTeams && <div>Loading teams...</div>}

          {!loadingTeams && teams.length === 0 && (
            <div>No teams found</div>
          )}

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