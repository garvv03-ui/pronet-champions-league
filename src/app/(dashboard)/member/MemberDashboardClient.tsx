'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Activity, Gift, Trophy, ArrowRight, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { PointsCard } from '@/components/member/PointsCard'
import { RewardProgress } from '@/components/member/RewardProgress'
import { ActivityHistory } from '@/components/member/ActivityHistory'
import { StatCard } from '@/components/dashboard/StatCard'
import { RewardCountdowns } from '@/components/shared/CountdownTimer'
import { useActivities } from '@/hooks/useActivities'
import { useRewards } from '@/hooks/useRewards'
import type { Profile, SubmissionStatus } from '@/types'

interface MemberDashboardClientProps {
  initialProfile: Profile
}

export function MemberDashboardClient({ initialProfile }: MemberDashboardClientProps) {
  const [activityPage, setActivityPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | 'all'>('all')

  const {
    activities,
    total,
    totalPages,
    isLoading: activitiesLoading,
  } = useActivities({
    page: activityPage,
    pageSize: 5,
    status: statusFilter === 'all' ? undefined : statusFilter,
  })

  const {
    progress,
    memberRewards,
    nextReward,
    isLoading: rewardsLoading,
  } = useRewards()

  const todayCount = activities.filter((a) => {
    const today = new Date().toDateString()
    return new Date(a.submitted_at).toDateString() === today
  }).length

  return (
    <DashboardLayout role="member" title="Dashboard">
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Welcome Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 p-5 sm:p-6 text-white shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-indigo-200 text-sm">Welcome back 👋</p>
              <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
                {initialProfile.full_name}
              </h2>
              <p className="text-indigo-200 text-sm mt-1">
                {initialProfile.team_name
                  ? `Team: ${initialProfile.team_name} · `
                  : ''}
                {initialProfile.current_rank}
              </p>
            </div>
            <Button
              asChild
              className="bg-white text-indigo-700 hover:bg-indigo-50 font-semibold shadow-md w-full sm:w-auto flex-shrink-0"
            >
              <Link href="/member/activities/new">
                <Plus className="h-4 w-4 mr-1.5" />
                Submit Activity
              </Link>
            </Button>
          </div>
        </div>

        {/* Points Overview */}
        <PointsCard profile={initialProfile} />

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard
            title="Today"
            value={todayCount}
            icon={Activity}
            color="indigo"
            subtitle="Activities today"
          />
          <StatCard
            title="Pending"
            value={initialProfile.pending_activities}
            icon={Zap}
            color="yellow"
            subtitle="Awaiting approval"
          />
          <StatCard
            title="Rewards"
            value={progress.filter((p) => p.is_unlocked).length}
            icon={Gift}
            color="green"
            subtitle={`of ${progress.length} total`}
          />
          <StatCard
            title="Points"
            value={initialProfile.total_points}
            icon={Trophy}
            color="purple"
            subtitle="Lifetime earned"
          />
        </div>

        {/* Reward Countdowns */}
        {memberRewards.length > 0 && (
          <RewardCountdowns memberRewards={memberRewards as never} />
        )}

        {/* Reward Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Reward Progress
            </h3>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-indigo-600 dark:text-indigo-400"
            >
              <Link href="/member/rewards">
                View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
          </div>
          <RewardProgress progress={progress} isLoading={rewardsLoading} />
        </div>

        {/* Next Reward Nudge */}
        {nextReward && !rewardsLoading && (
          <Card className="border-0 shadow-sm bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20">
            <CardContent className="p-4 flex items-center gap-3 sm:gap-4">
              <span className="text-2xl sm:text-3xl flex-shrink-0">
                {nextReward.reward.name.includes('Goa')
                  ? '🏖️'
                  : nextReward.reward.name.includes('Launch')
                  ? '🎉'
                  : '✈️'}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                  {nextReward.points_needed} pts away from {nextReward.reward.name}!
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Keep submitting activities to unlock this reward
                </p>
              </div>
              <Button
                asChild
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white flex-shrink-0"
              >
                <Link href="/member/activities/new">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Submit
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Activity History */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Recent Activities
            </h3>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="text-indigo-600 dark:text-indigo-400"
            >
              <Link href="/member/activities">
                View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
          </div>
          <ActivityHistory
            activities={activities}
            total={total}
            totalPages={totalPages}
            currentPage={activityPage}
            isLoading={activitiesLoading}
            onPageChange={setActivityPage}
            onStatusFilter={setStatusFilter}
            statusFilter={statusFilter}
          />
        </div>
      </div>
    </DashboardLayout>
  )
}