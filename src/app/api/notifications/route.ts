import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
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

    const body = await request.json()
    const { member_ids, type, title, message, metadata, send_to_all } = body

    if (!type || !title || !message) {
      return NextResponse.json(
        { error: 'type, title, and message are required' },
        { status: 400 }
      )
    }

    let targetIds: string[] = member_ids ?? []

    if (send_to_all) {
      const { data: members } = await supabase
        .from('profiles')
        .select('id')
        .eq('role', 'member')
        .eq('is_active', true)
      targetIds = (members ?? []).map((m: { id: string }) => m.id)
    }

    if (targetIds.length === 0) {
      return NextResponse.json({ error: 'No recipients specified' }, { status: 400 })
    }

    const notifications = targetIds.map((memberId) => ({
      member_id: memberId,
      type,
      title,
      message,
      metadata: metadata ?? {},
    }))

    const { error } = await supabase.from('notifications').insert(notifications)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'user_updated',
      resource_type: 'notifications',
      new_values: { type, title, recipient_count: targetIds.length },
    })

    return NextResponse.json({ success: true, sent_to: targetIds.length })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const memberId = searchParams.get('member_id') ?? user.id
    const page = parseInt(searchParams.get('page') ?? '1')
    const pageSize = parseInt(searchParams.get('pageSize') ?? '20')

    const { data: actor } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isAdmin = actor?.role === 'admin' || actor?.role === 'super_admin'
    if (!isAdmin && memberId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    const { data, error, count } = await supabase
      .from('notifications')
      .select('*', { count: 'exact' })
      .eq('member_id', memberId)
      .order('created_at', { ascending: false })
      .range(from, to)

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