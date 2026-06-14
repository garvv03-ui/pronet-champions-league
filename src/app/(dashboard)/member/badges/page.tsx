import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { Header } from '@/components/dashboard/Header'
import { AchievementBadges } from '@/components/badges/AchievementBadges'

export default async function MemberBadgesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [{ data: memberBadges }, { data: allBadges }] = await Promise.all([
    supabase
      .from('member_badges')
      .select('badge_type, earned_at')
      .eq('member_id', user.id),
    supabase.from('badges').select('*').eq('is_active', true).order('badge_type'),
  ])

  const earnedMap = new Map(
    (memberBadges ?? []).map((mb: { badge_type: string; earned_at: string }) => [
      mb.badge_type,
      mb.earned_at,
    ])
  )

  const badgesWithEarned = (allBadges ?? []).map(
    (b: {
      id: string
      badge_type: string
      name: string
      description: string
      icon: string
      color: string
      points_reward: number
      is_active: boolean
    }) => ({
      ...b,
      is_earned: earnedMap.has(b.badge_type),
      earned_at: earnedMap.get(b.badge_type),
    })
  )

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar role="member" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Achievements & Badges" />
        <main className="flex-1 overflow-y-auto p-6">
          <AchievementBadges badges={badgesWithEarned as never} showProgress />
        </main>
      </div>
    </div>
  )
}