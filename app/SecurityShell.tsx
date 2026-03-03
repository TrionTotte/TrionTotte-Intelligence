'use client'

import React, { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from './lib/auth/useAuth'
import { startAuthEngine } from './lib/auth/authEngine'
import { supabase } from './lib/cloud/supabaseClient'
import { clearCurrentUser } from './lib/db/userStore'


export default function SecurityShell({
  children,
}: {
  children: React.ReactNode
}) {

  const router = useRouter()
  const pathname = usePathname()
  const auth = useAuth()
const isRecoveryFlow =
  typeof window !== 'undefined' &&
  window.location.hash.includes('type=recovery')
  /* ================= DEBUG ================= */

  useEffect(() => {
    console.log('➡ PATH:', pathname)
  }, [pathname])

  /* ================= PUBLIC ROUTES ================= */
const isRecovery =
  typeof window !== 'undefined' &&
  window.location.hash.includes('type=recovery')
  const isPublicRoute =
    pathname === '/login' ||
    pathname.startsWith('/activate') ||
    pathname === '/billing' ||
    isRecovery 

  /* ================= START AUTH ENGINE ================= */

  useEffect(() => {
    startAuthEngine()
  }, [])
useEffect(() => {

  if (typeof window === 'undefined') return

  const hash = window.location.hash

  if (!hash) return

  const params = new URLSearchParams(hash.replace('#',''))

  const type = params.get('type')

  if (type !== 'recovery') return

  console.log('Recovery session detected')

  router.replace('/reset-password')

}, [router])
  /* ================= REDIRECT UNAUTH ================= */

  useEffect(() => {
    if (
      auth.state === 'unauthenticated' &&
      !isPublicRoute
    ) {
      router.replace('/login')
    }
  }, [auth.state, router, isPublicRoute])

  /* =====================================================
     ✅ ROOT LANDING RESOLVER (NEW — IMPORTANT)
  ===================================================== */

  useEffect(() => {

    if (auth.state !== 'authenticated'|| isRecoveryFlow)
      return

    /* only decide landing at root */
    if (pathname !== '/')
      return

    const role = auth.role

    if (
      role === 'admin' ||
      role === 'org_admin'
    ) {
      router.replace('/admin')
      return
    }

    if (
      role === 'coach' ||
      role === 'staff' ||
      role === 'physio'
    ) {
      router.replace('/teams')
      return
    }

    if (role === 'tt_admin') {
      router.replace('/tt-admin')
    }

  }, [auth.state, auth.role, pathname, router, isRecoveryFlow])

  /* ================= BOOT STATE ================= */

  if (
    auth.state === 'booting' &&
    !isPublicRoute
  ) {
    return (
      <div style={{ padding: 40 }}>
        Securing…
      </div>
    )
  }

  /* ================= BLOCK PRIVATE ================= */

  if (
    auth.state !== 'authenticated' &&
    !isPublicRoute
  ) {
    return null
  }

  /* ================= ROLE ================= */

  const role = auth.role

  const isAdminUI =
    role === 'admin' ||
    role === 'org_admin' ||
    role === 'tt_admin'

  /* ================= FLOAT NAV VISIBILITY ================= */

  const hideFloating =
    pathname === '/login' ||
    pathname.startsWith('/activate') ||
    pathname.includes('/group-session/live')

  /* ================= RENDER ================= */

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
          🛡️
          </button>

          <button
            onClick={() => router.push('/athletes')}
            className="btn btn-outline"
          >
            🏃‍♂️
          </button>
          

          {isAdminUI && (
            <button
              onClick={() => router.push('/admin')}
              className="btn btn-outline"
            >
              🧑‍💼
            </button>
          )}

          <button
            onClick={async () => {

              const license =
                localStorage.getItem('tt_license_key')
              const device =
                localStorage.getItem('tt_device_id')
              const org =
                localStorage.getItem('tt_org_id')
              const expiry =
                localStorage.getItem('tt_expiry')

              await supabase.auth.signOut()

              localStorage.clear()

              if (license)
                localStorage.setItem('tt_license_key', license)
              if (device)
                localStorage.setItem('tt_device_id', device)
              if (org)
                localStorage.setItem('tt_org_id', org)
              if (expiry)
                localStorage.setItem('tt_expiry', expiry)

              clearCurrentUser()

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