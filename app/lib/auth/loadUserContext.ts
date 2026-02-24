import { supabase } from '../cloud/supabaseClient'
import { getDeviceId } from '../security/getDeviceId'

export async function loadUserContext() {

  // 1️⃣ get logged user
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return null
  }

  // 2️⃣ fetch authority profile
  const { data, error } = await supabase
    .from('users')
    .select('role, org_id, full_name')
    .eq('id', user.id)
    .single()

  if (error || !data) {
    return null
  }

  // 3️⃣ store fresh session context
  localStorage.setItem('tt_role', data.role)
  localStorage.setItem('tt_org_id', data.org_id)
  localStorage.setItem('tt_user_id', user.id)

  // ✅ DEVICE REGISTRATION
  const deviceId = getDeviceId()

  if (deviceId) {

    // register device
    await fetch('/api/security/register-device', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user.id,
        orgId: data.org_id,
        deviceId
      })
    })

    // ✅ verify approval
    const check = await fetch('/api/security/check-device', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user.id,
        deviceId
      })
    })

    const result = await check.json()

    if (!result.approved) {
      return {
        blocked: true
      }
    }
  }

  return {
    id: user.id,
    role: data.role,
    orgId: data.org_id,
    name: data.full_name
  }
}
