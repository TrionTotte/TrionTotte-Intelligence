'use client'

import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/cloud/supabaseClient'

type License = {
  key: string
  club_name: string
  expires_at: string | null
  max_devices: number
  allowed_devices: string[]
  status: string
}

type SortKey = 'expiry' | 'name' | 'devices'

export default function TTAdminMaster() {

  const [licenses,setLicenses]=useState<License[]>([])
  const [loading,setLoading]=useState(true)

  const [club,setClub]=useState('')
  const [devices,setDevices]=useState(5)
  const [months,setMonths]=useState(12)
  const [creating,setCreating]=useState(false)

  const [adminEmail,setAdminEmail]=useState('')
  const [adminPassword,setAdminPassword]=useState('')

  const [expanded,setExpanded]=useState<string|null>(null)

  const [search,setSearch]=useState('')
  const [statusFilter,setStatusFilter]=
    useState<'all'|'active'|'blocked'>('all')

  const [sortBy,setSortBy]=
    useState<SortKey>('expiry')

/* ================= LOAD ================= */

useEffect(()=>{
 loadLicenses()
},[])

async function loadLicenses(){
 setLoading(true)
 const {data}=await supabase
   .from('licenses')
   .select('*')

 setLicenses((data||[]) as License[])
 setLoading(false)
}

/* ================= CREATE ORG ================= */

async function createLicense(){

 if(!club.trim())
   return alert('Enter organisation')

 if(!adminEmail||!adminPassword)
   return alert('Admin credentials required')

 setCreating(true)

 const {
   data:{session}
 }=await supabase.auth.getSession()

 const res=await fetch('/api/create-org',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({
     club,
     devices,
     months,
     adminEmail,
     adminPassword,
     requesterId:session?.user?.id
   })
 })

 const result=await res.json()

 setCreating(false)

 if(!result.success){
   alert(result.message)
   return
 }

 alert(`Organisation Ready ✅

License: ${result.key}
Admin: ${adminEmail}`)

 setClub('')
 setAdminEmail('')
 setAdminPassword('')
 setDevices(5)
 setMonths(12)

 loadLicenses()
}

/* ================= ACTIONS ================= */

async function toggleStatus(l:License){
 const newStatus=
  l.status==='active'?'blocked':'active'

 await supabase
  .from('licenses')
  .update({status:newStatus})
  .eq('key',l.key)

 loadLicenses()
}

async function extendLicense(
 l:License,
 add:number
){
 const d=l.expires_at
   ?new Date(l.expires_at)
   :new Date()

 d.setMonth(d.getMonth()+add)

 await supabase
   .from('licenses')
   .update({expires_at:d.toISOString()})
   .eq('key',l.key)

 loadLicenses()
}

async function addDevices(
 l:License,
 add:number
){
 await supabase
  .from('licenses')
  .update({
    max_devices:
      (l.max_devices||0)+add
  })
  .eq('key',l.key)

 loadLicenses()
}

async function wipeDevices(l:License){
 if(!confirm('Remove ALL devices?'))return

 await supabase
  .from('licenses')
  .update({allowed_devices:[]})
  .eq('key',l.key)

 loadLicenses()
}

async function removeDevice(
 license:License,
 deviceId:string
){
 const updated=
 (license.allowed_devices||[])
 .filter(d=>d!==deviceId)

 await supabase
  .from('licenses')
  .update({allowed_devices:updated})
  .eq('key',license.key)

 loadLicenses()
}

/* ================= ANALYTICS ================= */

const analytics=useMemo(()=>{

 const totalOrgs=licenses.length
 const active=
  licenses.filter(l=>l.status==='active').length

 const blocked=
  licenses.filter(l=>l.status==='blocked').length

 const devicesUsed=
  licenses.reduce(
   (s,l)=>s+(l.allowed_devices?.length||0),
   0
  )

 const capacity=
  licenses.reduce(
   (s,l)=>s+(l.max_devices||0),
   0
  )

 return{
   totalOrgs,
   active,
   blocked,
   devicesUsed,
   capacity
 }

},[licenses])

/* ================= FILTER ================= */

const filtered=useMemo(()=>{

 let list=[...licenses]

 if(search){
  const s=search.toLowerCase()
  list=list.filter(
   l=>
    l.club_name.toLowerCase().includes(s)||
    l.key.toLowerCase().includes(s)
  )
 }

 if(statusFilter!=='all')
   list=list.filter(
     l=>l.status===statusFilter
   )

 return list

},[licenses,search,statusFilter])

if(loading)
 return <div style={{padding:40}}>
   Loading Control Panel…
 </div>

/* ================= UI ================= */

return(
<div style={{
 padding:36,
 maxWidth:1300,
 margin:'0 auto',
 display:'flex',
 flexDirection:'column',
 gap:28
}}>

<h1 style={{
 fontSize:34,
 fontWeight:800
}}>
TrionTotte Command Center
</h1>
<div style={{ marginTop: 12 }}>
  <button
    className="btn btn-outline"
    onClick={() => window.location.href = 'tt-admin/devices'}
  >
    🖥 Device Control Center
  </button>
</div>
{/* KPI */}
<div style={{
display:'grid',
gridTemplateColumns:
'repeat(auto-fit,minmax(180px,1fr))',
gap:16
}}>
<Metric title="Organisations"
 value={analytics.totalOrgs}/>
<Metric title="Active"
 value={analytics.active}/>
<Metric title="Blocked"
 value={analytics.blocked}/>
<Metric title="Devices Used"
 value={analytics.devicesUsed}/>
<Metric title="Capacity"
 value={analytics.capacity}/>
</div>

{/* CREATE */}
<div className="card" style={{padding:24}}>

<h3>Create Organisation License</h3>

<div style={{
display:'flex',
gap:10,
flexWrap:'wrap'
}}>

<input
placeholder="Organisation name"
value={club}
onChange={e=>setClub(e.target.value)}
style={{flex:1,padding:12}}
/>

<input
type="email"
placeholder="Org Admin Email"
value={adminEmail}
onChange={e=>setAdminEmail(e.target.value)}
style={{flex:1,padding:12}}
/>

<input
type="password"
placeholder="Temporary Password"
value={adminPassword}
onChange={e=>setAdminPassword(e.target.value)}
style={{flex:1,padding:12}}
/>

<input
type="number"
value={devices}
onChange={e=>
 setDevices(Number(e.target.value))
}
style={{width:120,padding:12}}
/>

<select
value={months}
onChange={e=>
 setMonths(Number(e.target.value))
}
style={{padding:12}}
>
<option value={3}>3 months</option>
<option value={6}>6 months</option>
<option value={12}>12 months</option>
<option value={24}>24 months</option>
</select>

</div>

<button
onClick={createLicense}
disabled={creating}
className="btn btn-primary"
style={{marginTop:12}}
>
{creating?'Generating…':'Generate License'}
</button>

</div>

{/* ORGS */}
<div className="card" style={{padding:22}}>

<h3>Organisations</h3>

{filtered.map(l=>{

const used=l.allowed_devices?.length||0

return(
<div key={l.key}
style={{
border:'1px solid var(--tt-border)',
borderRadius:14,
padding:16,
marginBottom:12
}}>

<b>{l.club_name}</b>

<div style={{fontSize:12}}>
Key: {l.key}
</div>

<div style={{
marginTop:10,
display:'flex',
gap:8,
flexWrap:'wrap'
}}>

<button
onClick={()=>toggleStatus(l)}
className="btn">
{l.status==='active'
?'Block':'Unblock'}
</button>

<button
onClick={()=>extendLicense(l,12)}
className="btn btn-outline">
+12m
</button>

<button
onClick={()=>addDevices(l,5)}
className="btn btn-outline">
+5 Devices
</button>

<button
onClick={()=>wipeDevices(l)}
className="btn btn-outline">
Wipe Devices
</button>

</div>

</div>
)

})}

</div>

</div>
)
}

function Metric({
title,
value
}:any){
return(
<div className="card"
style={{padding:18}}>
<div style={{fontSize:12}}>
{title}
</div>
<div style={{
fontSize:26,
fontWeight:800
}}>
{value}
</div>
</div>
)
}