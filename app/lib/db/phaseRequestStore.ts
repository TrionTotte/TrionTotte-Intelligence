import { supabase } from '../cloud/supabaseClient'

/* =====================================================
   ORG RESOLUTION
===================================================== */

function resolveOrgId(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('tt_org_id')
}

/* =====================================================
   PHASE REQUEST STORE
===================================================== */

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

    const orgId = resolveOrgId()
    if (!orgId) {
      console.warn('No orgId — phase request aborted')
      return
    }

    const { error } = await supabase
      .from('phase_requests')
      .insert({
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
      throw error
    }
  },

  /* ================= GET PENDING ================= */
  async listPending() {

    const orgId = resolveOrgId()
    if (!orgId) return []

    const { data, error } = await supabase
      .from('phase_requests')
      .select('*')
      .eq('org_id', orgId)
      .eq('status', 'pending')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Phase request load failed:', error)
      return []
    }

    return data ?? []
  },

  /* ================= APPROVE ================= */
  async approve(request: any) {

    const orgId = resolveOrgId()
    if (!orgId) return

    try {

      /* ✅ Update athlete phase locally + cloud */
      const { athleteStore } =
        await import('./athleteStore')

      await athleteStore.update(
        request.athlete_id,
        { seasonPhase: request.to_phase }
      )

      /* ✅ Mark request approved */
      const { error } = await supabase
        .from('phase_requests')
        .update({
          status: 'approved',
          processed_at: Date.now()
        })
        .eq('id', request.id)
        .eq('org_id', orgId)

      if (error) throw error

    } catch (err) {
      console.error('Approve phase request failed:', err)
    }
  },

  /* ================= REJECT ================= */
  async reject(requestId: string) {

    const orgId = resolveOrgId()
    if (!orgId) return

    const { error } = await supabase
      .from('phase_requests')
      .update({
        status: 'rejected',
        processed_at: Date.now()
      })
      .eq('id', requestId)
      .eq('org_id', orgId)

    if (error) {
      console.error('Reject phase request failed:', error)
    }
  }
}