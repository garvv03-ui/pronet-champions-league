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
    const reportType = searchParams.get('type') ?? 'members'
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')

    let data: Record<string, unknown>[] = []

    if (reportType === 'members') {
      const query = supabase
        .from('profiles')
        .select('id, full_name, email, mobile_number, team_name, current_rank, total_points, approved_activities, pending_activities, rejected_activities, join_date, is_active, role, referral_id, sponsor_name')
        .order('total_points', { ascending: false })

      const { data: rows, error } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      data = (rows ?? []) as Record<string, unknown>[]
    }

    if (reportType === 'activities') {
      const query = supabase
        .from('activities')
        .select(`
          id, activity_type, status, points_awarded, description,
          previous_followers, current_followers, social_media_platform,
          submitted_at, reviewed_at, rejection_reason,
          member:profiles!activities_member_id_fkey(full_name, email, team_name),
          reviewer:profiles!activities_reviewed_by_fkey(full_name)
        `)
        .order('submitted_at', { ascending: false })

      if (startDate) query = query.gte('submitted_at', startDate)
      if (endDate) query = query.lte('submitted_at', endDate)

      const { data: rows, error } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      data = (rows ?? []).map((r: Record<string, unknown>) => ({
        id: r.id,
        activity_type: r.activity_type,
        status: r.status,
        points_awarded: r.points_awarded,
        description: r.description,
        previous_followers: r.previous_followers,
        current_followers: r.current_followers,
        social_media_platform: r.social_media_platform,
        submitted_at: r.submitted_at,
        reviewed_at: r.reviewed_at,
        rejection_reason: r.rejection_reason,
        member_name: (r.member as { full_name: string } | null)?.full_name ?? '',
        member_email: (r.member as { email: string } | null)?.email ?? '',
        team_name: (r.member as { team_name: string } | null)?.team_name ?? '',
        reviewed_by: (r.reviewer as { full_name: string } | null)?.full_name ?? '',
      }))
    }

    if (reportType === 'points') {
      const query = supabase
        .from('points_ledger')
        .select(`
          id, points, balance_after, description, transaction_type, created_at,
          member:profiles!points_ledger_member_id_fkey(full_name, email, team_name)
        `)
        .order('created_at', { ascending: false })

      if (startDate) query = query.gte('created_at', startDate)
      if (endDate) query = query.lte('created_at', endDate)

      const { data: rows, error } = await query
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      data = (rows ?? []).map((r: Record<string, unknown>) => ({
        id: r.id,
        points: r.points,
        balance_after: r.balance_after,
        description: r.description,
        transaction_type: r.transaction_type,
        created_at: r.created_at,
        member_name: (r.member as { full_name: string } | null)?.full_name ?? '',
        member_email: (r.member as { email: string } | null)?.email ?? '',
        team_name: (r.member as { team_name: string } | null)?.team_name ?? '',
      }))
    }

    if (reportType === 'rewards') {
      const { data: rows, error } = await supabase
        .from('member_rewards')
        .select(`
          id, reward_type, points_at_unlock, unlocked_at, expires_at, is_claimed,
          member:profiles!member_rewards_member_id_fkey(full_name, email, team_name),
          reward:rewards(name, required_points)
        `)
        .order('unlocked_at', { ascending: false })

      if (error) return NextResponse.json({ error: error.message }, { status: 400 })

      data = (rows ?? []).map((r: Record<string, unknown>) => ({
        id: r.id,
        reward_type: r.reward_type,
        reward_name: (r.reward as { name: string } | null)?.name ?? '',
        required_points: (r.reward as { required_points: number } | null)?.required_points ?? 0,
        points_at_unlock: r.points_at_unlock,
        unlocked_at: r.unlocked_at,
        expires_at: r.expires_at,
        is_claimed: r.is_claimed,
        member_name: (r.member as { full_name: string } | null)?.full_name ?? '',
        member_email: (r.member as { email: string } | null)?.email ?? '',
        team_name: (r.member as { team_name: string } | null)?.team_name ?? '',
      }))
    }

    if (reportType === 'team_rankings') {
      const { data: rows, error } = await supabase.rpc('get_team_rankings')
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      data = (rows ?? []) as Record<string, unknown>[]
    }

    // Audit
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'export_generated',
      resource_type: 'reports',
      new_values: { report_type: reportType, start_date: startDate, end_date: endDate },
    })

    return NextResponse.json({ data, reportType, total: data.length })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}