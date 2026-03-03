import { supabase } from './supabaseClient'
import { getDeviceIdentity } from '../governance/deviceIdentity'


export async function getOrgId(): Promise<string | null> {

  /* 1️⃣ Try authenticated user */
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session?.user?.id) {
    const { data } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('id', session.user.id)
      .single()


    if (data?.org_id) return data.org_id
  }

  /* 2️⃣ FALLBACK → DEVICE ORG */
  const deviceId = await getDeviceIdentity()

  const { data } = await supabase
    .from('devices')
    .select('org_id')
    .eq('device_id', deviceId)
    .single()

  return data?.org_id ?? null
}

