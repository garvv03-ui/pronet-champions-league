import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { evaluateAllBadges } from '@/lib/badges/engine'
export async function GET(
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

    const { data, error } = await supabase
      .from('activities')
      .select(
        `*, member:profiles!activities_member_id_fkey(*), reviewer:profiles!activities_reviewed_by_fkey(id, full_name, email)`
      )
      .eq('id', id)
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 404 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin'
    if (!isAdmin && data.member_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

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

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin'
    const body = await request.json()

 if (body.action === 'approve') {
  if (!isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { data, error } = await supabase.rpc('approve_activity', {
    p_activity_id: id,
    p_admin_id: user.id,
    p_admin_notes: body.admin_notes ?? null,
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  // Get activity owner
  const { data: activity } = await supabase
    .from('activities')
    .select('member_id')
    .eq('id', id)
    .single()

  if (activity) {
    const memberId = activity.member_id

    // Latest profile
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', memberId)
      .single()

    // All member activities
    const { data: allActivities } = await supabase
      .from('activities')
      .select('*')
      .eq('member_id', memberId)

    if (profileData && allActivities) {
      const earnedBadgeTypes = evaluateAllBadges(
        profileData as never,
        allActivities as never
      )

      const { data: existingBadges } = await supabase
        .from('member_badges')
        .select('badge_type')
        .eq('member_id', memberId)

      const existingTypes = new Set(
        (existingBadges ?? []).map(
          (b: { badge_type: string }) => b.badge_type
        )
      )

      for (const badgeType of earnedBadgeTypes) {
        if (!existingTypes.has(badgeType)) {
          await supabase.rpc('award_badge', {
            p_member_id: memberId,
            p_badge_type: badgeType,
          })
        }
      }
    }
  }

  await supabase.from('audit_logs').insert({
    actor_id: user.id,
    action: 'activity_approved',
    resource_type: 'activities',
    resource_id: id,
    new_values: {
      status: 'approved',
      admin_notes: body.admin_notes,
    },
  })

  return NextResponse.json({
    success: true,
    data,
  })
}

    if (body.action === 'reject') {
      if (!isAdmin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      if (!body.rejection_reason) {
        return NextResponse.json({ error: 'Rejection reason is required' }, { status: 400 })
      }

      const { data, error } = await supabase.rpc('reject_activity', {
        p_activity_id: id,
        p_admin_id: user.id,
        p_rejection_reason: body.rejection_reason,
      })

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      await supabase.from('audit_logs').insert({
        actor_id: user.id,
        action: 'activity_rejected',
        resource_type: 'activities',
        resource_id: id,
        new_values: { status: 'rejected', rejection_reason: body.rejection_reason },
      })

      return NextResponse.json({ success: true, data })
    }

    // Member updating own pending activity
    const { data: existing } = await supabase
      .from('activities')
      .select('member_id, status')
      .eq('id', id)
      .single()

    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (!isAdmin && existing.member_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!isAdmin && existing.status !== 'pending') {
      return NextResponse.json({ error: 'Cannot edit non-pending activity' }, { status: 400 })
    }

    const allowedFields = [
      'description',
      'proof_url',
      'proof_file_name',
      'previous_followers',
      'current_followers',
      'social_media_platform',
    ]
    const updates: Record<string, unknown> = {}
    for (const field of allowedFields) {
      if (field in body) updates[field] = body[field]
    }
    updates.updated_at = new Date().toISOString()

    const { data: updated, error } = await supabase
      .from('activities')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    return NextResponse.json({ success: true, data: updated })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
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

    const { data: activity } = await supabase
      .from('activities')
      .select('member_id, status, proof_url, proof_file_name')
      .eq('id', id)
      .single()

    if (!activity) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin'

    if (!isAdmin && activity.member_id !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    if (!isAdmin && activity.status !== 'pending') {
      return NextResponse.json({ error: 'Cannot delete non-pending activity' }, { status: 400 })
    }

    const { error } = await supabase.from('activities').delete().eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // Update pending count
    await supabase
      .from('profiles')
      .select('pending_activities')
      .eq('id', activity.member_id)
      .single()
      .then(({ data: p }) => {
        if (p) {
          supabase
            .from('profiles')
            .update({ pending_activities: Math.max((p.pending_activities ?? 1) - 1, 0) })
            .eq('id', activity.member_id)
        }
      })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}