'use client'

import { useState, useEffect, useCallback } from 'react'
import { Clock, AlertTriangle, CheckCircle2, Flame } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface CountdownTimerProps {
  targetDate: string | null
  label: string
  totalDays: number
  startDate?: string
  variant?: 'card' | 'inline' | 'banner'
  className?: string
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
  total: number
  isExpired: boolean
}

function calculateTimeLeft(targetDate: string): TimeLeft {
  const now = new Date().getTime()
  const target = new Date(targetDate).getTime()
  const difference = target - now

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, isExpired: true }
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
    seconds: Math.floor((difference % (1000 * 60)) / 1000),
    total: difference,
    isExpired: false,
  }
}

export function CountdownTimer({
  targetDate,
  label,
  totalDays,
  startDate,
  variant = 'card',
  className,
}: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)
  const [isMounted, setIsMounted] = useState(false)

  const updateTimer = useCallback(() => {
    if (!targetDate) return
    setTimeLeft(calculateTimeLeft(targetDate))
  }, [targetDate])

  useEffect(() => {
    setIsMounted(true)
    updateTimer()
    const interval = setInterval(updateTimer, 1000)
    return () => clearInterval(interval)
  }, [updateTimer])

  if (!isMounted || !targetDate || !timeLeft) return null

  const totalMs = totalDays * 24 * 60 * 60 * 1000
  const elapsed = startDate
    ? new Date().getTime() - new Date(startDate).getTime()
    : totalMs - timeLeft.total
  const progressPercent = Math.min(Math.round((elapsed / totalMs) * 100), 100)
  const remainingPercent = Math.max(100 - progressPercent, 0)

  const urgencyLevel =
    timeLeft.days <= 3
      ? 'critical'
      : timeLeft.days <= 7
      ? 'warning'
      : 'normal'

  const urgencyConfig = {
    critical: {
      color: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-50 dark:bg-red-900/20',
      border: 'border-red-200 dark:border-red-800',
      progress: '[&>div]:bg-red-500',
      badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      icon: AlertTriangle,
      label: 'Urgent',
    },
    warning: {
      color: 'text-yellow-600 dark:text-yellow-400',
      bg: 'bg-yellow-50 dark:bg-yellow-900/20',
      border: 'border-yellow-200 dark:border-yellow-800',
      progress: '[&>div]:bg-yellow-500',
      badge: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      icon: Flame,
      label: 'This week',
    },
    normal: {
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
      border: 'border-indigo-200 dark:border-indigo-800',
      progress: '[&>div]:bg-indigo-500',
      badge: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
      icon: Clock,
      label: 'Active',
    },
  }

  const config = urgencyConfig[timeLeft.isExpired ? 'critical' : urgencyLevel]
  const StatusIcon = config.icon

  if (timeLeft.isExpired) {
    return (
      <div
        className={cn(
          'flex items-center gap-2 p-3 rounded-xl bg-gray-100 dark:bg-gray-800',
          className
        )}
      >
        <CheckCircle2 className="h-4 w-4 text-gray-400" />
        <span className="text-sm text-gray-500 dark:text-gray-400">{label} — Expired</span>
      </div>
    )
  }

  if (variant === 'inline') {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <StatusIcon className={cn('h-3.5 w-3.5', config.color)} />
        <span className={cn('text-xs font-medium', config.color)}>
          {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m remaining
        </span>
      </div>
    )
  }

  if (variant === 'banner') {
    return (
      <div
        className={cn(
          'flex items-center justify-between gap-4 p-4 rounded-xl border',
          config.bg,
          config.border,
          className
        )}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              'h-9 w-9 rounded-lg flex items-center justify-center',
              config.bg
            )}
          >
            <StatusIcon className={cn('h-5 w-5', config.color)} />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{label}</p>
            <p className={cn('text-xs font-medium', config.color)}>
              {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 min-w-[100px]">
          <Badge className={cn('text-xs border-0', config.badge)}>
            {config.label}
          </Badge>
          <Progress
            value={remainingPercent}
            className={cn('h-1.5 w-24', config.progress)}
          />
        </div>
      </div>
    )
  }

  // Default: card
  return (
    <Card
      className={cn(
        'border shadow-sm overflow-hidden',
        config.border,
        config.bg,
        className
      )}
    >
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusIcon className={cn('h-4 w-4', config.color)} />
            <p className="text-sm font-semibold text-gray-900 dark:text-white">{label}</p>
          </div>
          <Badge className={cn('text-xs border-0', config.badge)}>
            {config.label}
          </Badge>
        </div>

        {/* Time display */}
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { value: timeLeft.days, label: 'Days' },
            { value: timeLeft.hours, label: 'Hours' },
            { value: timeLeft.minutes, label: 'Min' },
            { value: timeLeft.seconds, label: 'Sec' },
          ].map(({ value, label: unitLabel }) => (
            <div
              key={unitLabel}
              className="bg-white dark:bg-gray-900 rounded-lg p-2 shadow-sm"
            >
              <p
                className={cn(
                  'text-xl font-extrabold tabular-nums leading-none',
                  config.color
                )}
              >
                {String(value).padStart(2, '0')}
              </p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 uppercase tracking-wide">
                {unitLabel}
              </p>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500">
            <span>Time elapsed</span>
            <span>{remainingPercent}% remaining</span>
          </div>
          <Progress
            value={remainingPercent}
            className={cn('h-1.5 rounded-full', config.progress)}
          />
        </div>
      </CardContent>
    </Card>
  )
}

// ── Multi-reward countdown display ───────────────────────────

interface RewardCountdownsProps {
  memberRewards: {
    reward_type: string
    reward?: { name: string; duration_days: number }
    unlocked_at: string
    expires_at: string | null
  }[]
}

export function RewardCountdowns({ memberRewards }: RewardCountdownsProps) {
  const active = memberRewards.filter((mr) => {
    if (!mr.expires_at) return false
    return new Date(mr.expires_at) > new Date()
  })

  if (active.length === 0) return null

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
        ⏱️ Reward Deadlines
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {active.map((mr) => (
          <CountdownTimer
            key={mr.reward_type}
            targetDate={mr.expires_at}
            label={mr.reward?.name ?? mr.reward_type}
            totalDays={mr.reward?.duration_days ?? 30}
            startDate={mr.unlocked_at}
            variant="card"
          />
        ))}
      </div>
    </div>
  )
}