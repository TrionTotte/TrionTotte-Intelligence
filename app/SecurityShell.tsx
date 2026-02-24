'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { supabase } from './lib/cloud/supabaseClient'
import { getCurrentUser } from './lib/db/userStore'
import { getDeviceIdentity } from './lib/governance/deviceIdentity'
import { enforceKill } from './lib/governance/killSwitch'
import { clearCurrentUser } from './lib/db/userStore'


export default function SecurityShell({
  children,
}: {
  children: React.ReactNode
}) {

  const router = useRouter()
  const pathname = usePathname()
  const isPublicRoute =
  pathname === '/login' ||
  pathname.startsWith('/activate') ||
  pathname === '/billing'

  const [hydrated, setHydrated] = useState(false)
  const [checked, setChecked] = useState(false)
  const [isAdminUI, setIsAdminUI] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const TT_ADMIN_EMAIL = 'azhar@triontotte.com'
  const [roleResolved, setRoleResolved] = useState(false)

  /* =================================================
     CLIENT HYDRATION
  ================================================= */

  useEffect(() => {
    setHydrated(true)
  }, [])
/* =================================================
   AUTH STATE LISTENER
================================================= */



  /* =================================================
     MAIN SECURITY ENGINE
  ================================================= */

  useEffect(() => {

    if (!hydrated) return

    let killInterval: NodeJS.Timeout | null = null

    async function secure() {
          /* ================= PUBLIC ROUTES ================= */

  /* ================= PUBLIC ROUTES ================= */

if (pathname.startsWith('/activate')) {
  setChecked(true)
  setRoleResolved(true)
  return
}

  // 🚨 ALWAYS reset authority first
  setChecked(false)
  setRoleResolved(false)
  setUserRole(null)
  setIsAdminUI(false)

  

      /* ================= GLOBAL KILL ================= */

      try {
        await enforceKill()
      } catch {
        localStorage.clear()
        router.replace('/activate')
        return
      }

      

      
/* ================= DEVICE STATE ================= */

const licenseKey =
  localStorage.getItem('tt_license_key')

const expiry =
  localStorage.getItem('tt_expiry')

const storedDeviceId =
  localStorage.getItem('tt_device_id')

const storedOrgId =
  localStorage.getItem('tt_org_id')

const currentDeviceId =
  getDeviceIdentity()

if (
  !licenseKey ||
  !expiry ||
  !storedDeviceId ||
  !storedOrgId
) {
  router.replace('/activate')
  return
}

if (storedDeviceId !== currentDeviceId) {
  localStorage.clear()
  router.replace('/activate')
  return
}

if (new Date(expiry) < new Date()) {
  localStorage.clear()
  router.replace('/activate')
  return
}

/* ================= PRE-AUTH ROUTES ================= */

if (
  pathname === '/login' ||
  pathname === '/billing'
) {
  setChecked(true)
  setRoleResolved(true)
  return
}
/* ================= AUTH SESSION ================= */

      const {
        data: { session },
      } = await supabase.auth.getSession()

      /* ✅ CRITICAL LOGIN GUARD */
      const staffSession =
  localStorage.getItem('tt_staff_session')

if (!session && !staffSession) {
  setChecked(true)
  router.replace('/login')
  return
}

      /* ================= PROFILE ================= */

/* ================= ROLE RESOLUTION ================= */

let role: string | null = null
let orgId: string | null = null

const staffSessionRaw =
  localStorage.getItem('tt_staff_session')

/* ===== STAFF LOGIN ===== */
if (!session && staffSessionRaw) {

  try {
    const staffSession =
      JSON.parse(staffSessionRaw)

    role = staffSession.role
    orgId = staffSession.orgId

  } catch {
    localStorage.removeItem('tt_staff_session')
    router.replace('/login')
    return
  }

}

/* ===== ADMIN / SUPABASE LOGIN ===== */
else if (session) {

  // ✅ Check admin profiles table
  const { data: profile } = await supabase
    .from('profiles')
    .select('org_id, role')
    .eq('id', session.user.id)
    .maybeSingle()

  if (profile) {
    role = profile.role
    orgId = profile.org_id
  } else {

    // ✅ Check users table
    const { data: user } = await supabase
      .from('users')
      .select('org_id, role')
      .eq('id', session.user.id)
      .maybeSingle()

    if (user) {
      role = user.role
      orgId = user.org_id
    }
  }
}

/* ===== FINAL VALIDATION ===== */

if (!role || !orgId) {
  router.replace('/login')
  return
}

setUserRole(role)
setRoleResolved(true)
/* ================= ROLE FLAGS ================= */

const isTTAdmin = role === 'tt_admin'
const isOrgAdmin = role === 'org_admin'
const isAdmin = role === 'admin'
const isStaff =
  role === 'coach' ||
  role === 'staff' ||
  role === 'physio'
/* ================= TT ADMIN ================= */

if (isTTAdmin) {

  setIsAdminUI(true)

  // Platform owner restricted to tt-admin
  if (!pathname.startsWith('/tt-admin')) {
    router.replace('/tt-admin')
    return
  }

  setChecked(true)
  return
}


/* ================= STAFF SECURITY ================= */
/* 🚨 DENY FIRST */

if (isStaff) {

  setIsAdminUI(false)
setUserRole(role)
setRoleResolved(true)
setChecked(true)

  // Block admin systems completely
  if (
    pathname.startsWith('/admin') ||
    pathname.startsWith('/tt-admin')
  ) {
    router.replace('/teams')
    return
  }

  // Correct landing behaviour
  if (
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/switch'
  ) {
    router.replace('/teams')
    return
  }

  setChecked(true)
  return
}

/* ================= ORG ISOLATION ================= */

if (orgId !== storedOrgId) {
  localStorage.clear()
  router.replace('/activate')
  return
}


/* ================= ORG ADMIN ================= */
/* ✅ ALLOW AFTER STAFF BLOCK */

if (isOrgAdmin || isAdmin) {

  setIsAdminUI(true)

  if (
    pathname === '/' ||
    pathname === '/login'
  ) {
    router.replace('/admin')
    return
  }

  setChecked(true)
  return
}


/* ================= DEFAULT SAFE FALLBACK ================= */

setIsAdminUI(false)
setChecked(true)
return
      /* ================= LIVE KILL ================= */

      killInterval = setInterval(async () => {
        try {
          await enforceKill()
        } catch {
          localStorage.clear()
          router.replace('/activate')
        }
      }, 60000)
    }

    secure()

    return () => {
      if (killInterval)
        clearInterval(killInterval)
    }

  }, [pathname, router, hydrated])

  /* ================= LOADER ================= */

  

  /* ================= FLOAT NAV ================= */

  const hideFloating =
    pathname.startsWith('/activate') ||
    pathname === '/login' ||
    pathname === '/switch' ||
    pathname === '/billing' ||
    pathname.includes('/group-session/live')

 if (!checked || !roleResolved) {
  return (
    <div style={{ padding: 40 }}>
      Loading secure session…
    </div>
  )
}

return (
  <>
    {children}

      {!hideFloating && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <button
            onClick={() => router.back()}
            className="btn btn-secondary"
          >
            ←
          </button>

          <button
            onClick={() => router.push('/teams')}
            className="btn btn-outline"
          >
            🏠
          </button>

          <button
            onClick={() => router.push('/athletes')}
            className="btn btn-outline"
          >
            🏃‍♂️
          </button>

          {checked &&
 roleResolved &&
 (
   userRole === 'tt_admin' ||
   userRole === 'org_admin' ||
   userRole === 'admin'
 ) && (
  <button
    onClick={() => router.push('/admin')}
    className="btn btn-outline"
  >
    🧑‍💼
  </button>
)}

  

<button
  onClick={async () => {

    // ✅ Preserve device + license identity
    const license = localStorage.getItem('tt_license_key')
    const device = localStorage.getItem('tt_device_id')
    const org = localStorage.getItem('tt_org_id')
    const expiry = localStorage.getItem('tt_expiry')

    // ✅ REAL AUTH LOGOUT
    await supabase.auth.signOut()

    // ✅ Clear runtime memory
    localStorage.clear()

    // ✅ Restore required activation identity
    if (license) localStorage.setItem('tt_license_key', license)
    if (device) localStorage.setItem('tt_device_id', device)
    if (org) localStorage.setItem('tt_org_id', org)
    if (expiry) localStorage.setItem('tt_expiry', expiry)

    clearCurrentUser()

    // ✅ HARD APP RESET (important)
    window.location.href = '/login'

  }}
  className="btn btn-outline"
>
  🔄
</button>
        </div>
      )}
    </>
  )
}