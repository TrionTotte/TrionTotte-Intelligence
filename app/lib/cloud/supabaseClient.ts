import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL!

const supabaseAnon =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

function getDeviceHeader() {
  if (typeof window === 'undefined') return ''

  return (
    localStorage.getItem('tt_device_id') || ''
  )
}

export const supabase = createClient(
  supabaseUrl,
  supabaseAnon,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storageKey: 'triontotte-auth',
    },

    global: {
      headers: {
        'x-device-id': getDeviceHeader(),
      },
    },
  }
)