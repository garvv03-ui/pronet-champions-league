import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const view = searchParams.get('view')

    if (view === 'rankings') {
      const { data, error } = await supabase.rpc('get_team_rankings')
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ data: data ?? [] })
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('team_name')
      .not('team_name', 'is', null)
      .neq('team_name', '')
      .eq('role', 'member')
      .eq('is_active', true)

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    const teams = [...new Set(data?.map((p) => p.team_name).filter(Boolean) ?? [])]

    return NextResponse.json({ data: teams })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}