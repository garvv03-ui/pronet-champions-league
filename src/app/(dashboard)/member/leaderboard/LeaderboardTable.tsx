'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { LeaderboardEntry } from '@/types'
import { getInitials, cn } from '@/lib/utils'

interface LeaderboardTableProps {
  entries: LeaderboardEntry[]
  currentUserId?: string
  isLoading?: boolean
}

export function LeaderboardTable({ entries, currentUserId, isLoading }: LeaderboardTableProps) {
  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 animate-pulse"
            >
              <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded-full" />
              <div className="h-9 w-9 bg-gray-200 dark:bg-gray-700 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
              </div>
              <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  const getRankDisplay = (rank: number) => {
    if (rank === 1) return { emoji: '🥇', color: 'text-yellow-500 font-extrabold text-lg' }
    if (rank === 2) return { emoji: '🥈', color: 'text-gray-400 font-extrabold text-lg' }
    if (rank === 3) return { emoji: '🥉', color: 'text-amber-600 font-extrabold text-lg' }
    return { emoji: null, color: 'text-gray-500 dark:text-gray-400 font-medium text-sm' }
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          🏆 Champions Leaderboard
          <Badge variant="outline" className="text-xs font-normal">
            Top {entries.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {entries.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">No members yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {entries.map((entry) => {
              const rankDisplay = getRankDisplay(Number(entry.rank))
              const isCurrentUser = entry.id === currentUserId

              return (
                <div
                  key={entry.id}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 transition-colors',
                    isCurrentUser
                      ? 'bg-indigo-50 dark:bg-indigo-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                  )}
                >
                  {/* Rank */}
                  <div className="w-8 text-center flex-shrink-0">
                    {rankDisplay.emoji ? (
                      <span className="text-xl">{rankDisplay.emoji}</span>
                    ) : (
                      <span className={rankDisplay.color}>#{entry.rank}</span>
                    )}
                  </div>

                  {/* Avatar */}
                  <Avatar className="h-9 w-9 flex-shrink-0">
                    <AvatarImage src={entry.profile_picture ?? ''} />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-purple-400 text-white text-xs font-bold">
                      {getInitials(entry.full_name)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p
                        className={cn(
                          'text-sm font-semibold truncate',
                          isCurrentUser
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-gray-900 dark:text-white'
                        )}
                      >
                        {entry.full_name}
                        {isCurrentUser && (
                          <span className="ml-1.5 text-xs text-indigo-500 font-normal">(You)</span>
                        )}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {entry.team_name ?? 'No team'} · {entry.current_rank}
                    </p>
                  </div>

                  {/* Points */}
                  <div className="text-right flex-shrink-0">
                    <p
                      className={cn(
                        'text-sm font-bold',
                        Number(entry.rank) <= 3
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-gray-700 dark:text-gray-300'
                      )}
                    >
                      {entry.total_points.toLocaleString()} pts
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      {entry.approved_activities} activities
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}