import type { BadgeType, Activity, Profile } from '@/types'

export interface BadgeCheckResult {
  earned: BadgeType[]
}

export function checkActivityCountBadges(totalActivities: number): BadgeType[] {
  const earned: BadgeType[] = []
  if (totalActivities >= 1) earned.push('FIRST_ACTIVITY')
  if (totalActivities >= 5) earned.push('FIVE_ACTIVITIES')
  if (totalActivities >= 10) earned.push('TEN_ACTIVITIES')
  if (totalActivities >= 25) earned.push('TWENTY_FIVE_ACTIVITIES')
  if (totalActivities >= 50) earned.push('FIFTY_ACTIVITIES')
  if (totalActivities >= 100) earned.push('HUNDRED_ACTIVITIES')
  return earned
}

export function checkApprovalBadges(approvedCount: number): BadgeType[] {
  const earned: BadgeType[] = []
  if (approvedCount >= 1) earned.push('FIRST_APPROVAL')
  return earned
}

export function checkSocialMediaBadge(activities: Activity[]): BadgeType[] {
  const earned: BadgeType[] = []
  const socialPoints = activities
    .filter((a) => a.activity_type === 'social_media_promotion' && a.status === 'approved')
    .reduce((sum, a) => sum + (a.points_awarded ?? 0), 0)
  if (socialPoints >= 50) earned.push('SOCIAL_MEDIA_STAR')
  return earned
}

export function checkTeamPlayerBadge(activities: Activity[]): BadgeType[] {
  const earned: BadgeType[] = []
  const teamMeetingCount = activities.filter(
    (a) =>
      a.activity_type === 'team_meeting_training_get_together' && a.status === 'approved'
  ).length
  if (teamMeetingCount >= 5) earned.push('TEAM_PLAYER')
  return earned
}

export function checkRankAchieverBadge(activities: Activity[]): BadgeType[] {
  const earned: BadgeType[] = []
  const rankUpgrade = activities.some(
    (a) => a.activity_type === 'rank_upgrade' && a.status === 'approved'
  )
  if (rankUpgrade) earned.push('RANK_ACHIEVER')
  return earned
}

export function checkEarlyBirdBadge(activities: Activity[]): BadgeType[] {
  const earned: BadgeType[] = []
  const earlyBird = activities.some((a) => {
    const hour = new Date(a.submitted_at).getHours()
    return hour < 9
  })
  if (earlyBird) earned.push('EARLY_BIRD')
  return earned
}

export function checkConsistencyBadge(activities: Activity[]): BadgeType[] {
  const earned: BadgeType[] = []
  const uniqueDays = new Set(
    activities.map((a) => new Date(a.submitted_at).toDateString())
  )
  if (uniqueDays.size >= 10) earned.push('CONSISTENCY_KING')
  return earned
}

export function checkRewardQualifierBadges(totalPoints: number): BadgeType[] {
  const earned: BadgeType[] = []
  if (totalPoints >= 175) earned.push('GOA_QUALIFIER')
  if (totalPoints >= 250) earned.push('LAUNCH_EVENT_QUALIFIER')
  if (totalPoints >= 350) earned.push('ASIAN_TOUR_QUALIFIER')
  return earned
}

export function checkLeaderboardBadges(rank: number): BadgeType[] {
  const earned: BadgeType[] = []
  if (rank <= 10) earned.push('TOP_10_LEADERBOARD')
  if (rank <= 3) earned.push('TOP_3_LEADERBOARD')
  if (rank === 1) earned.push('LEADERBOARD_CHAMPION')
  return earned
}

export function evaluateAllBadges(
  profile: Profile,
  activities: Activity[],
  leaderboardRank?: number
): BadgeType[] {
  const allBadges = new Set<BadgeType>()

  const totalSubmitted = activities.length
  checkActivityCountBadges(totalSubmitted).forEach((b) => allBadges.add(b))
  checkApprovalBadges(profile.approved_activities).forEach((b) => allBadges.add(b))
  checkSocialMediaBadge(activities).forEach((b) => allBadges.add(b))
  checkTeamPlayerBadge(activities).forEach((b) => allBadges.add(b))
  checkRankAchieverBadge(activities).forEach((b) => allBadges.add(b))
  checkEarlyBirdBadge(activities).forEach((b) => allBadges.add(b))
  checkConsistencyBadge(activities).forEach((b) => allBadges.add(b))
  checkRewardQualifierBadges(profile.total_points).forEach((b) => allBadges.add(b))
  if (leaderboardRank !== undefined) {
    checkLeaderboardBadges(leaderboardRank).forEach((b) => allBadges.add(b))
  }

  return Array.from(allBadges)
}