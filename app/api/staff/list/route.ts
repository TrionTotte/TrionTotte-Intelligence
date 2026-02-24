import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {

  const { orgId } = await req.json()

  if (!orgId) {
    return Response.json(
      { error: 'Missing orgId' },
      { status: 400 }
    )
  }

  const { data, error } = await supabase
    .from('users')
    .select('id, full_name, role')
    .eq('org_id', orgId)

  if (error) {
    return Response.json(
      { error: error.message },
      { status: 500 }
    )
  }

  return Response.json(data)
}