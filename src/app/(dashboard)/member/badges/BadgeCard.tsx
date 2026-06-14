'use client'

import { Card, CardContent } from '@/components/ui/card'
import { formatDate, cn } from '@/lib/utils'
import { Lock } from 'lucide-react'

interface BadgeCardProps {
  badge: {
    id: string
    name: string
    description: string
    icon: string
    color: string
    points_reward: number
  }
  isEarned?: boolean
  earnedAt?: string
}

export function BadgeCard({ badge, isEarned = false, earnedAt }: BadgeCardProps) {
  return (
    <Card
      className={cn(
        'border-0 shadow-sm text-center transition-transform hover:scale-105 cursor-default',
        isEarned
          ? 'bg-white dark:bg-gray-900'
          : 'bg-gray-50 dark:bg-gray-900/50 opacity-60'
      )}
    >
      <CardContent className="p-4 space-y-2">
        <div className="relative mx-auto">
          <div
            className={cn(
              'h-14 w-14 rounded-2xl flex items-center justify-center mx-auto text-2xl shadow-sm',
              isEarned ? 'shadow-md' : ''
            )}
            style={{
              backgroundColor: isEarned ? `${badge.color}20` : undefined,
              border: isEarned ? `2px solid ${badge.color}40` : '2px solid transparent',
            }}
          >
            {isEarned ? badge.icon : <Lock className="h-6 w-6 text-gray-400" />}
          </div>
        </div>

        <div>
          <p
            className={cn(
              'text-xs font-semibold leading-tight',
              isEarned ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
            )}
          >
            {badge.name}
          </p>
          <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5 line-clamp-2">
            {badge.description}
          </p>
        </div>

        {badge.points_reward > 0 && (
          <p
            className={cn(
              'text-[10px] font-semibold',
              isEarned ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'
            )}
          >
            +{badge.points_reward} pts
          </p>
        )}

        {isEarned && earnedAt && (
          <p className="text-[10px] text-gray-400 dark:text-gray-500">
            {formatDate(earnedAt, 'MMM dd')}
          </p>
        )}
      </CardContent>
    </Card>
  )
}