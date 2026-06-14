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

export const CHART_COLORS = [
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#F59E0B',
  '#EF4444',
]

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