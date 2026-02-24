import { supabase } from '../cloud/supabaseClient'
import { getOrgId } from '../cloud/getOrgId'

export const phaseRequestStore = {
  /* ================= CREATE REQUEST ================= */
  async createRequest({
    athleteId,
    athleteName,
    fromPhase,
    toPhase,
    requestedBy
  }: {
    athleteId: string
    athleteName: string
    fromPhase: string
    toPhase: string
    requestedBy: string
  }) {
    const orgId = getOrgId()
    if (!orgId) return

    const { error } = await supabase.from('phase_requests').insert({
      org_id: orgId,
      athlete_id: athleteId,
      athlete_name: athleteName,
      from_phase: fromPhase,
      to_phase: toPhase,
      requested_by: requestedBy,
      status: 'pending',
      created_at: Date.now()
    })

    if (error) {
      console.error('Phase request create failed:', error)
    }
  },

  /* ================= GET PENDING ================= */
  async listPending() {
    const orgId = getOrgId()
    if (!orgId) return []

    const { data } = await supabase
      .from('phase_requests')
      .select('*')
      .eq('org_id', orgId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    return data || []
  },

  /* ================= APPROVE ================= */
  async approve(request: any) {
    const orgId = getOrgId()
    if (!orgId) return

    // 1️⃣ Move athlete phase
    const { athleteStore } = await import('./athleteStore')

    await athleteStore.update(request.athlete_id, {
      seasonPhase: request.to_phase
    })

    // 2️⃣ Mark request approved
    await supabase
      .from('phase_requests')
      .update({ status: 'approved' })
      .eq('id', request.id)
      .eq('org_id', orgId)
  },

  /* ================= REJECT ================= */
  async reject(requestId: string) {
    const orgId = getOrgId()
    if (!orgId) return

    await supabase
      .from('phase_requests')
      .update({ status: 'rejected' })
      .eq('id', requestId)
      .eq('org_id', orgId)
  }
}
