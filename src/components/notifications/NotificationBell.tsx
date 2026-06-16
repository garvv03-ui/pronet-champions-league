'use client'

import { useState } from 'react'
import { Bell, X, CheckCheck, Trash2, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useNotifications } from '@/context/NotificationContext'
import { formatRelativeTime, cn } from '@/lib/utils'
import { NOTIFICATION_ICONS } from '@/constants'
import type { Notification } from '@/types'

export function NotificationBell() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications()
  const [open, setOpen] = useState(false)

  const handleMarkAsRead = async (id: string) => {
    await markAsRead(id)
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    await deleteNotification(id)
  }

  const groupedNotifications = notifications.reduce<{
    today: Notification[]
    earlier: Notification[]
  }>(
    (acc, n) => {
      const date = new Date(n.created_at)
      const today = new Date()
      const isToday =
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      if (isToday) acc.today.push(n)
      else acc.earlier.push(n)
      return acc
    },
    { today: [], earlier: [] }
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9"
          aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-900 animate-pulse-ring">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full sm:w-[400px] p-0 flex flex-col bg-white dark:bg-gray-900"
      >
        <SheetHeader className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-base font-semibold flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Notifications
              {unreadCount > 0 && (
                <Badge className="bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border-0 text-xs">
                  {unreadCount} new
                </Badge>
              )}
            </SheetTitle>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 px-2"
                onClick={markAllAsRead}
              >
                <CheckCheck className="h-3.5 w-3.5 mr-1" />
                Mark all read
              </Button>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <div className="h-16 w-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                <Bell className="h-8 w-8 text-gray-300 dark:text-gray-600" />
              </div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                No notifications yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center px-8">
                You'll see activity updates, approvals, and rewards here
              </p>
            </div>
          ) : (
            <div className="py-2">
              {groupedNotifications.today.length > 0 && (
                <>
                  <p className="px-5 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    Today
                  </p>
                  {groupedNotifications.today.map((n) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      onMarkAsRead={handleMarkAsRead}
                      onDelete={handleDelete}
                    />
                  ))}
                </>
              )}

              {groupedNotifications.earlier.length > 0 && (
                <>
                  {groupedNotifications.today.length > 0 && (
                    <Separator className="my-2" />
                  )}
                  <p className="px-5 py-2 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                    Earlier
                  </p>
                  {groupedNotifications.earlier.map((n) => (
                    <NotificationItem
                      key={n.id}
                      notification={n}
                      onMarkAsRead={handleMarkAsRead}
                      onDelete={handleDelete}
                    />
                  ))}
                </>
              )}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}

interface NotificationItemProps {
  notification: Notification
  onMarkAsRead: (id: string) => void
  onDelete: (e: React.MouseEvent, id: string) => void
}

function NotificationItem({ notification, onMarkAsRead, onDelete }: NotificationItemProps) {
  const Icon =
  NOTIFICATION_ICONS[
    notification.type as keyof typeof NOTIFICATION_ICONS
  ] ?? NOTIFICATION_ICONS.default

  const typeColorMap: Record<string, string> = {
    activity_approved: 'bg-green-50 dark:bg-green-900/10 hover:bg-green-100/80 dark:hover:bg-green-900/20',
    activity_rejected: 'bg-red-50 dark:bg-red-900/10 hover:bg-red-100/80 dark:hover:bg-red-900/20',
    reward_unlocked: 'bg-yellow-50 dark:bg-yellow-900/10 hover:bg-yellow-100/80 dark:hover:bg-yellow-900/20',
    badge_earned: 'bg-purple-50 dark:bg-purple-900/10 hover:bg-purple-100/80 dark:hover:bg-purple-900/20',
    system_announcement: 'bg-blue-50 dark:bg-blue-900/10 hover:bg-blue-100/80 dark:hover:bg-blue-900/20',
  }

  const bgColor = !notification.is_read
    ? (typeColorMap[notification.type] ?? 'bg-indigo-50 dark:bg-indigo-900/10 hover:bg-indigo-100/80 dark:hover:bg-indigo-900/20')
    : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'

  return (
    <div
      className={cn(
        'flex items-start gap-3 px-5 py-3.5 cursor-pointer transition-colors group relative',
        bgColor
      )}
      onClick={() => !notification.is_read && onMarkAsRead(notification.id)}
    >
      {/* Unread dot */}
      {!notification.is_read && (
        <span className="absolute left-2 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-indigo-500" />
      )}

      {/* Icon */}
      <div
        className={cn(
          'h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 text-lg',
          notification.is_read
            ? 'bg-gray-100 dark:bg-gray-800'
            : 'bg-white dark:bg-gray-900 shadow-sm'
        )}
      >
        <Icon className="h-4 w-4" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            'text-xs leading-snug',
            notification.is_read
              ? 'font-normal text-gray-700 dark:text-gray-300'
              : 'font-semibold text-gray-900 dark:text-white'
          )}
        >
          {notification.title}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2 leading-relaxed">
          {notification.message}
        </p>
        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
          {formatRelativeTime(notification.created_at)}
        </p>
      </div>

      {/* Delete button */}
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
        onClick={(e) => onDelete(e, notification.id)}
      >
        <X className="h-3 w-3" />
      </Button>
    </div>
  )
}