import { getLicense } from '../db/licenseStore'
import { getDeviceId } from './deviceIdentity'
import { logAudit } from './auditLog'

/**

* LICENSE VALIDATION ENGINE
* ---
* Runs at app boot inside SecurityShell.
* Blocks access if:
* * No license stored
* * Expired
* * Device not authorised
    */

export async function validateLicense(): Promise<boolean> {
try {
const license = await getLicense()
const deviceId = await getDeviceId()

/* ===============================
   NO LICENSE SAVED
=============================== */
if (!license) {
  await logAudit('LICENSE_MISSING', 'No license found on device')
  return false
}

/* ===============================
   LICENSE EXPIRED
=============================== */
if (Date.now() > license.expiresAt) {
  await logAudit('LICENSE_EXPIRED', 'License expired', {
    expiresAt: license.expiresAt,
  })
  return false
}

/* ===============================
   DEVICE NOT AUTHORISED
=============================== */
if (!license.allowedDevices.includes(deviceId)) {
  await logAudit('DEVICE_NOT_AUTHORISED', 'Device not in license', {
    deviceId,
  })
  return false
}

/* ===============================
   VALID LICENSE
=============================== */
return true

} catch (err) {
console.error('License validation error:', err)

await logAudit('LICENSE_CHECK_FAILED', 'License validation crashed', {
  error: String(err),
})

return false

}
}
