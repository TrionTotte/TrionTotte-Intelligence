import { supabase } from './supabaseClient'

export async function getTeamSessions(teamId: string) {
  const { data, error } = await supabase
    .from('sessions')
    .select(`
      *,
      athletes!inner (
        id,
        full_name,
        team_id
      )
    `)
    .eq('athletes.team_id', teamId)
    .order('created_at', { ascending: false })

  if (error) throw error

  return (
    data?.map((s: any) => ({
      ...s,
      date: s.created_at,
      athleteName: s.athletes?.full_name || 'Unknown'
    })) ?? []
  )
}