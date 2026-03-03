'use client'

import { useEffect, useState } from 'react'

/* ================= TYPES ================= */

type Role =
 | 'owner'
 | 'admin'
 | 'coach'
 | 'physio'
 | 'analyst'
 | 'staff'

type Org = {
 id:string
 name:string
 expires_at:string |null
}

type Profile = {
 id:string
 email:string
 role:Role
 org_id:string
 approved:boolean
}

type Device = {
 device_id:string
 device_name:string | null
 org_id:string
}

/* ================================================= */

export default function TTAdmin(){

/* ================= STATE ================= */

const [orgs,setOrgs]=useState<Org[]>([])
const [profiles,setProfiles]=useState<Profile[]>([])
const [devices,setDevices]=useState<Device[]>([])
const [loading,setLoading]=useState(true)

const [expanded,setExpanded]=
useState<string|null>(null)

/* CREATE ORG */

const [orgName,setOrgName]=useState('')
const [adminEmail,setAdminEmail]=useState('')
const [months,setMonths]=useState(12)

/* CREATE STAFF */

const [staffEmail,setStaffEmail]=useState('')
const [staffOrg,setStaffOrg]=useState('')
const [staffRole,setStaffRole]=
useState<Role>('staff')

/* ================= LOAD ================= */

async function load(){

 try{

  const res =
   await fetch('/api/tt-admin',{
    cache:'no-store'
   })

  const data = await res.json()

  setOrgs(data.orgs ?? [])
  setProfiles(data.profiles ?? [])
  setDevices(data.devices ?? [])

 }catch(err){
  console.error(err)
 }

 setLoading(false)
}

useEffect(()=>{
 load()
},[])

/* ================= CREATE ORG ================= */

async function createOrg(){

 if(!orgName || !adminEmail)
  return alert('Missing fields')

 await fetch('/api/tt-admin',{
  method:'POST',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   action:'create_org',
   orgName,
   adminEmail,
   licenseMonths:months
  })
 })

 setOrgName('')
 setAdminEmail('')
 load()
}

/* ================= CREATE STAFF ================= */
console.log('staffOrg value =', staffOrg)
async function createStaff() {

  if(!staffEmail || !staffOrg)
    return alert('Select organisation')

  const res = await fetch('/api/tt-admin',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
      action:'create_staff',
      email:staffEmail,
      orgId:staffOrg,
      role:staffRole
    })
  })

  const result = await res.json()

  if(!result.success)
    return alert(result.error)

  alert(`Staff Created ✅
Temporary Password:
${result.tempPassword}`)

  setStaffEmail('')
  setStaffOrg('')
  setStaffRole('staff')

  load()
}
/* ================= ACTIONS ================= */

async function extend(orgId:string,months:number){

 await fetch('/api/tt-admin',{
  method:'PATCH',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   action:'extend_license',
   orgId,
   months
  })
 })

 load()
}

async function approveUser(id:string){

 await fetch('/api/tt-admin',{
  method:'PATCH',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   action:'approve_user',
   userId:id
  })
 })

 load()
}

async function toggleRole(u:Profile){

 await fetch('/api/tt-admin',{
  method:'PATCH',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   action:'toggle_role',
   userId:u.id,
   currentRole:u.role
  })
 })

 load()
}

/* DEVICE */

async function approveDevice(id:string){

 await fetch('/api/tt-admin',{
  method:'PATCH',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   action:'approve_device',
   deviceId:id,
   adminId:'tt-admin'
  })
 })

 load()
}

async function revokeDevice(id:string){

 await fetch('/api/tt-admin',{
  method:'PATCH',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   action:'revoke_device',
   deviceId:id
  })
 })

 load()
}
async function renameDevice(deviceId:string){

 const newName = prompt('Enter new device name')

 if(!newName || !newName.trim())
  return

 await fetch('/api/tt-admin',{
  method:'PATCH',
  headers:{'Content-Type':'application/json'},
  body:JSON.stringify({
   action:'rename_device',
   deviceId,
   name:newName.trim()
  })
 })

 load()
}
/* ================= UI ================= */

if(loading)
 return <div style={{padding:40}}>
 Loading Admin…
 </div>

return(
<div style={{
 padding:40,
 maxWidth:1300,
 margin:'auto'
}}>

<h1>TrionTotte Admin Control</h1>

{/* ================= CREATE ORG ================= */}

<div className="card" style={{padding:20,marginBottom:25}}>

<h3>Create Organisation License</h3>

<input
placeholder="Organisation Name"
value={orgName}
onChange={e=>setOrgName(e.target.value)}
/>

<input
placeholder="Admin Email"
value={adminEmail}
onChange={e=>setAdminEmail(e.target.value)}
/>

<select
value={months}
onChange={e=>setMonths(Number(e.target.value))}
>
<option value={3}>3 Months</option>
<option value={6}>6 Months</option>
<option value={12}>12 Months</option>
</select>

<button onClick={createOrg}>
Create Organisation
</button>

</div>

{/* ================= CREATE STAFF ================= */}

<div className="card" style={{padding:20,marginBottom:25}}>

<h3>Create Staff</h3>

<input
placeholder="Staff Email"
value={staffEmail}
onChange={e=>setStaffEmail(e.target.value)}
/>

<select
value={staffOrg}
onChange={e=>setStaffOrg(e.target.value)}
>
<option value="">Select Organisation</option>
{orgs.map(o=>(
<option key={o.id} value={o.id}>
{o.name}
</option>
))}
</select>

<select
value={staffRole}
onChange={e=>
 setStaffRole(e.target.value as Role)
}
>
<option value="owner">Owner</option>
<option value="admin">Admin</option>
<option value="coach">Coach</option>
<option value="physio">Physio</option>
<option value="analyst">Analyst</option>
<option value="staff">Staff</option>
</select>

<button onClick={createStaff}>
Create Staff
</button>

</div>

{/* ================= ORGS ================= */}

{orgs.map(org=>{

const staff =
profiles.filter(
p=>p.org_id===org.id
)

const orgDevices =
devices.filter(
d=>d.org_id===org.id
)

return(

<div key={org.id}
style={{
border:'1px solid #333',
padding:20,
marginBottom:20,
borderRadius:12
}}>

<h3>{org.name}</h3>

<div>
  License:{
    org.expires_at
      ? new Date(org.expires_at).toLocaleDateString()
      : 'No License Set'
  }
</div>

<div style={{display:'flex',gap:8}}>

<button onClick={()=>extend(org.id,3)}>+3m</button>
<button onClick={()=>extend(org.id,6)}>+6m</button>
<button onClick={()=>extend(org.id,12)}>+12m</button>

<button
onClick={()=>
setExpanded(
expanded===org.id?null:org.id
)}>
Manage
</button>

</div>

{expanded===org.id && (

<div style={{marginTop:15}}>

<h4>Staff</h4>

{staff.map(s=>(

<div key={s.id}
style={{
display:'flex',
justifyContent:'space-between'
}}>

<span>{s.email} ({s.role})</span>

<div>

{!s.approved &&
<button
onClick={()=>approveUser(s.id)}>
Approve
</button>}

<button
onClick={()=>toggleRole(s)}>
Toggle Role
</button>

</div>

</div>
))}

<h4>Devices</h4>

{orgDevices.map(d=>(

<div key={d.device_id}
style={{
 display:'flex',
 justifyContent:'space-between',
 alignItems:'center'
}}>

<span>
 {d.device_name ?? 'Unnamed Device'}
</span>

<div style={{display:'flex',gap:6}}>

<button
 onClick={()=>approveDevice(d.device_id)}>
Approve
</button>

<button
 onClick={()=>revokeDevice(d.device_id)}>
Revoke
</button>

<button
 onClick={()=>renameDevice(d.device_id)}>
Rename
</button>

</div>

</div>
))}


</div>

)}

</div>

)

})}

</div>
)
}