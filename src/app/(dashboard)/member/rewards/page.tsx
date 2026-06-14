'use client'

import { Sidebar } from '@/components/dashboard/Sidebar'
import { Header } from '@/components/dashboard/Header'
import { RewardProgress } from '@/components/member/RewardProgress'
import { RewardCountdowns } from '@/components/shared/CountdownTimer'
import { useRewards } from '@/hooks/useRewards'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/utils'
import { REWARD_DEFINITIONS } from '@/lib/rewards/engine'
import { CheckCircle2, Clock, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function MemberRewardsPage() {
  const { progress, memberRewards, currentPoints, isLoading } = useRewards()

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar role="member" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Rewards" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Points summary */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg">
            <Trophy className="h-8 w-8 text-white/80" />
            <div>
              <p className="text-indigo-200 text-xs">Your Total Points</p>
              <p className="text-3xl font-extrabold">{currentPoints.toLocaleString()}</p>
            </div>
          </div>

          {/* Reward Progress Cards */}
          <div className="space-y-3">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Reward Progress
            </h3>
            <RewardProgress progress={progress} isLoading={isLoading} />
          </div>

          {/* Countdown Timers */}
          {memberRewards.length > 0 && (
            <RewardCountdowns memberRewards={memberRewards as never} />
          )}

          {/* Unlocked Rewards */}
          {memberRewards.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                🏆 Unlocked Rewards
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {memberRewards.map((mr) => {
                  const def = REWARD_DEFINITIONS[mr.reward_type as keyof typeof REWARD_DEFINITIONS]
                  if (!def) return null
                  const expiresAt = mr.expires_at ? new Date(mr.expires_at) : null
                  const isExpired = expiresAt ? expiresAt < new Date() : false
                  const daysLeft = expiresAt
                    ? Math.max(
                        Math.ceil(
                          (expiresAt.getTime() - new Date().getTime()) /
                            (1000 * 60 * 60 * 24)
                        ),
                        0
                      )
                    : null

                  return (
                    <Card
                      key={mr.id}
                      className={cn(
                        'border-0 shadow-sm overflow-hidden',
                        isExpired && 'opacity-60'
                      )}
                    >
                      <div
                        className={`h-1.5 w-full bg-gradient-to-r ${def.gradient}`}
                      />
                      <CardContent className="p-5 space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{def.emoji}</span>
                          <div>
                            <p className="font-semibold text-sm text-gray-900 dark:text-white">
                              {def.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Unlocked {formatDate(mr.unlocked_at)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <Badge
                            className={cn(
                              'text-xs border-0',
                              isExpired
                                ? 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                                : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                            )}
                          >
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            {isExpired ? 'Expired' : 'Qualified!'}
                          </Badge>
                          {daysLeft !== null && !isExpired && (
                            <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                              <Clock className="h-3 w-3" />
                              <span>{daysLeft}d left</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}