'use client'

import { TrendingUp, Star, Activity, XCircle, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import type { Profile } from '@/types'
import { cn } from '@/lib/utils'

interface PointsCardProps {
  profile: Profile
  leaderboardRank?: number | null
  isLoading?: boolean
}

export function PointsCard({ profile, leaderboardRank, isLoading }: PointsCardProps) {
  const stats = [
    {
      label: 'Total Points',
      value: profile.total_points.toLocaleString(),
      icon: Star,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
      description: 'Lifetime points earned',
    },
    {
      label: 'Approved',
      value: profile.approved_activities.toLocaleString(),
      icon: TrendingUp,
      color: 'text-green-600 dark:text-green-400',
      bg: 'bg-green-50 dark:bg-green-900/20',
      description: 'Approved activities',
    },
    {
      label: 'Pending',
      value: profile.pending_activities.toLocaleString(),
      icon: Clock,
      color: 'text-yellow-600 dark:text-yellow-400',
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      description: 'Awaiting review',
    },
    {
      label: 'Rejected',
      value: profile.rejected_activities.toLocaleString(),
      icon: XCircle,
      color: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-50 dark:bg-red-900/20',
      description: 'Not approved',
    },
  ]

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-0 shadow-sm animate-pulse">
            <CardContent className="p-5">
              <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded-lg mb-3" />
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-1" />
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Main points + rank banner */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-indigo-200 text-sm font-medium">Your Total Points</p>
            <p className="text-5xl font-extrabold tracking-tight mt-1">
              {profile.total_points.toLocaleString()}
            </p>
            <p className="text-indigo-200 text-sm mt-2">{profile.current_rank}</p>
          </div>
          <div className="text-right">
            {leaderboardRank ? (
              <>
                <p className="text-indigo-200 text-sm">Leaderboard Rank</p>
                <p className="text-4xl font-extrabold">
                  #{leaderboardRank}
                </p>
              </>
            ) : (
              <div className="h-20 w-20 rounded-full bg-white/10 flex items-center justify-center">
                <Star className="h-10 w-10 text-white/60" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-0 shadow-sm bg-white dark:bg-gray-900">
            <CardContent className="p-4">
              <div className={cn('h-9 w-9 rounded-lg flex items-center justify-center mb-3', stat.bg)}>
                <stat.icon className={cn('h-5 w-5', stat.color)} />
              </div>
              <p className={cn('text-2xl font-bold', stat.color)}>{stat.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}