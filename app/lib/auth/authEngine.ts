import { supabase } from '../cloud/supabaseClient'
import { enforceKill } from '../governance/killSwitch'
import { getDeviceIdentity } from '../governance/deviceIdentity'
import { setAuthority } from './authStore'


let started = false

export async function startAuthEngine() {

  if (started) return
  started = true

  try {

    await enforceKill()

    const storedOrg =
      localStorage.getItem('tt_org_id')

    const storedDevice =
      localStorage.getItem('tt_device_id')

    if (!storedOrg || !storedDevice) {
      setAuthority({
        state: 'unauthenticated',
        role: null,
        orgId: null,
      })
      return
    }

    /* ================= DEVICE VALIDATION ================= */

    if (storedDevice !== getDeviceIdentity()) {

      localStorage.clear()

      setAuthority({
        state: 'unauthenticated',
        role: null,
        orgId: null,
      })

      return
    }

    /* =====================================================
       ✅ DEVICE ADMIN (ACTIVATION OWNER)
    ===================================================== */

    const adminRaw =
      localStorage.getItem('tt_admin_session')

    if (adminRaw) {

      try {

        const admin = JSON.parse(adminRaw)

        setAuthority({
          state: 'authenticated',
          role: admin.role || 'org_admin',
          orgId: admin.orgId || storedOrg,
        })

        return

      } catch {
        localStorage.removeItem(
          'tt_admin_session'
        )
      }
    }

    /* =====================================================
       ✅ STAFF SESSION
    ===================================================== */

    const staffRaw =
      localStorage.getItem('tt_staff_session')

    if (staffRaw) {

      try {

        const staff = JSON.parse(staffRaw)

        setAuthority({
          state: 'authenticated',
          role: staff.role,
          orgId: staff.orgId,
        })

        return

      } catch {
        localStorage.removeItem(
          'tt_staff_session'
        )
      }
    }

    /* =====================================================
       ✅ SUPABASE ADMIN FALLBACK
    ===================================================== */

    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {

      setAuthority({
        state: 'unauthenticated',
        role: null,
        orgId: null,
      })

      return
    }

    const { data: profile } =
      await supabase
        .from('profiles')
        .select('role, org_id')
        .eq('id', session.user.id)
        .maybeSingle()

    if (!profile) {
      setAuthority({
        state: 'unauthenticated',
        role: null,
        orgId: null,
      })
      return
    }

    /* ✅ Persist runtime admin session */

    localStorage.setItem(
      'tt_admin_session',
      JSON.stringify({
        role: profile.role,
        orgId: profile.org_id,
      })
    )

    setAuthority({
      state: 'authenticated',
      role: profile.role,
      orgId: profile.org_id,
    })

  } catch {

    setAuthority({
      state: 'unauthenticated',
      role: null,
      orgId: null,
    })
  }
}

/* =====================================================
   ✅ SAFE REFRESH (NO RACE)
===================================================== */

export async function refreshAuth() {

  started = false
  await startAuthEngine()

}