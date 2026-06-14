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
    const memberId = searchParams.get('member_id') ?? user.id

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isAdmin = profile?.role === 'admin' || profile?.role === 'super_admin'
    if (!isAdmin && memberId !== user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const [rewardsRes, memberRewardsRes, memberProfileRes] = await Promise.all([
      supabase.from('rewards').select('*').eq('is_active', true).order('required_points'),
      supabase
        .from('member_rewards')
        .select('*, reward:rewards(*)')
        .eq('member_id', memberId),
      supabase.from('profiles').select('total_points').eq('id', memberId).single(),
    ])

    return NextResponse.json({
      rewards: rewardsRes.data ?? [],
      memberRewards: memberRewardsRes.data ?? [],
      currentPoints: memberProfileRes.data?.total_points ?? 0,
    })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}