import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { calculatePoints } from '@/lib/points/calculator'
import { evaluateAllBadges } from '@/lib/badges/engine'

export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') ?? '1')
    const pageSize = parseInt(searchParams.get('pageSize') ?? '10')
    const status = searchParams.get('status')
    const activityType = searchParams.get('activity_type')
    const memberId = searchParams.get('member_id')
    const startDate = searchParams.get('start_date')
    const endDate = searchParams.get('end_date')
    const search = searchParams.get('search')

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin'

    const from = (page - 1) * pageSize
    const to = from + pageSize - 1

    let query = supabase
      .from('activities')
      .select(
        `
        *,
        member:profiles!activities_member_id_fkey(id, full_name, email, team_name, current_rank, profile_picture),
        reviewer:profiles!activities_reviewed_by_fkey(id, full_name, email)
      `,
        { count: 'exact' }
      )
      .order('submitted_at', { ascending: false })
      .range(from, to)

    if (!isAdmin) {
      query = query.eq('member_id', user.id)
    } else if (memberId) {
      query = query.eq('member_id', memberId)
    }

    if (status) query = query.eq('status', status)
    if (activityType) query = query.eq('activity_type', activityType)
    if (startDate) query = query.gte('submitted_at', startDate)
    if (endDate) query = query.lte('submitted_at', endDate)
    if (search && isAdmin) {
      query = query.ilike('description', `%${search}%`)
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

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const {
      activity_type,
      description,
      proof_url,
      proof_file_name,
      previous_followers,
      current_followers,
      social_media_platform,
    } = body

    if (!activity_type) {
      return NextResponse.json({ error: 'Activity type is required' }, { status: 400 })
    }

    // Validate social media fields
    if (activity_type === 'social_media_promotion') {
      if (previous_followers === undefined || current_followers === undefined) {
        return NextResponse.json(
          { error: 'Follower counts are required for social media promotion' },
          { status: 400 }
        )
      }
    }

    // Validate proof requirement
    const proofRequiredTypes = [
      'new_joining_direct',
      'invitation_screenshot',
      'social_media_promotion',
      'rank_upgrade',
    ]
    if (proofRequiredTypes.includes(activity_type) && !proof_url) {
      return NextResponse.json(
        { error: 'Proof upload is required for this activity type' },
        { status: 400 }
      )
    }

    const { data: activity, error } = await supabase
      .from('activities')
      .insert({
        member_id: user.id,
        activity_type,
        description: description || null,
        proof_url: proof_url || null,
        proof_file_name: proof_file_name || null,
        previous_followers: previous_followers ?? null,
        current_followers: current_followers ?? null,
        social_media_platform: social_media_platform || null,
        status: 'pending',
        points_awarded: 0,
        submitted_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 400 })

    // Update pending count on profile
    //await supabase.rpc('increment_pending_activities' as never, {
      //p_member_id: user.id,
    //} as never).catch(() => {
      // fallback manual update
     // supabase
       // .from('profiles')
    //    .update({ pending_activities: supabase.rpc('pending_activities' as never) } as never)
     //   .eq('id', user.id)
   // })
   // Temporary fix until RPC functions are created
const { data: profile } = await supabase
  .from('profiles')
  .select('pending_activities')
  .eq('id', user.id)
  .single()

if (profile) {
  await supabase
    .from('profiles')
    .update({
      pending_activities: (profile.pending_activities ?? 0) + 1,
    })
    .eq('id', user.id)
}

    // Direct increment approach
  //  await supabase
  //    .from('profiles')
  //    .select('pending_activities')
  //    .eq('id', user.id)
  //    .single()
  //    .then(({ data: p }) => {
  //      if (p) {
  //        supabase
   //         .from('profiles')
  //          .update({ pending_activities: (p.pending_activities ?? 0) + 1 })
      //      .eq('id', user.id)
    //    }
  //    })

    // Audit log
    await supabase.from('audit_logs').insert({
      actor_id: user.id,
      action: 'activity_submitted',
      resource_type: 'activities',
      resource_id: activity.id,
      new_values: { activity_type, status: 'pending' },
    })

    // Check badges after submission
    const { data: allActivities } = await supabase
      .from('activities')
      .select('*')
      .eq('member_id', user.id)

    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (allActivities && profileData) {
      const earnedBadgeTypes = evaluateAllBadges(profileData as never, allActivities as never)
      const { data: existingBadges } = await supabase
        .from('member_badges')
        .select('badge_type')
        .eq('member_id', user.id)

      const existingTypes = new Set((existingBadges ?? []).map((b: { badge_type: string }) => b.badge_type))
      for (const badgeType of earnedBadgeTypes) {
        if (!existingTypes.has(badgeType)) {
          await supabase.rpc('award_badge', {
            p_member_id: user.id,
            p_badge_type: badgeType,
          })
        }
      }
    }

    return NextResponse.json({ success: true, data: activity }, { status: 201 })
  } catch (err) {
    console.error('Activity POST error:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}