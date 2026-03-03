import { supabase } from './supabaseClient'

export async function getTeamSessions(teamId: string) {

  /* 1️⃣ Load athlete ids in that team */
  const { data: athletes, error: athleteError } = await supabase
    .from('athletes')
    .select('id')
    .eq('team_id', teamId)

  if (athleteError) throw athleteError
  if (!athletes || athletes.length === 0) return []

  const athleteIds = athletes.map(a => a.id)

  /* 2️⃣ Load sessions for those athletes */
  const { data, error } = await supabase
    .from('sessions')
    .select(`
      *,
      athletes (
        full_name
      )
    `)
    .in('athlete_id', athleteIds)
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