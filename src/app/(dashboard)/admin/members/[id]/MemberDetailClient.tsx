'use client'

import { useState } from 'react'
import { ProfileCard } from '@/components/member/ProfileCard'
import { PointsCard } from '@/components/member/PointsCard'
import { ActivityHistory } from '@/components/member/ActivityHistory'
import { RewardProgress } from '@/components/member/RewardProgress'
import { useActivities } from '@/hooks/useActivities'
import { calculateAllRewardProgress } from '@/lib/rewards/engine'
import type { Profile, Reward, MemberReward, SubmissionStatus } from '@/types'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface MemberDetailClientProps {
  memberProfile: Profile
  rewards: Reward[]
  memberRewards: MemberReward[]
  actorRole: string
}

export function MemberDetailClient({
  memberProfile,
  rewards,
  memberRewards,
  actorRole,
}: MemberDetailClientProps) {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | 'all'>('all')

  const { activities, total, totalPages, isLoading } = useActivities({
    member_id: memberProfile.id,
    page,
    pageSize: 10,
    status: statusFilter === 'all' ? undefined : statusFilter,
  })

  const progress = calculateAllRewardProgress(
    rewards,
    memberProfile.total_points,
    memberRewards
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <ProfileCard
            profile={memberProfile}
            isOwnProfile={false}
          />
        </div>
        <div className="lg:col-span-2 space-y-4">
          <PointsCard profile={memberProfile} />
        </div>
      </div>

      <Tabs defaultValue="activities">
        <TabsList className="bg-gray-100 dark:bg-gray-800">
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
        </TabsList>

        <TabsContent value="activities" className="mt-4">
          <ActivityHistory
            activities={activities}
            total={total}
            totalPages={totalPages}
            currentPage={page}
            isLoading={isLoading}
            onPageChange={setPage}
            onStatusFilter={setStatusFilter}
            statusFilter={statusFilter}
          />
        </TabsContent>

        <TabsContent value="rewards" className="mt-4">
          <RewardProgress progress={progress} />
        </TabsContent>
      </Tabs>
    </div>
  )
}