import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { LeaderboardTable } from '@/components/leaderboard/LeaderboardTable'

export default async function MemberLeaderboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: leaderboard } = await supabase.rpc('get_leaderboard', {
    p_limit: 100,
    p_offset: 0,
  })

  return (
    <DashboardLayout role="member" title="Leaderboard">
      <LeaderboardTable data={leaderboard ?? []} />
    </DashboardLayout>
  )
}