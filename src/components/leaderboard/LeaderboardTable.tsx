'use client'

import { Trophy } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface LeaderboardEntry {
  id: string
  full_name: string
  total_points: number
  current_rank?: string
  team_name?: string | null
}

interface LeaderboardTableProps {
  data?: LeaderboardEntry[]
  isLoading?: boolean
}

export function LeaderboardTable({
  data = [],
  isLoading = false,
}: LeaderboardTableProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          Loading leaderboard...
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="h-5 w-5" />
          <h2 className="font-semibold">Leaderboard</h2>
        </div>

        <div className="space-y-3">
          {data.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No leaderboard data available.
            </p>
          ) : (
            data.map((member, index) => (
              <div
                key={member.id}
                className="flex items-center justify-between border rounded-lg p-3"
              >
                <div>
                  <div className="font-medium">
                    #{index + 1} {member.full_name}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {member.team_name ?? 'No Team'}
                  </div>
                </div>

                <div className="font-bold">
                  {member.total_points}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}