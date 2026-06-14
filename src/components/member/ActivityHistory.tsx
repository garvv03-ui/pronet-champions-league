'use client'

import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Calendar,
  FileImage,
  ExternalLink,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { Activity, SubmissionStatus } from '@/types'
import { ACTIVITY_LABELS, ACTIVITY_ICONS } from '@/constants'
import { formatDate, formatRelativeTime, cn } from '@/lib/utils'

interface ActivityHistoryProps {
  activities: Activity[]
  total: number
  totalPages: number
  currentPage: number
  isLoading?: boolean
  onPageChange: (page: number) => void
  onStatusFilter: (status: SubmissionStatus | 'all') => void
  statusFilter: SubmissionStatus | 'all'
}

const STATUS_CONFIG = {
  pending: {
    icon: Clock,
    label: 'Pending',
    color: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    badge: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  },
  approved: {
    icon: CheckCircle2,
    label: 'Approved',
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-900/20',
    badge: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  },
  rejected: {
    icon: XCircle,
    label: 'Rejected',
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-900/20',
    badge: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  },
}

export function ActivityHistory({
  activities,
  total,
  totalPages,
  currentPage,
  isLoading,
  onPageChange,
  onStatusFilter,
  statusFilter,
}: ActivityHistoryProps) {
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null)

  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-gray-800 last:border-0 animate-pulse"
            >
              <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </div>
              <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Activity History{' '}
            <span className="text-gray-400 font-normal text-sm">({total})</span>
          </CardTitle>
          <Select
            value={statusFilter}
            onValueChange={(v) => onStatusFilter(v as SubmissionStatus | 'all')}
          >
            <SelectTrigger className="w-36 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>

        <CardContent className="p-0">
          {activities.length === 0 ? (
            <div className="py-12 text-center">
              <div className="h-12 w-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3">
                <Calendar className="h-6 w-6 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">No activities found</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Submit your first activity to get started
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {activities.map((activity) => {
                  const status = STATUS_CONFIG[activity.status]
                  const StatusIcon = status.icon

                  return (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                      {/* Activity icon */}
                      <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center flex-shrink-0 text-lg">
                        {ACTIVITY_ICONS[activity.activity_type] ?? '📋'}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                              {ACTIVITY_LABELS[activity.activity_type]}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                              {formatRelativeTime(activity.submitted_at)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {activity.status === 'approved' && (
                              <span className="text-xs font-bold text-green-600 dark:text-green-400">
                                +{activity.points_awarded} pts
                              </span>
                            )}
                            <Badge
                              className={cn(
                                'text-xs border-0 flex items-center gap-1',
                                status.badge
                              )}
                            >
                              <StatusIcon className="h-3 w-3" />
                              {status.label}
                            </Badge>
                          </div>
                        </div>

                        {/* Description */}
                        {activity.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">
                            {activity.description}
                          </p>
                        )}

                        {/* Rejection reason */}
                        {activity.status === 'rejected' && activity.rejection_reason && (
                          <p className="text-xs text-red-500 dark:text-red-400 mt-1 line-clamp-1">
                            Reason: {activity.rejection_reason}
                          </p>
                        )}
                      </div>

                      {/* View button */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:text-indigo-600 flex-shrink-0"
                        onClick={() => setSelectedActivity(activity)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  )
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 dark:border-gray-800">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      disabled={currentPage <= 1}
                      onClick={() => onPageChange(currentPage - 1)}
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7"
                      disabled={currentPage >= totalPages}
                      onClick={() => onPageChange(currentPage + 1)}
                    >
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Activity Detail Dialog */}
      <Dialog
        open={!!selectedActivity}
        onOpenChange={(open) => !open && setSelectedActivity(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span>{selectedActivity && ACTIVITY_ICONS[selectedActivity.activity_type]}</span>
              {selectedActivity && ACTIVITY_LABELS[selectedActivity.activity_type]}
            </DialogTitle>
          </DialogHeader>

          {selectedActivity && (
            <div className="space-y-4">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Status</span>
                <Badge
                  className={cn(
                    'text-xs border-0',
                    STATUS_CONFIG[selectedActivity.status].badge
                  )}
                >
                  {STATUS_CONFIG[selectedActivity.status].label}
                </Badge>
              </div>

              {/* Points */}
              {selectedActivity.status === 'approved' && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Points Awarded</span>
                  <span className="text-sm font-bold text-green-600">
                    +{selectedActivity.points_awarded} pts
                  </span>
                </div>
              )}

              {/* Date */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500 dark:text-gray-400">Submitted</span>
                <span className="text-sm text-gray-900 dark:text-white">
                  {formatDate(selectedActivity.submitted_at, 'MMM dd, yyyy HH:mm')}
                </span>
              </div>

              {/* Social media */}
              {selectedActivity.activity_type === 'social_media_promotion' && (
                <>
                  {selectedActivity.social_media_platform && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500 dark:text-gray-400">Platform</span>
                      <span className="text-sm text-gray-900 dark:text-white">
                        {selectedActivity.social_media_platform}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Followers</span>
                    <span className="text-sm text-gray-900 dark:text-white">
                      {selectedActivity.previous_followers} → {selectedActivity.current_followers}
                      <span className="text-green-600 dark:text-green-400 ml-1">
                        (+{(selectedActivity.current_followers ?? 0) - (selectedActivity.previous_followers ?? 0)})
                      </span>
                    </span>
                  </div>
                </>
              )}

              {/* Description */}
              {selectedActivity.description && (
                <div className="space-y-1">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Description</span>
                  <p className="text-sm text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    {selectedActivity.description}
                  </p>
                </div>
              )}

              {/* Rejection reason */}
              {selectedActivity.status === 'rejected' && selectedActivity.rejection_reason && (
                <div className="space-y-1">
                  <span className="text-sm text-red-500">Rejection Reason</span>
                  <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                    {selectedActivity.rejection_reason}
                  </p>
                </div>
              )}

              {/* Admin notes */}
              {selectedActivity.admin_notes && (
                <div className="space-y-1">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Admin Notes</span>
                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                    {selectedActivity.admin_notes}
                  </p>
                </div>
              )}

              {/* Proof */}
              {selectedActivity.proof_url && (
                <div className="space-y-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">Proof</span>
                  {selectedActivity.proof_url.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                    <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedActivity.proof_url}
                        alt="Activity proof"
                        className="w-full object-contain max-h-48"
                      />
                    </div>
                  ) : (
  <a
    href={selectedActivity.proof_url}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center gap-2 text-sm text-indigo-600 hover:underline"
  >
    <FileImage className="h-4 w-4" />
    View proof document
    <ExternalLink className="h-3 w-3" />
  </a>
)}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}