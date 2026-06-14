import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { LeaderboardTable } from '@/components/leaderboard/LeaderboardTable'
import { ExportButton } from '@/components/shared/ExportButton'

export default async function AdminLeaderboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: actor } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!actor || !['admin', 'super_admin'].includes(actor.role)) redirect('/member')

  const { data: leaderboard } = await supabase.rpc('get_leaderboard', {
    p_limit: 100,
    p_offset: 0,
  })

  return (
    <DashboardLayout role="admin" title="Leaderboard">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Full member leaderboard ranking
          </p>
          <ExportButton reportType="members" label="Export" />
        </div>
        <LeaderboardTable data={leaderboard ?? []} />
      </div>
    </DashboardLayout>
  )
}