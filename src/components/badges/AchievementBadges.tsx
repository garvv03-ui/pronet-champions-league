'use client'

import { useState } from 'react'
import { Award, Lock, Star, Zap } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { BadgeCard } from '@/components/badges/BadgeCard'
import { formatDate, cn } from '@/lib/utils'
import type { BadgeType } from '@/types'
import { BADGE_METADATA } from '@/constants'

interface BadgeWithEarned {
  id: string
  badge_type: BadgeType
  name: string
  description: string
  icon: string
  color: string
  points_reward: number
  is_active: boolean
  earned_at?: string
  is_earned: boolean
}

interface AchievementBadgesProps {
  badges: BadgeWithEarned[]
  isLoading?: boolean
  showProgress?: boolean
}

export function AchievementBadges({
  badges,
  isLoading,
  showProgress = true,
}: AchievementBadgesProps) {
  const [selectedBadge, setSelectedBadge] = useState<BadgeWithEarned | null>(null)
  const [filter, setFilter] = useState<'all' | 'earned' | 'locked'>('all')

  const earnedCount = badges.filter((b) => b.is_earned).length
  const totalCount = badges.length
  const progressPercent = totalCount > 0 ? Math.round((earnedCount / totalCount) * 100) : 0

  const filtered = badges.filter((b) => {
    if (filter === 'earned') return b.is_earned
    if (filter === 'locked') return !b.is_earned
    return true
  })

  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6">
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
              <div
                key={i}
                className="h-28 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse"
              />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <div className="space-y-4">
        {/* Header + progress */}
        {showProgress && (
          <Card className="border-0 shadow-sm bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/20 dark:to-purple-900/20">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="h-9 w-9 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center">
                    <Award className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      Achievement Progress
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {earnedCount} of {totalCount} badges unlocked
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-extrabold text-violet-600 dark:text-violet-400">
                    {progressPercent}%
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Complete</p>
                </div>
              </div>
              <Progress
                value={progressPercent}
                className="h-2.5 rounded-full [&>div]:bg-gradient-to-r [&>div]:from-violet-500 [&>div]:to-purple-500"
              />

              {/* Milestones */}
              <div className="flex justify-between mt-2">
                {[25, 50, 75, 100].map((milestone) => (
                  <div key={milestone} className="flex flex-col items-center gap-0.5">
                    <div
                      className={cn(
                        'h-3 w-3 rounded-full border-2 transition-colors',
                        progressPercent >= milestone
                          ? 'bg-violet-500 border-violet-500'
                          : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600'
                      )}
                    />
                    <p className="text-[9px] text-gray-400 dark:text-gray-500">{milestone}%</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filter tabs */}
        <div className="flex items-center gap-2">
          {(
            [
              { key: 'all', label: `All (${badges.length})` },
              { key: 'earned', label: `Earned (${earnedCount})` },
              { key: 'locked', label: `Locked (${totalCount - earnedCount})` },
            ] as const
          ).map(({ key, label }) => (
            <Button
              key={key}
              variant={filter === key ? 'default' : 'outline'}
              size="sm"
              className={cn(
                'h-7 text-xs',
                filter === key &&
                  'bg-violet-600 hover:bg-violet-700 text-white border-violet-600'
              )}
              onClick={() => setFilter(key)}
            >
              {label}
            </Button>
          ))}
        </div>

        {/* Badge grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filtered.map((badge) => (
            <Tooltip key={badge.id} delayDuration={200}>
              <TooltipTrigger asChild>
                <div
                  className="cursor-pointer"
                  onClick={() => setSelectedBadge(badge)}
                >
                  <BadgeCard
                    badge={badge}
                    isEarned={badge.is_earned}
                    earnedAt={badge.earned_at}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="max-w-[180px] text-center">
                <p className="font-semibold text-xs">{badge.name}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">{badge.description}</p>
                {badge.points_reward > 0 && (
                  <p className="text-[10px] text-indigo-400 mt-0.5">
                    +{badge.points_reward} pts bonus
                  </p>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-10 text-center">
            <Lock className="h-10 w-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">No badges in this category</p>
          </div>
        )}
      </div>

      {/* Badge detail dialog */}
      <Dialog open={!!selectedBadge} onOpenChange={(o) => !o && setSelectedBadge(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Badge Details</DialogTitle>
          </DialogHeader>

          {selectedBadge && (
            <div className="flex flex-col items-center gap-4 pt-2">
              <div
                className="h-20 w-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg"
                style={{
                  backgroundColor: selectedBadge.is_earned
                    ? `${selectedBadge.color}20`
                    : undefined,
                  border: selectedBadge.is_earned
                    ? `3px solid ${selectedBadge.color}40`
                    : '3px solid transparent',
                  background: selectedBadge.is_earned
                    ? `linear-gradient(135deg, ${selectedBadge.color}15, ${selectedBadge.color}30)`
                    : 'rgba(0,0,0,0.05)',
                }}
              >
                {selectedBadge.is_earned ? (
                  selectedBadge.icon
                ) : (
                  <Lock className="h-8 w-8 text-gray-400" />
                )}
              </div>

              <div className="text-center space-y-1.5">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {selectedBadge.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  {selectedBadge.description}
                </p>
              </div>

              <div className="w-full space-y-2">
                <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                  <span className="text-xs text-gray-500 dark:text-gray-400">Status</span>
                  <Badge
                    className={cn(
                      'text-xs border-0',
                      selectedBadge.is_earned
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                    )}
                  >
                    {selectedBadge.is_earned ? '✅ Earned' : '🔒 Locked'}
                  </Badge>
                </div>

                {selectedBadge.points_reward > 0 && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50 dark:bg-indigo-900/20">
                    <span className="text-xs text-indigo-600 dark:text-indigo-400">
                      Bonus Points
                    </span>
                    <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      +{selectedBadge.points_reward} pts
                    </span>
                  </div>
                )}

                {selectedBadge.is_earned && selectedBadge.earned_at && (
                  <div className="flex items-center justify-between p-3 rounded-xl bg-green-50 dark:bg-green-900/20">
                    <span className="text-xs text-green-600 dark:text-green-400">
                      Earned On
                    </span>
                    <span className="text-xs font-medium text-green-700 dark:text-green-300">
                      {formatDate(selectedBadge.earned_at)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </TooltipProvider>
  )
}