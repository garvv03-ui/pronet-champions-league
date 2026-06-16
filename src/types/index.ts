export type UserRole = 'member' | 'admin' | 'super_admin'

export type ActivityType =
  | 'new_joining_direct'
  | 'addon_sale'
  | 'morning_meeting_invite'
  | 'invitation_screenshot'
  | 'team_meeting_training_get_together'
  | 'rank_upgrade'
  | 'social_media_promotion'

export type SubmissionStatus =
  | 'pending'
  | 'approved'
  | 'rejected'

export type RewardType =
  | 'GOA'
  | 'LAUNCH_EVENT'
  | 'INTERNATIONAL_ASIAN_TOUR'

export interface Profile {
  id: string
  full_name: string
  email: string
  mobile_number: string | null
  referral_id: string | null
  sponsor_name: string | null
  team_name: string | null
  current_rank: string
  join_date: string
  profile_picture: string | null
  role: UserRole
  is_active: boolean
  total_points: number
  approved_activities: number
  pending_activities: number
  rejected_activities: number
  last_activity_at: string | null
  created_at: string
  updated_at: string
}

export interface Activity {
  id: string
  member_id: string
  activity_type: ActivityType
  description: string | null
  proof_url: string | null
  proof_file_name: string | null
  status: SubmissionStatus
  points_awarded: number
  previous_followers: number | null
  current_followers: number | null
  social_media_platform: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  rejection_reason: string | null
  admin_notes: string | null
  submitted_at: string
  created_at: string
  updated_at: string

  member?: Profile
  reviewer?: Profile
}

export interface Reward {
  id: string
  reward_type: RewardType
  name: string
  description: string | null
  required_points: number
  duration_days: number
  is_active: boolean
  image_url: string | null
  created_at: string
  updated_at: string
}

export interface MemberReward {
  id: string
  member_id: string
  reward_id: string
  reward_type: RewardType
  points_at_unlock: number
  unlocked_at: string
  expires_at: string | null
  is_claimed: boolean
  claimed_at: string | null
}

export interface Badge {
  id: string
  badge_type: string
  name: string
  description: string
  icon: string
  color: string
  points_reward: number
  is_active: boolean
  created_at: string
}

export interface MemberBadge {
  id: string
  member_id: string
  badge_id: string
  badge_type: string
  earned_at: string
}


export interface Notification {
  id: string
  member_id: string
  type: NotificationType
  title: string
  message: string
  is_read: boolean
  metadata: Record<string, unknown>
  created_at: string
  read_at: string | null
}

export interface Team {
  id: string
  name: string
  description: string | null
  leader_id: string | null
  total_points: number
  member_count: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AuditLog {
  id: string
  actor_id: string | null
  actor_email: string | null
  action: AuditAction
  resource_type: string
  resource_id: string | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  metadata: Record<string, unknown> | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
}

export interface RewardProgress {
  reward: Reward
  current_points: number
  required_points: number
  progress_percentage: number
  is_unlocked: boolean
  unlocked_at: string | null
  expires_at: string | null
  points_needed: number
}

export interface AdminDashboardStats {
  total_members: number
  active_members: number
  pending_activities: number
  approved_activities: number
  rejected_activities: number
  total_points_awarded: number
  total_rewards_unlocked: number
}

export interface LeaderboardEntry {
  id: string
  full_name: string
  email?: string
  profile_picture?: string | null
  team_name?: string | null
  current_rank?: string | null
  total_points: number
  approved_activities?: number

  rank?: number
  rank_position?: number
}

export interface TeamRanking {
  team_name: string
  total_points: number
  member_count: number
  avg_points: number
  rank: number
}

export type BadgeType =
  | 'FIRST_ACTIVITY'
  | 'FIVE_ACTIVITIES'
  | 'TEN_ACTIVITIES'
  | 'TWENTY_FIVE_ACTIVITIES'
  | 'FIFTY_ACTIVITIES'
  | 'HUNDRED_ACTIVITIES'
  | 'FIRST_APPROVAL'
  | 'STREAK_7_DAYS'
  | 'STREAK_30_DAYS'
  | 'TOP_10_LEADERBOARD'
  | 'TOP_3_LEADERBOARD'
  | 'LEADERBOARD_CHAMPION'
  | 'GOA_QUALIFIER'
  | 'LAUNCH_EVENT_QUALIFIER'
  | 'ASIAN_TOUR_QUALIFIER'
  | 'SOCIAL_MEDIA_STAR'
  | 'TEAM_PLAYER'
  | 'RANK_ACHIEVER'
  | 'EARLY_BIRD'
  | 'CONSISTENCY_KING'


export type AuditAction =
  | 'login'
  | 'logout'
  | 'activity_submitted'
  | 'activity_approved'
  | 'activity_rejected'
  | 'points_awarded'
  | 'points_deducted'
  | 'user_created'
  | 'user_updated'
  | 'user_deleted'
  | 'role_changed'
  | 'profile_updated'
  | 'export_generated'
  | 'reward_unlocked'
  | 'badge_awarded'
  | 'notification_sent'

  export type ExportFormat =
  | 'csv'
  | 'xlsx'
  | 'pdf'
  | 'json'


 // =========================
// COMMON FILTERS
// =========================

export interface ActivityFilters {
  status?: SubmissionStatus
  activity_type?: ActivityType
  member_id?: string
  start_date?: string
  end_date?: string
  search?: string
}

export interface PaginationParams {
  page?: number
  pageSize?: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface ApiResponse<T = unknown> {
  success?: boolean
  data?: T
  error?: string
}

// =========================
// POINTS LEDGER
// =========================

export type PointsTransactionType =
  | 'credit'
  | 'debit'

export interface PointsLedger {
  id: string
  member_id: string
  points: number
  transaction_type: PointsTransactionType
  description: string | null
  reference_id?: string | null
  activity_id?: string | null
  created_at: string

  member?: Profile
}



// =========================
// LEADERBOARD
// =========================

export interface LeaderboardFilters {
  team_name?: string
  rank?: string
  search?: string
}

// =========================
// NOTIFICATIONS
// =========================

export type NotificationType =
  | 'system_announcement'
  | 'activity_approved'
  | 'activity_rejected'
  | 'reward_unlocked'
  | 'badge_earned'
  | 'rank_upgrade'
  | 'points_updated'
  | 'leaderboard_change'

// =========================
// DASHBOARD
// =========================

export interface DashboardStats {
  total_members: number
  active_members: number
  pending_activities: number
  approved_activities: number
  rejected_activities: number
  total_points_awarded: number
  total_rewards_unlocked: number
}

// =========================
// BADGES
// =========================

export interface BadgeWithEarned extends Badge {
  is_earned: boolean
  earned_at?: string | null
}

// =========================
// ANALYTICS
// =========================

export interface PointsOverTimeData {
  date: string
  points: number
  activities: number
}

export interface ActivityBreakdownData {
  activity_type: ActivityType
  count: number
  points: number
}

// =========================
// AUDIT
// =========================

export interface AuditLogFilters {
  action?: AuditAction
  actor_id?: string
  start_date?: string
  end_date?: string
}