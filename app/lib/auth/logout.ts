import { supabase } from '../cloud/supabaseClient'

export async function logout() {
  // 1️⃣ end Supabase session
  await supabase.auth.signOut()

  // 2️⃣ remove ALL local authority
  localStorage.removeItem('tt_role')
  localStorage.removeItem('tt_org_id')
  localStorage.removeItem('tt_user_id')

  sessionStorage.clear()

  // 3️⃣ hard reset app state
  window.location.href = '/login'
}
