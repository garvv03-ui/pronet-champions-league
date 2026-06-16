'use client'

import { useState, useEffect, useCallback } from 'react'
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
import { ScrollArea } from '@/components/ui/scroll-area'
import { ChevronLeft, ChevronRight, ScrollText, RefreshCw } from 'lucide-react'
import type { AuditLog as AuditLogType, AuditAction } from '@/types'
import { formatDateTime, cn } from '@/lib/utils'

const ACTION_COLOR_MAP: Record<string, string> = {
  login: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  logout: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  activity_approved: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  activity_rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  activity_submitted: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  user_created: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
  user_updated: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  user_deleted: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  role_changed: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  export_generated: 'bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-400',
  points_awarded: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  badge_awarded: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400',
  reward_unlocked: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  profile_updated: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
}
const AUDIT_ACTIONS: AuditAction[] = [
  'login',
  'logout',
  'activity_submitted',
  'activity_approved',
  'activity_rejected',
  'points_awarded',
  'points_deducted',
  'user_created',
  'user_updated',
  'user_deleted',
  'role_changed',
  'profile_updated',
  'export_generated',
  'reward_unlocked',
  'badge_awarded',
  'notification_sent',
]

interface AuditLogProps {
  maxHeight?: number
  showFilters?: boolean
  title?: string
  actorId?: string
  pageSize?: number
}

export function AuditLog({
  maxHeight = 400,
  showFilters = true,
  title = 'Audit Log',
  actorId,
  pageSize = 20,
}: AuditLogProps) {
  const [logs, setLogs] = useState<AuditLogType[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [actionFilter, setActionFilter] = useState('all')
  const [autoRefresh, setAutoRefresh] = useState(false)

  const fetchLogs = useCallback(async () => {
    setIsLoading(true)
    const params = new URLSearchParams()
    params.set('page', page.toString())
    params.set('pageSize', pageSize.toString())
    if (actionFilter !== 'all') params.set('action', actionFilter)
    if (actorId) params.set('actor_id', actorId)

    try {
      const res = await fetch(`/api/audit-logs?${params}`)
      const json = await res.json()
      if (res.ok) {
        setLogs(json.data ?? [])
        setTotal(json.total ?? 0)
        setTotalPages(json.totalPages ?? 0)
      }
    } finally {
      setIsLoading(false)
    }
  }, [page, actionFilter, actorId, pageSize])

  useEffect(() => {
    fetchLogs()
  }, [fetchLogs])

  useEffect(() => {
    if (!autoRefresh) return
    const interval = setInterval(fetchLogs, 15000)
    return () => clearInterval(interval)
  }, [autoRefresh, fetchLogs])

  return (
    <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            {title}
            <Badge
              variant="outline"
              className="text-xs font-normal border-gray-200 dark:border-gray-700"
            >
              {total} events
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            {showFilters && (
              <Select
                value={actionFilter}
                onValueChange={(v) => { setActionFilter(v); setPage(1) }}
              >
                <SelectTrigger className="w-44 h-7 text-xs">
                  <SelectValue placeholder="Filter action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  {AUDIT_ACTIONS.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                'h-7 w-7 transition-colors',
                autoRefresh
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
              )}
              onClick={() => setAutoRefresh((v) => !v)}
              title={autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            >
              <RefreshCw className={cn('h-3.5 w-3.5', autoRefresh && 'animate-spin')} />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea style={{ maxHeight }}>
          {isLoading && logs.length === 0 ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 px-5 py-3 animate-pulse"
                >
                  <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
                  <div className="flex-1 h-3 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
                </div>
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="py-10 text-center">
              <ScrollText className="h-8 w-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
              <p className="text-sm text-gray-400 dark:text-gray-500">No events found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                >
                  <Badge
                    className={cn(
                      'text-xs border-0 self-start sm:self-auto flex-shrink-0 capitalize whitespace-nowrap',
                      ACTION_COLOR_MAP[log.action] ??
                        'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                    )}
                  >
                    {log.action.replace(/_/g, ' ')}
                  </Badge>

                  <p className="text-xs text-gray-600 dark:text-gray-400 flex-1 min-w-0 truncate">
                    <span className="font-medium text-gray-800 dark:text-gray-200">
                      {log.actor_email ?? 'System'}
                    </span>
                    {log.resource_type && (
                      <span className="text-gray-500 dark:text-gray-500">
                        {' '}
                        on {log.resource_type}
                        {log.resource_id
                          ? ` #${log.resource_id.slice(0, 6)}…`
                          : ''}
                      </span>
                    )}
                  </p>

                  <p className="text-[10px] text-gray-400 dark:text-gray-500 flex-shrink-0 sm:text-right">
                    {formatDateTime(log.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-6 w-6"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-3 w-3" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-6 w-6"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}