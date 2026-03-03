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

  const [teamsCount,setTeamsCount]=useState(0)
  const [patientsCount,setPatientsCount]=useState(0)
  const [staffCount,setStaffCount]=useState(0)
  const [phaseRequests,setPhaseRequests]=useState(0)
  const [sessionsCount,setSessionsCount]=useState(0)
  const [devicesUsed,setDevicesUsed]=useState(0)
  const [devicesMax,setDevicesMax]=useState(0)
  const [rehabCount,setRehabCount]=useState(0)

  /* ================= INIT ================= */

  useEffect(()=>{
    async function init(){
      const orgId = await getOrgId()
      if(!orgId) return
      await loadCounts(orgId)
    }
    init()
  },[])

  /* ================= COUNTS ================= */

  async function loadCounts(orgId:string){

    const {count:teamsTotal}=await supabase
      .from('teams')
      .select('*',{count:'exact',head:true})
      .eq('org_id',orgId)

    setTeamsCount(teamsTotal||0)

   const {count:staffTotal}=await supabase
  .from('profiles')
  .select('*',{count:'exact',head:true})
  .eq('org_id',orgId)
  .in('role',['staff','coach','physio','analyst'])

    setStaffCount(staffTotal||0)

    const {count:athletesTotal}=await supabase
      .from('athletes')
      .select('*',{count:'exact',head:true})
      .eq('org_id',orgId)

    setPatientsCount(athletesTotal||0)

    const {count:sessionsTotal}=await supabase
      .from('sessions')
      .select('*',{count:'exact',head:true})
      .eq('org_id',orgId)

    setSessionsCount(sessionsTotal||0)

    const licenseKey=localStorage.getItem('tt_license_key')

    if(licenseKey){
      const {data:license}=await supabase
        .from('licenses')
        .select('allowed_devices,max_devices')
        .eq('key',licenseKey)
        .maybeSingle()

      const allowed=license?.allowed_devices??[]

      setDevicesUsed(Array.isArray(allowed)?allowed.length:0)
      setDevicesMax(license?.max_devices||0)
    }

    const {count:pending}=await supabase
      .from('phase_requests')
      .select('*',{count:'exact',head:true})
      .eq('org_id',orgId)
      .eq('status','pending')

    setPhaseRequests(pending||0)

    const {count:rehab}=await supabase
      .from('phase_requests')
      .select('*',{count:'exact',head:true})
      .eq('org_id',orgId)
      .eq('status','approved')

    setRehabCount(rehab||0)
  }

  /* ================= DISPLAY RULES ================= */

  const showTeams =
    org.type==='club'||
    org.type==='academy'||
    org.type==='performance'

  const showPatients =
    org.type==='clinic'||
    org.type==='hospital'||
    org.type==='performance'

  /* ================= UI ================= */

  return(
    <div>

      <h1 style={{fontSize:26,fontWeight:700}}>
        Admin Dashboard
      </h1>

      <div style={{marginBottom:28}}>
        {org.name}
      </div>

{/* -------- MANAGEMENT -------- */}

<h2>Management</h2>

<div style={{display:'flex',gap:16,flexWrap:'wrap'}}>

{showTeams&&(
<NavCard
title="Teams"
description="Manage teams & assignments"
value={teamsCount}
onClick={()=>router.push('/teams')}
/>
)}

<NavCard
title="Athletes"
description="Roster & performance command"
value={patientsCount}
onClick={()=>router.push('/athletes')}
/>

<NavCard
title="Phase Requests"
description="Pending rehab approvals"
value={phaseRequests}
highlight={phaseRequests>0}
onClick={()=>router.push('/athletes')}
/>

<NavCard
title="Players in Rehab"
description="Approved recovery cases"
value={rehabCount}
highlight={rehabCount>0}
onClick={()=>router.push('/athletes')}
/>

<NavCard
title="Staff"
description="Organisation users & permissions"
value={staffCount}
highlight={staffCount===0}
onClick={()=>router.push('/admin/users')}
/>

<NavCard
title="Devices"
description="Activated devices"
value={`${devicesUsed} / ${devicesMax}`}
onClick={()=>router.push('/admin')}
/>

</div>

{/* -------- OVERVIEW -------- */}

<h2 style={{marginTop:30}}>Organisation Overview</h2>

<div style={{display:'flex',gap:16,flexWrap:'wrap'}}>
{showTeams&&<MetricCard title="Teams" value={teamsCount}/>}
{showPatients&&<MetricCard title="Patients" value={patientsCount}/>}
<MetricCard title="Staff" value={staffCount}/>
<MetricCard title="License Valid Till" value={org.expiry||'-'}/>
</div>

    </div>
  )
}

/* ================= CARDS ================= */

function NavCard({title,description,value,highlight,onClick}:any){
return(
<div
onClick={onClick}
style={{
background:highlight?'#fff7ed':'var(--tt-card)',
border:'1px solid var(--tt-border)',
borderRadius:14,
padding:18,
minWidth:220,
cursor:'pointer'
}}>
<div style={{fontWeight:600}}>{title}</div>
<div style={{fontSize:12}}>{description}</div>
{value!==undefined&&(
<div style={{fontSize:22,fontWeight:700}}>
{value}
</div>
)}
</div>
)
}

function MetricCard({title,value}:any){
return(
<div style={{
border:'1px solid var(--tt-border)',
borderRadius:14,
padding:18,
minWidth:180}}>
<div>{title}</div>
<div style={{fontSize:20,fontWeight:700}}>
{value}
</div>
</div>
)
}