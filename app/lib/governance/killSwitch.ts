import { getLicense } from '../governance/licenseStore'
import { logAudit } from './auditLog'
import { supabase } from '../cloud/supabaseClient'

export type KillReason =
  | 'ADMIN_KILL'
  | 'LICENSE_EXPIRED'
  | 'DEVICE_REVOKED'
  | 'ORG_DISABLED'
  | 'UNKNOWN'

/**
 * ---------------------------------------------------------
 * ENTERPRISE KILL CHECK
 * Cloud is authority.
 * Local license only allows boot during activation.
 * ---------------------------------------------------------
 */
export async function isKilled(): Promise<{
  killed: boolean
  reason?: KillReason
}> {

  // ✅ allow activation screen before license exists
  const license = await getLicense()
  if (!license) {
    return { killed: false }
  }

  const deviceId = localStorage.getItem('tt_device_id')

  if (!deviceId) {
    return { killed: true, reason: 'DEVICE_REVOKED' }
  }

  try {

    /**
     * device_registry_view MUST expose:
     *  - approved
     *  - org_status
     *  - org_expires_at
     *  - org_killed
     */
    const { data, error } = await supabase
      .from('device_registry_view')
      .select(`
        approved,
        org_status,
        org_expires_at,
        org_killed
      `)
      .eq('device_id', deviceId)
      .single()

    // =====================================================
    // DEVICE UNKNOWN OR REMOVED
    // =====================================================
    if (error || !data) {
      return { killed: true, reason: 'DEVICE_REVOKED' }
    }

    // =====================================================
    // DEVICE APPROVAL CHECK
    // =====================================================
    if (!data.approved) {
      return { killed: true, reason: 'DEVICE_REVOKED' }
    }

    // =====================================================
    // ADMIN GLOBAL KILL
    // =====================================================
    if (data.org_killed === true) {
      return { killed: true, reason: 'ADMIN_KILL' }
    }

    // =====================================================
    // ORG STATUS CONTROL
    // =====================================================
    if (data.org_status !== 'active') {
      return { killed: true, reason: 'ORG_DISABLED' }
    }

    // =====================================================
    // LICENSE EXPIRY
    // =====================================================
    if (
      data.org_expires_at &&
      Date.now() >
        new Date(data.org_expires_at).getTime()
    ) {
      return { killed: true, reason: 'LICENSE_EXPIRED' }
    }

  } catch (err) {
    console.error('Kill switch check failed:', err)

    // Enterprise-safe default:
    // if authority cannot be verified → deny access
    return { killed: true, reason: 'UNKNOWN' }
  }

  return { killed: false }
}

/**
 * ---------------------------------------------------------
 * HARD ENFORCEMENT
 * ---------------------------------------------------------
 */
export async function enforceKill() {

  const status = await isKilled()

  if (status.killed) {

    await logAudit(
      'KILL_SWITCH_TRIGGERED',
      'Kill switch activated',
      {
        reason: status.reason,
        severity: 'critical'
      }
    )

    throw new Error('APP_KILLED')
  }
}
