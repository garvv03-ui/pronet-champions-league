'use client'

import { useState, useCallback } from 'react'
import { Filter } from 'lucide-react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { Header } from '@/components/dashboard/Header'
import { ApprovalCard } from '@/components/admin/ApprovalCard'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ExportButton } from '@/components/shared/ExportButton'
import { useActivities } from '@/hooks/useActivities'
import type { SubmissionStatus, ActivityType } from '@/types'
import { ACTIVITY_LABELS } from '@/constants'
import { CheckCircle2, Clock } from 'lucide-react'

const ACTIVITY_TYPES: ActivityType[] = [
  'new_joining_direct',
  'addon_sale',
  'morning_meeting_invite',
  'invitation_screenshot',
  'team_meeting_training_get_together',
  'rank_upgrade',
  'social_media_promotion',
]

export default function AdminActivitiesPage() {
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | 'all'>('all')
  const [typeFilter, setTypeFilter] = useState<ActivityType | 'all'>('all')
  const [trigger, setTrigger] = useState(0)

  const { activities, total, totalPages, isLoading } = useActivities({
    page,
    pageSize: 15,
    status: statusFilter === 'all' ? undefined : statusFilter,
    activity_type: typeFilter === 'all' ? undefined : typeFilter,
  })

  const handleActionComplete = useCallback(() => {
    setTrigger((t) => t + 1)
    setPage(1)
  }, [])

  const statusCounts = {
    all: total,
    pending: activities.filter((a) => a.status === 'pending').length,
    approved: activities.filter((a) => a.status === 'approved').length,
    rejected: activities.filter((a) => a.status === 'rejected').length,
  }

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      <Sidebar role="admin" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title="Activity Management" />
        <main className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((s) => (
                <Button
                  key={s}
                  variant={statusFilter === s ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setStatusFilter(s)
                    setPage(1)
                  }}
                  className="h-8 text-xs capitalize"
                >
                  {s === 'pending' && <Clock className="h-3 w-3 mr-1.5 text-yellow-500" />}
                  {s === 'approved' && <CheckCircle2 className="h-3 w-3 mr-1.5 text-green-500" />}
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Button>
              ))}

              <Select
                value={typeFilter}
                onValueChange={(v) => {
                  setTypeFilter(v as ActivityType | 'all')
                  setPage(1)
                }}
              >
                <SelectTrigger className="w-44 h-8 text-xs">
                  <Filter className="h-3 w-3 mr-1.5 text-gray-400" />
                  <SelectValue placeholder="Activity Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {ACTIVITY_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {ACTIVITY_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs">
                {total} results
              </Badge>
              <ExportButton reportType="activities" label="Export" />
            </div>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-28 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : activities.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-14 text-center">
                <CheckCircle2 className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  No activities found
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  Try changing the filters
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="space-y-3">
                {activities.map((activity) => (
                  statusFilter === 'pending' || activity.status === 'pending' ? (
                    <ApprovalCard
                      key={activity.id}
                      activity={activity}
                      onActionComplete={handleActionComplete}
                    />
                  ) : (
                    // Read-only view for non-pending
                    <Card key={activity.id} className="border-0 shadow-sm bg-white dark:bg-gray-900">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-lg">
                              {activity.activity_type === 'new_joining_direct' ? '👥' :
                               activity.activity_type === 'addon_sale' ? '💰' :
                               activity.activity_type === 'morning_meeting_invite' ? '☀️' :
                               activity.activity_type === 'invitation_screenshot' ? '📸' :
                               activity.activity_type === 'team_meeting_training_get_together' ? '🤝' :
                               activity.activity_type === 'rank_upgrade' ? '⬆️' : '📱'}
                            </span>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-white">
                                {ACTIVITY_LABELS[activity.activity_type]}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {(activity.member as { full_name: string } | null)?.full_name ?? '—'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {activity.status === 'approved' && (
                              <span className="text-xs font-bold text-green-600">
                                +{activity.points_awarded} pts
                              </span>
                            )}
                            <Badge
                              className={
                                activity.status === 'approved'
                                  ? 'bg-green-100 text-green-700 border-0 text-xs'
                                  : 'bg-red-100 text-red-700 border-0 text-xs'
                              }
                            >
                              {activity.status}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-xs text-gray-500 dark:text-gray-400 px-2">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}