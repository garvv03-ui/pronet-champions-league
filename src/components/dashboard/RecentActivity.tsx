'use client'

import { Clock, CheckCircle2, XCircle, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Activity } from '@/types'
import { ACTIVITY_ICONS, ACTIVITY_LABELS } from '@/constants'
import { formatRelativeTime, getInitials, cn } from '@/lib/utils'

interface RecentActivityProps {
  activities: Activity[]
  isLoading?: boolean
  viewAllHref?: string
  title?: string
  showMember?: boolean
}

const STATUS_CONFIG = {
  pending: {
    icon: Clock,
    className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  },
  approved: {
    icon: CheckCircle2,
    className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  },
  rejected: {
    icon: XCircle,
    className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  },
}

export function RecentActivity({
  activities,
  isLoading,
  viewAllHref,
  title = 'Recent Activity',
  showMember = false,
}: RecentActivityProps) {
  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
        <CardHeader className="pb-3">
          <div className="h-5 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        </CardHeader>
        <CardContent className="p-0">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-6 py-3.5 border-b last:border-0 border-gray-100 dark:border-gray-800 animate-pulse"
            >
              <div className="h-9 w-9 bg-gray-200 dark:bg-gray-700 rounded-lg flex-shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-2/5" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
              </div>
              <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
      <CardHeader className="pb-3 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        {viewAllHref && (
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="h-7 text-xs text-indigo-600 dark:text-indigo-400 px-2"
          >
            <Link href={viewAllHref}>
              View all
              <ArrowRight className="h-3 w-3 ml-1" />
            </Link>
          </Button>
        )}
      </CardHeader>

      <CardContent className="p-0">
        {activities.length === 0 ? (
          <div className="py-10 text-center">
            <Clock className="h-8 w-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">No recent activity</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {activities.map((activity) => {
              const statusConfig = STATUS_CONFIG[activity.status]
              const StatusIcon = statusConfig.icon
              const member = activity.member as {
                full_name: string
                profile_picture: string | null
              } | null

              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors"
                >
                  {/* Activity type icon */}
                  <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center flex-shrink-0 text-lg">
                    {ACTIVITY_ICONS[activity.activity_type] ?? '📋'}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {ACTIVITY_LABELS[activity.activity_type]}
                        </p>
                        {showMember && member && (
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Avatar className="h-4 w-4">
                              <AvatarImage src={member.profile_picture ?? ''} />
                              <AvatarFallback className="text-[8px] bg-indigo-100 dark:bg-indigo-900 text-indigo-700">
                                {getInitials(member.full_name)}
                              </AvatarFallback>
                            </Avatar>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                              {member.full_name}
                            </p>
                          </div>
                        )}
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                          {formatRelativeTime(activity.submitted_at)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <Badge
                          className={cn(
                            'text-[10px] border-0 flex items-center gap-0.5 py-0.5',
                            statusConfig.className
                          )}
                        >
                          <StatusIcon className="h-2.5 w-2.5" />
                          {activity.status}
                        </Badge>
                        {activity.status === 'approved' && activity.points_awarded > 0 && (
                          <span className="text-xs font-bold text-green-600 dark:text-green-400">
                            +{activity.points_awarded} pts
                          </span>
                        )}
                      </div>
                    </div>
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