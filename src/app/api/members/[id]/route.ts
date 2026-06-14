import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    const isAdmin = actor?.role === 'admin' || actor?.role === 'super_admin'
    const isSelf = user.id === id

    if (!isAdmin && !isSelf) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', id)
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 404 })

    return NextResponse.json({ data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    const isAdmin = actor?.role === 'admin' || actor?.role === 'super_admin'
    const isSuperAdmin = actor?.role === 'super_admin'

    if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await request.json()
    const { data: existing } = await supabase
      .from('profiles')
      .select('role, total_points')
      .eq('id', id)
      .single()

    if (!existing) return NextResponse.json({ error: 'Member not found' }, { status: 404 })

    // Only super_admin can change roles
    if (body.role && body.role !== existing.role && !isSuperAdmin) {
      return NextResponse.json({ error: 'Only super admin can change roles' }, { status: 403 })
    }

    const allowedFields = [
      'full_name',
      'mobile_number',
      'sponsor_name',
      'team_name',
      'current_rank',
      'is_active',
      'role',
    ]

    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
    for (const field of allowedFields) {
      if (field in body) updates[field] = body[field]
    }

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // Audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: body.role && body.role !== existing.role ? 'role_changed' : 'user_updated',
      resource_type: 'profiles',
      resource_id: id,
      old_values: existing,
      new_values: updates,
    })

    return NextResponse.json({ success: true, data })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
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

    if (actor?.role !== 'super_admin') {
      return NextResponse.json({ error: 'Only super admin can delete members' }, { status: 403 })
    }

    if (id === user.id) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 })
    }

    const { error } = await supabase.from('profiles').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'user_deleted',
      resource_type: 'profiles',
      resource_id: id,
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}