import type { ActivityType } from '@/types'

export interface PointCalculationResult {
  points: number
  breakdown: string
  isValid: boolean
  error?: string
}

export function calculatePoints(
  activityType: ActivityType,
  previousFollowers?: number,
  currentFollowers?: number
): PointCalculationResult {
  switch (activityType) {
    case 'new_joining_direct':
      return {
        points: 10,
        breakdown: '10 points for new direct joining',
        isValid: true,
      }

    case 'addon_sale':
      return {
        points: 5,
        breakdown: '5 points for addon sale',
        isValid: true,
      }

    case 'morning_meeting_invite':
      return {
        points: 2,
        breakdown: '2 points for morning meeting invite',
        isValid: true,
      }

    case 'invitation_screenshot':
      return {
        points: 5,
        breakdown: '5 points for invitation screenshot',
        isValid: true,
      }

    case 'team_meeting_training_get_together':
      return {
        points: 15,
        breakdown: '15 points for team meeting / training / get together',
        isValid: true,
      }

    case 'rank_upgrade':
      return {
        points: 25,
        breakdown: '25 points for rank upgrade',
        isValid: true,
      }

    case 'social_media_promotion': {
      if (previousFollowers === undefined || currentFollowers === undefined) {
        return {
          points: 0,
          breakdown: 'Follower counts required for social media promotion',
          isValid: false,
          error: 'Please provide both previous and current follower counts',
        }
      }
      if (previousFollowers < 0 || currentFollowers < 0) {
        return {
          points: 0,
          breakdown: 'Follower counts must be non-negative',
          isValid: false,
          error: 'Follower counts cannot be negative',
        }
      }
      if (currentFollowers < previousFollowers) {
        return {
          points: 0,
          breakdown: 'No points awarded — follower count decreased',
          isValid: true,
        }
      }
      const diff = currentFollowers - previousFollowers
      const points = Math.floor(diff / 5) * 5
      return {
        points,
        breakdown: `${diff} new followers → ${Math.floor(diff / 5)} × 5 pts = ${points} points`,
        isValid: true,
      }
    }

    default:
      return {
        points: 0,
        breakdown: 'Unknown activity type',
        isValid: false,
        error: 'Unknown activity type',
      }
  }
}

export function getMaxPointsForActivity(activityType: ActivityType): number {
  const map: Record<ActivityType, number> = {
    new_joining_direct: 10,
    addon_sale: 5,
    morning_meeting_invite: 2,
    invitation_screenshot: 5,
    team_meeting_training_get_together: 15,
    rank_upgrade: 25,
    social_media_promotion: Infinity,
  }
  return map[activityType] ?? 0
}

export function getPointsLabel(activityType: ActivityType): string {
  const map: Record<ActivityType, string> = {
    new_joining_direct: '10 pts',
    addon_sale: '5 pts',
    morning_meeting_invite: '2 pts',
    invitation_screenshot: '5 pts',
    team_meeting_training_get_together: '15 pts',
    rank_upgrade: '25 pts',
    social_media_promotion: '5 pts per 5 followers',
  }
  return map[activityType] ?? '0 pts'
}

export function previewPoints(
  activityType: ActivityType,
  previousFollowers?: number,
  currentFollowers?: number
): number {
  return calculatePoints(activityType, previousFollowers, currentFollowers).points
}