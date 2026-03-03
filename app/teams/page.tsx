'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../lib/cloud/supabaseClient'
import { getOrgId } from '../lib/cloud/getOrgId'
import { teamStore, Team } from '../lib/db/teamStore'
import { useAuth } from '../lib/auth/useAuth'


export default function TeamsPage() {
  console.log('TeamsPage render')
  const router = useRouter()
  const auth = useAuth()
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [offline, setOffline] = useState(false)
  const loadedRef = useRef(false)

  async function loadTeams() {

  const orgId = await getOrgId()

  console.log('TEAMS ORG:', orgId)

  if (!orgId) {
    setTeams([])
    setLoading(false)
    return
  }

    try {
      // 🌐 Resolve identity
const {
  data: { session },
} = await supabase.auth.getSession()

let query = supabase
  .from('teams')
  .select('*')
  .order('created_at', { ascending: false })

/* ================= ROLE BASED ACCESS ================= */

const role = auth.role
console.log('AUTH ROLE:', role)
/* ===== STAFF ===== */
/* ===== STAFF ===== */
if (
  role === 'coach' ||
  role === 'staff' ||
  role === 'physio'
) {

  const {
    data: { user }
  } = await supabase.auth.getUser()
  console.log('LOGGED STAFF UID:', user?.id)

  if (!user) {
    setTeams([])
    setLoading(false)
    return
  }

  const { data, error } =
    await supabase
      .from('staff_teams')
      .select(`
        teams (
          id,
          name,
          sport,
          category,
          logo,
          created_at,
          org_id
        )
      `)
      .eq('staff_id', user.id)

  if (error) throw error

  const mapped: Team[] =
    (data || [])
      .map((row: any) => row.teams)
      .filter(Boolean)

  setTeams(mapped)
  setOffline(false)
  setLoading(false)
  return
}

/* ===== ADMIN ===== */
if (
  role === 'admin' ||
  role === 'org_admin' ||
  role === 'tt_admin'
) {

  const { data, error } =
    await supabase
      .from('teams')
      .select('*')
      .eq('org_id', orgId)
      .order('created_at', {
        ascending: false
      })

  if (error) throw error

  const mapped: Team[] =
    (data || []).map((t: any) => ({
      id: t.id,
      name: t.name,
      sport: t.sport ?? null,
      category: t.category ?? null,
      logo: t.logo ?? null,
      createdAt: t.created_at,
      orgId: t.org_id
    }))

  setTeams(mapped)
  setOffline(false)
  setLoading(false)
  return
}
/* ===== ADMIN FLOW (UNCHANGED) ===== */

const { data, error } = await supabase
  .from('teams')
  .select('*')
  .eq('org_id', orgId)
  .order('created_at', { ascending: false })

if (error) throw error

const mapped: Team[] = (data || []).map((t: any) => ({
  id: t.id,
  name: t.name,
  sport: t.sport ?? null,
  category: t.category ?? null,
  logo: t.logo ?? null,
  createdAt: t.created_at,
  orgId: t.org_id
}))

setTeams(mapped)
setOffline(false)
    } catch (err) {
      console.warn('Cloud load failed → using offline cache')

      // 📦 2) FALLBACK → IndexedDB
      const localTeams = await teamStore.list()
      setTeams(localTeams)
      setOffline(true)
    }

    setLoading(false)
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

useEffect(() => {

  if (auth.state !== 'authenticated') return
  if (!auth.role) return
  if (loadedRef.current) return

  loadedRef.current = true
  loadTeams()

}, [auth.state, auth.role])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted">
        Loading teams…
      </div>
    )
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--tt-bg)',
        padding: '32px 16px',
      }}
    >
      <div style={{ maxWidth: 980, margin: '0 auto', width: '100%' }}>
        
        {/* HEADER */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24,
          }}
        >
          

          <h1 style={{ fontSize: 26, fontWeight: 700 }}>
            Teams
          </h1>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => router.push('/teams/new')}
              className="btn btn-primary h-9 px-4 text-sm"
            >
              Add Team
            </button>

            
          </div>
        </div>

        {/* OFFLINE BANNER */}
        {offline && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 10,
              background: '#fff3cd',
              color: '#856404',
              fontSize: 13,
              border: '1px solid #ffeeba'
            }}
          >
            Offline mode — showing locally saved teams
          </div>
        )}

        {/* EMPTY STATE */}
        {teams.length === 0 && (
          <div className="card text-center text-muted py-10">
            No teams available for your access.
          </div>
        )}

        {/* TEAM LIST */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          {teams.map(team => (
            <div
              key={team.id}
              onClick={() => router.push(`/teams/${team.id}`)}
              className="card cursor-pointer hover:bg-slate-100 transition"
              style={{
                padding: 18,
                borderRadius: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 16,
              }}
            >
              {team.logo ? (
                <img
                  src={team.logo}
                  alt="logo"
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    objectFit: 'cover',
                    border: '1px solid #e5e7eb',
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: '#e5e7eb',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    color: '#64748b',
                  }}
                >
                  Logo
                </div>
              )}

              <div>
                <div style={{ fontWeight: 600, fontSize: 18 }}>
                  {team.name}
                </div>

                {team.category && (
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    {team.category}
                  </div>
                )}

                {team.sport && (
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>
                    {team.sport}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
