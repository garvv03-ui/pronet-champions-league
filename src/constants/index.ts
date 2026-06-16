import {
  Users,
  Gift,
  Trophy,
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  Star,
} from 'lucide-react'

export const APP_NAME = 'ProNet Champions League'

export const APP_DESCRIPTION =
  'ProNet Champions League Competition Platform'

export const ACTIVITY_LABELS = {
  new_joining_direct: 'New Joining Direct',
  addon_sale: 'Add-On Sale',
  morning_meeting_invite: 'Morning Meeting Invite',
  invitation_screenshot: 'Invitation Screenshot',
  team_meeting_training_get_together:
    'Team Meeting / Training / Get Together',
  rank_upgrade: 'Rank Upgrade',
  social_media_promotion: 'Social Media Promotion',
}

export const ACTIVITY_ICONS = {
  new_joining_direct: '👥',
  addon_sale: '💰',
  morning_meeting_invite: '☀️',
  invitation_screenshot: '📸',
  team_meeting_training_get_together: '🎓',
  rank_upgrade: '🏆',
  social_media_promotion: '📱',
}

export const SOCIAL_MEDIA_PLATFORMS = [
  'Instagram',
  'Facebook',
  'YouTube',
  'LinkedIn',
  'Twitter',
  'Telegram',
]

export const MEMBER_RANKS = [
  'Associate',
  'Senior Associate',
  'Manager',
  'Senior Manager',
  'Director',
  'Executive Director',
]

export const MAX_FILE_SIZE = 10 * 1024 * 1024

export const ACCEPTED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]

export const PROFILE_PICTURES_BUCKET =
  'profile-pictures'

export const ACTIVITY_PROOFS_BUCKET =
  'activity-proofs'

export const CHART_COLORS = {
  primary: '#6366F1',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
}

export const ACTIVITY_TYPE_COLORS = {
  new_joining_direct: '#6366F1',
  addon_sale: '#8B5CF6',
  morning_meeting_invite: '#14B8A6',
  invitation_screenshot: '#F59E0B',
  team_meeting_training_get_together: '#EC4899',
  rank_upgrade: '#10B981',
  social_media_promotion: '#EF4444',
}

export const NOTIFICATION_ICONS = {
  activity_approved: CheckCircle,
  activity_rejected: XCircle,
  reward_unlocked: Gift,
  badge_earned: Trophy,
  rank_upgrade: Star,
  system_announcement: Bell,
  points_updated: Users,
  leaderboard_change: Trophy,
  default: Clock,
}
import type { BadgeType } from '@/types'

export const BADGE_METADATA: Record<
  BadgeType,
  {
    name: string
    description: string
    icon: string
    color: string
  }
> = {
  FIRST_ACTIVITY: {
    name: 'First Activity',
    description: 'Complete your first activity',
    icon: '🎯',
    color: '#3B82F6',
  },
  FIVE_ACTIVITIES: {
    name: '5 Activities',
    description: 'Complete 5 activities',
    icon: '🔥',
    color: '#8B5CF6',
  },
  TEN_ACTIVITIES: {
    name: '10 Activities',
    description: 'Complete 10 activities',
    icon: '🚀',
    color: '#10B981',
  },
  TWENTY_FIVE_ACTIVITIES: {
    name: '25 Activities',
    description: 'Complete 25 activities',
    icon: '⭐',
    color: '#F59E0B',
  },
  FIFTY_ACTIVITIES: {
    name: '50 Activities',
    description: 'Complete 50 activities',
    icon: '🏆',
    color: '#EF4444',
  },
  HUNDRED_ACTIVITIES: {
    name: '100 Activities',
    description: 'Complete 100 activities',
    icon: '👑',
    color: '#DC2626',
  },
  FIRST_APPROVAL: {
    name: 'First Approval',
    description: 'Get your first activity approved',
    icon: '✅',
    color: '#22C55E',
  },
  STREAK_7_DAYS: {
    name: '7 Day Streak',
    description: 'Stay active for 7 days',
    icon: '⚡',
    color: '#EAB308',
  },
  STREAK_30_DAYS: {
    name: '30 Day Streak',
    description: 'Stay active for 30 days',
    icon: '🔥',
    color: '#F97316',
  },
  TOP_10_LEADERBOARD: {
    name: 'Top 10',
    description: 'Reach Top 10 leaderboard',
    icon: '🥇',
    color: '#EAB308',
  },
  TOP_3_LEADERBOARD: {
    name: 'Top 3',
    description: 'Reach Top 3 leaderboard',
    icon: '🥈',
    color: '#94A3B8',
  },
  LEADERBOARD_CHAMPION: {
    name: 'Champion',
    description: 'Reach Rank #1',
    icon: '👑',
    color: '#FACC15',
  },
  GOA_QUALIFIER: {
    name: 'Goa Qualifier',
    description: 'Qualify for Goa trip',
    icon: '🏖️',
    color: '#06B6D4',
  },
  LAUNCH_EVENT_QUALIFIER: {
    name: 'Launch Event',
    description: 'Qualify for Launch Event',
    icon: '🎉',
    color: '#8B5CF6',
  },
  ASIAN_TOUR_QUALIFIER: {
    name: 'Asian Tour',
    description: 'Qualify for International Asian Tour',
    icon: '✈️',
    color: '#F97316',
  },
  SOCIAL_MEDIA_STAR: {
    name: 'Social Star',
    description: 'Excel in social media promotion',
    icon: '📱',
    color: '#EC4899',
  },
  TEAM_PLAYER: {
    name: 'Team Player',
    description: 'Attend team activities',
    icon: '🤝',
    color: '#14B8A6',
  },
  RANK_ACHIEVER: {
    name: 'Rank Achiever',
    description: 'Achieve a rank upgrade',
    icon: '📈',
    color: '#6366F1',
  },
  EARLY_BIRD: {
    name: 'Early Bird',
    description: 'Submit activities before 9 AM',
    icon: '🌅',
    color: '#F59E0B',
  },
  CONSISTENCY_KING: {
    name: 'Consistency King',
    description: 'Stay consistently active',
    icon: '💎',
    color: '#8B5CF6',
  },
}