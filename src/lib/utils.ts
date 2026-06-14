import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, parseISO } from 'date-fns'
import type { ActivityType } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string, fmt = 'MMM dd, yyyy'): string {
  try {
    return format(parseISO(dateString), fmt)
  } catch {
    return dateString
  }
}

export function formatDateTime(dateString: string): string {
  try {
    return format(parseISO(dateString), 'MMM dd, yyyy HH:mm')
  } catch {
    return dateString
  }
}

export function formatRelativeTime(dateString: string): string {
  try {
    return formatDistanceToNow(parseISO(dateString), { addSuffix: true })
  } catch {
    return dateString
  }
}

export function formatPoints(points: number): string {
  if (points >= 1000) {
    return `${(points / 1000).toFixed(1)}k`
  }
  return points.toString()
}

export function calculateSocialMediaPoints(
  previousFollowers: number,
  currentFollowers: number
): number {
  const diff = currentFollowers - previousFollowers
  if (diff <= 0) return 0
  return Math.floor(diff / 5) * 5
}

export function getActivityPoints(
  activityType: ActivityType,
  previousFollowers?: number,
  currentFollowers?: number
): number {
  switch (activityType) {
    case 'new_joining_direct':
      return 10
    case 'addon_sale':
      return 5
    case 'morning_meeting_invite':
      return 2
    case 'invitation_screenshot':
      return 5
    case 'team_meeting_training_get_together':
      return 15
    case 'rank_upgrade':
      return 25
    case 'social_media_promotion':
      if (previousFollowers !== undefined && currentFollowers !== undefined) {
        return calculateSocialMediaPoints(previousFollowers, currentFollowers)
      }
      return 0
    default:
      return 0
  }
}

export function getProgressPercentage(current: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(Math.round((current / target) * 100), 100)
}

export function generateReferralId(userId: string): string {
  const hash = userId.replace(/-/g, '').substring(0, 8).toUpperCase()
  return `PCL-${hash}`
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength)}...`
}

export function capitalizeWords(str: string): string {
  return str
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export function formatActivityType(activityType: ActivityType): string {
  const labels: Record<ActivityType, string> = {
    new_joining_direct: 'New Joining (Direct)',
    addon_sale: 'Addon Sale',
    morning_meeting_invite: 'Morning Meeting Invite',
    invitation_screenshot: 'Invitation Screenshot',
    team_meeting_training_get_together: 'Team Meeting / Training / Get Together',
    rank_upgrade: 'Rank Upgrade',
    social_media_promotion: 'Social Media Promotion',
  }
  return labels[activityType] || capitalizeWords(activityType)
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
}

export function getRankColor(rank: number): string {
  if (rank === 1) return 'text-yellow-500'
  if (rank === 2) return 'text-gray-400'
  if (rank === 3) return 'text-amber-600'
  return 'text-gray-600 dark:text-gray-400'
}

export function getRankBadge(rank: number): string {
  if (rank === 1) return '🥇'
  if (rank === 2) return '🥈'
  if (rank === 3) return '🥉'
  return `#${rank}`
}

export function getDaysRemaining(expiresAt: string | null): number | null {
  if (!expiresAt) return null
  const now = new Date()
  const expiry = parseISO(expiresAt)
  const diffMs = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  return diffDays > 0 ? diffDays : 0
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}