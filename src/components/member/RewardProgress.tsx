'use client'

import { Clock, CheckCircle2, Lock, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import type { RewardProgress as RewardProgressType } from '@/types'
import { REWARD_DEFINITIONS } from '@/lib/rewards/engine'
import { getDaysRemaining } from '@/lib/rewards/engine'
import { cn } from '@/lib/utils'

interface RewardProgressProps {
  progress: RewardProgressType[]
  isLoading?: boolean
}

export function RewardProgress({ progress, isLoading }: RewardProgressProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-0 shadow-sm animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-3" />
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (progress.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">No rewards configured</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {progress.map((rp) => {
        const def = REWARD_DEFINITIONS[rp.reward.reward_type]
        const daysLeft = getDaysRemaining(rp.expires_at)

        return (
          <Card
            key={rp.reward.id}
            className={cn(
              'border-0 shadow-sm relative overflow-hidden transition-transform hover:scale-[1.01]',
              rp.is_unlocked
                ? 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20'
                : 'bg-white dark:bg-gray-900'
            )}
          >
            {/* Gradient accent bar */}
            <div
              className={cn('h-1 w-full bg-gradient-to-r', def.gradient)}
            />

            <CardContent className="p-5 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{def.emoji}</span>
                  <div>
                    <p className="font-semibold text-sm text-gray-900 dark:text-white leading-tight">
                      {rp.reward.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {rp.reward.duration_days} days qualifying period
                    </p>
                  </div>
                </div>
                {rp.is_unlocked ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                ) : (
                  <Lock className="h-4 w-4 text-gray-400 flex-shrink-0" />
                )}
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {rp.current_points} / {rp.required_points} pts
                  </span>
                  <span
                    className={cn(
                      'text-xs font-bold',
                      rp.is_unlocked
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-indigo-600 dark:text-indigo-400'
                    )}
                  >
                    {rp.progress_percentage}%
                  </span>
                </div>
                <Progress
                  value={rp.progress_percentage}
                  className={cn(
                    'h-2.5 rounded-full',
                    rp.is_unlocked ? '[&>div]:bg-green-500' : '[&>div]:bg-indigo-500'
                  )}
                />
              </div>

              {/* Status */}
              {rp.is_unlocked ? (
                <div className="space-y-1.5">
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-0 text-xs">
                    🎉 Qualified!
                  </Badge>
                  {daysLeft !== null && (
                    <div className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                      <Clock className="h-3 w-3" />
                      <span>
                        {daysLeft > 0 ? `${daysLeft} days remaining` : 'Expired'}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                  <TrendingUp className="h-3 w-3 text-indigo-400" />
                  <span>
                    {rp.points_needed} more pts needed
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}