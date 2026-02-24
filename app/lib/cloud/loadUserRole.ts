import { supabase } from './supabaseClient'

export async function loadUserRole() {
  try {
    const { data: userData } = await supabase.auth.getUser()
    const user = userData?.user
    if (!user) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role) {
      localStorage.setItem('tt_role', profile.role)
    }
  } catch (e) {
    console.log('Role load failed')
  }
}
