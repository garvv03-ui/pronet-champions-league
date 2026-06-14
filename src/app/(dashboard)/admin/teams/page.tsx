'use client'

import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { TeamRankings } from '@/components/admin/TeamRankings'
import { ExportButton } from '@/components/shared/ExportButton'
import { useTeamRankings } from '@/hooks/useLeaderboard'

export default function AdminTeamsPage() {
  const { rankings, isLoading } = useTeamRankings()

  return (
    <DashboardLayout role="admin" title="Team Rankings">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Team performance by total points
          </p>
          <ExportButton reportType="team_rankings" label="Export" />
        </div>
        <TeamRankings rankings={rankings} isLoading={isLoading} />
      </div>
    </DashboardLayout>
  )
}