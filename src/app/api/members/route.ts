import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: actor } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!actor || !['admin', 'super_admin'].includes(actor.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') ?? '1')
    const pageSize = parseInt(searchParams.get('pageSize') ?? '20')
    const search = searchParams.get('search') ?? ''
    const role = searchParams.get('role')
    const teamName = searchParams.get('team_name')
    const isActive = searchParams.get('is_active')
    const sortField = searchParams.get('sort_field') ?? 'total_points'
    const sortDir = searchParams.get('sort_dir') ?? 'desc'

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    let query = supabase
      .from('profiles')
      .select('*', { count: 'exact' })
      .order(sortField, { ascending: sortDir === 'asc' })
      .range(from, to)

    if (search) {
      query = query.or(
        `full_name.ilike.%${search}%,email.ilike.%${search}%,team_name.ilike.%${search}%,referral_id.ilike.%${search}%`
      )
    }
    if (role) query = query.eq('role', role)
    if (teamName) query = query.eq('team_name', teamName)
    if (isActive !== null && isActive !== '') {
      query = query.eq('is_active', isActive === 'true')
    }

    const { data, error, count } = await query

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({
      data,
      total: count ?? 0,
      page,
      pageSize,
      totalPages: Math.ceil((count ?? 0) / pageSize),
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}