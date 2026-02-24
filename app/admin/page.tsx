'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getOrgContext } from '../../app/lib/governance/orgContext'
import { teamStore } from '../../app/lib/db/teamStore'
import { supabase } from '../../app/lib/cloud/supabaseClient'
import { getOrgId } from '../../app/lib/cloud/getOrgId'

export default function AdminDashboard() {
  const org = getOrgContext()
  const router = useRouter()

  const [teamsCount, setTeamsCount] = useState(0)
  const [patientsCount, setPatientsCount] = useState(0)
  const [staffCount, setStaffCount] = useState(0)
  const [phaseRequests, setPhaseRequests] = useState(0)
  const [sessionsCount, setSessionsCount] = useState(0)
  const [devicesUsed, setDevicesUsed] = useState(0)
const [devicesMax, setDevicesMax] = useState(0)
const [rehabCount, setRehabCount] = useState(0)




useEffect(() => {
  const orgId = getOrgId()

  if (!orgId) return

  loadCounts(orgId)
}, [])

  async function loadCounts(orgId: string) {
  
  

const { count: teamsTotal } = await supabase
  .from('teams')
  .select('*', { count: 'exact', head: true })
  .eq('org_id', orgId)

setTeamsCount(teamsTotal || 0)
// ✅ STAFF (move here)
const staffResult = await supabase
  .from('users')
  .select('*', { count: 'exact', head: true })

setStaffCount(staffResult.count || 0)


    // legacy local counts
    // Athletes / Players count from cloud (ORG ISOLATED)
const { count: athletesTotal } = await supabase
  .from('athletes')
  .select('*', { count: 'exact', head: true })
  .eq('org_id', orgId)

setPatientsCount(athletesTotal || 0)
// Sessions count from cloud (ORG ISOLATED)
// Sessions count from cloud (ORG ISOLATED)
const { count: sessionsTotal } = await supabase
  .from('sessions')
  .select('*', { count: 'exact', head: true })
  .eq('org_id', orgId)

setSessionsCount(sessionsTotal || 0)



// Keep staff count local for now

  
// DEVICE COUNT (ORG ISOLATED VIA LICENSE KEY)
// ✅ ACTIVE DEVICES COUNT
// ✅ DEVICE COUNT FROM LICENSE (SOURCE OF TRUTH)

const licenseKey =
  localStorage.getItem('tt_license_key')

if (licenseKey) {

  const { data: license, error } = await supabase
    .from('licenses')
    .select('allowed_devices, max_devices')
    .eq('key', licenseKey)
    .maybeSingle()

  if (error) {
    console.error('Device NAV load error:', error)
  }

  const allowed =
    license?.allowed_devices ?? []

  setDevicesUsed(
    Array.isArray(allowed)
      ? allowed.length
      : 0
  )

  setDevicesMax(
    license?.max_devices || 0
  )
}



    // 🔵 PHASE REQUEST COUNT (ORG ISOLATED)
try {
  const orgId = getOrgId()
  if (!orgId) return

  const { count } = await supabase
    .from('phase_requests')
    .select('*', { count: 'exact', head: true })
    .eq('org_id', orgId)
    .eq('status', 'pending')

  setPhaseRequests(count || 0)

  // 🟢 PLAYERS IN REHAB (APPROVED)
  const { count: rehabTotal } = await supabase
    .from('phase_requests')
    .select('*', { count: 'exact', head: true })
    .eq('org_id', orgId)
    .eq('status', 'approved')

  setRehabCount(rehabTotal || 0)

} catch (e) {
  console.log('Phase request count failed')
}

  }

  async function syncTeamsToCloud() {
    try {
      const { data: sessionData } = await supabase.auth.getSession()

      if (!sessionData?.session) {
        alert('Supabase session not found. Please login again.')
        return
      }

      const orgId = getOrgId()

      if (!orgId) {
        alert('License key not found. Cannot sync.')
        return
      }

      const localTeams = await teamStore.list()

      if (!localTeams.length) {
        alert('No local teams found to sync')
        return
      }

      const payload = localTeams.map(t => ({
        id: t.id,
        name: t.name,
        sport: t.sport || null,
        category: t.category || null,
        logo: t.logo || null,
        org_id: orgId,
        created_at: new Date(t.createdAt || Date.now()).toISOString()
      }))

      const { error } = await supabase
        .from('teams')
        .upsert(payload)

      if (error) {
        console.error('SUPABASE ERROR:', error)
        alert('Sync failed. Open console.')
        return
      }

      alert('Teams synced successfully')

    } catch (err) {
      console.error('SYNC EXCEPTION:', err)
      alert('Unexpected error during sync')
    }
  }

  const showTeams =
    org.type === 'club' ||
    org.type === 'academy' ||
    org.type === 'performance'

  const showPatients =
    org.type === 'clinic' ||
    org.type === 'hospital' ||
    org.type === 'performance'

  return (
    <div>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
        Admin Dashboard
      </h1>

      <div style={{ color: 'var(--tt-muted)', marginBottom: 28 }}>
        {org.name}
      </div>

      

      {/* MANAGEMENT NAV */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
          Management
        </h2>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {showTeams && (
            <NavCard
              title="Teams"
              description="Manage teams & assignments"
              value={teamsCount}
              onClick={() => router.push('/teams')}
            />
          )}

          <NavCard
            title="Athletes"
            description="Roster & performance command"
            onClick={() => router.push('/athletes')}
          />

          <NavCard
            title="Phase Requests"
            description="Pending rehab approvals"
            value={phaseRequests}
            highlight={phaseRequests > 0}
            onClick={() => router.push('/athletes')}
          />
<NavCard
  title="Players in Rehab"
  description="Approved recovery cases"
  value={rehabCount}
  highlight={rehabCount > 0}
  onClick={() => router.push('/athletes')}
/>

          <NavCard
  title="Staff"
  description="Organisation users & permissions"
  value={staffCount}
  highlight={staffCount === 0}
  onClick={() => router.push('/admin/users')}
/>
<NavCard
  title="Devices"
  description="Activated devices"
  value={`${devicesUsed} / ${devicesMax}`}
  onClick={() => router.push('/admin')}
 />


        </div>
      </div>

      {/* ORG OVERVIEW */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
          Organisation Overview
        </h2>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {showTeams && <MetricCard title="Teams" value={teamsCount} />}
          {showPatients && <MetricCard title="Patients" value={patientsCount} />}
          <MetricCard title="Staff" value={staffCount} />
          <MetricCard title="License Valid Till" value={org.expiry || '-'} />
        </div>
      </div>

      {/* PERFORMANCE */}
      <div>
        <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>
          Performance Intelligence
        </h2>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {showTeams && (
            <InsightCard
  title="Total Sessions"
  description="All sessions recorded"
  value={String(sessionsCount)}
/>

          )}

          {showPatients && (
            <InsightCard
              title="Recovery Load"
              description="Patients in rehab"
              value="—"
            />
          )}

          <InsightCard
            title="System Status"
            description="All modules operational"
            value="Healthy"
          />
        </div>
      </div>
    </div>
  )
}

/* ---------------- NAV CARD ---------------- */
function NavCard({
  title,
  description,
  value,
  highlight,
  onClick
}: {
  title: string
  description: string
  value?: number | string
  highlight?: boolean
  onClick: () => void
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: highlight ? '#fff7ed' : 'var(--tt-card)',
        border: '1px solid var(--tt-border)',
        borderRadius: 14,
        padding: 18,
        minWidth: 220,
        cursor: 'pointer'
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: 'var(--tt-muted)' }}>
        {description}
      </div>

      {value !== undefined && (
        <div style={{ fontSize: 22, fontWeight: 700, marginTop: 8 }}>
          {value}
        </div>
      )}
    </div>
  )
}

/* ---------------- METRIC ---------------- */
function MetricCard({ title, value }: { title: string; value: any }) {
  return (
    <div
      style={{
        background: 'var(--tt-card)',
        border: '1px solid var(--tt-border)',
        borderRadius: 14,
        padding: 18,
        minWidth: 180,
      }}
    >
      <div style={{ fontSize: 12, color: 'var(--tt-muted)', marginBottom: 6 }}>
        {title}
      </div>
      <div style={{ fontSize: 20, fontWeight: 700 }}>
        {value}
      </div>
    </div>
  )
}

/* ---------------- INSIGHT ---------------- */
function InsightCard({
  title,
  description,
  value,
}: {
  title: string
  description: string
  value: string
}) {
  return (
    <div
      style={{
        background: 'var(--tt-card)',
        border: '1px solid var(--tt-border)',
        borderRadius: 14,
        padding: 18,
        minWidth: 220,
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontSize: 12, color: 'var(--tt-muted)', marginBottom: 10 }}>
        {description}
      </div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>
        {value}
      </div>
    </div>
  )
}
