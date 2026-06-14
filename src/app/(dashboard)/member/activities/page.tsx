'use client'

import { useState, useCallback } from 'react'
import { Filter, CheckCircle2, Clock } from 'lucide-react'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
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
import { ACTIVITY_LABELS, ACTIVITY_ICONS } from '@/constants'
import type { SubmissionStatus, ActivityType } from '@/types'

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
  const [statusFilter, setStatusFilter] = useState<SubmissionStatus | 'all'>('pending')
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
  }, [])

  return (
    <DashboardLayout role="admin" title="Activity Management">
      <div className="space-y-5 max-w-4xl mx-auto">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((s) => (
              <Button
                key={s}
                variant={statusFilter === s ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setStatusFilter(s); setPage(1) }}
                className="h-8 text-xs capitalize"
              >
                {s === 'pending' && <Clock className="h-3 w-3 mr-1.5 text-yellow-500" />}
                {s === 'approved' && <CheckCircle2 className="h-3 w-3 mr-1.5 text-green-500" />}
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}

            <Select
              value={typeFilter}
              onValueChange={(v) => { setTypeFilter(v as ActivityType | 'all'); setPage(1) }}
            >
              <SelectTrigger className="w-48 h-8 text-xs">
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
            <Badge variant="outline" className="text-xs">{total} results</Badge>
            <ExportButton reportType="activities" label="Export" />
          </div>
        </div>

        {/* Activity List */}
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
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="space-y-3">
              {activities.map((activity) =>
                activity.status === 'pending' ? (
                  <ApprovalCard
                    key={activity.id}
                    activity={activity}
                    onActionComplete={handleActionComplete}
                  />
                ) : (
                  <Card key={activity.id} className="border-0 shadow-sm bg-white dark:bg-gray-900">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xl flex-shrink-0">
                            {ACTIVITY_ICONS[activity.activity_type] ?? '📋'}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {ACTIVITY_LABELS[activity.activity_type]}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {(activity.member as { full_name: string } | null)?.full_name ?? '—'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          {activity.status === 'approved' && (
                            <span className="text-xs font-bold text-green-600 dark:text-green-400">
                              +{activity.points_awarded} pts
                            </span>
                          )}
                          <Badge
                            className={
                              activity.status === 'approved'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-0 text-xs'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-0 text-xs'
                            }
                          >
                            {activity.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              )}
            </div>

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
      </div>
    </DashboardLayout>
  )
}