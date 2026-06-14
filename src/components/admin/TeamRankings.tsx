'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { TeamRanking } from '@/types'
import { cn } from '@/lib/utils'

interface TeamRankingsProps {
  rankings: TeamRanking[]
  isLoading?: boolean
} 

export function TeamRankings({ rankings, isLoading }: TeamRankingsProps) {
  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 px-6 py-4 border-b last:border-0 border-gray-100 dark:border-gray-800 animate-pulse"
            >
              <div className="h-8 w-8 bg-gray-200 dark:bg-gray-700 rounded" />
              <div className="flex-1 space-y-1.5">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
              </div>
              <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  const maxPoints = rankings.length > 0 ? Number(rankings[0].total_points) : 1

  const rankEmojis: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

  return (
    <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          🏢 Team Rankings
          <Badge variant="outline" className="text-xs font-normal">
            {rankings.length} teams
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {rankings.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">No teams found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {rankings.map((team) => {
              const rank = Number(team.rank)
              const progress = Math.min(
                Math.round((Number(team.total_points) / maxPoints) * 100),
                100
              )

              return (
                <div
                  key={team.team_name}
                  className={cn(
                    'flex items-center gap-4 px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors',
                    rank <= 3 && 'bg-gradient-to-r from-yellow-50/50 to-transparent dark:from-yellow-900/10'
                  )}
                >
                  {/* Rank */}
                  <div className="w-10 text-center flex-shrink-0">
                    {rankEmojis[rank] ? (
                      <span className="text-xl">{rankEmojis[rank]}</span>
                    ) : (
                      <span className="text-sm font-bold text-gray-500 dark:text-gray-400">
                        #{rank}
                      </span>
                    )}
                  </div>

                  {/* Team Info */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {team.team_name}
                      </p>
                      <Badge
                        variant="outline"
                        className="text-xs flex-shrink-0 border-gray-200 dark:border-gray-700"
                      >
                        {team.member_count} members
                      </Badge>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all',
                          rank === 1
                            ? 'bg-yellow-400'
                            : rank === 2
                            ? 'bg-gray-400'
                            : rank === 3
                            ? 'bg-amber-600'
                            : 'bg-indigo-500'
                        )}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Avg: {Number(team.avg_points).toFixed(0)} pts/member
                    </p>
                  </div>

                  {/* Points */}
                  <div className="text-right flex-shrink-0">
                    <p
                      className={cn(
                        'text-sm font-bold',
                        rank === 1
                          ? 'text-yellow-600 dark:text-yellow-400'
                          : rank === 2
                          ? 'text-gray-500 dark:text-gray-400'
                          : rank === 3
                          ? 'text-amber-700 dark:text-amber-500'
                          : 'text-indigo-600 dark:text-indigo-400'
                      )}
                    >
                      {Number(team.total_points).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">pts</p>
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