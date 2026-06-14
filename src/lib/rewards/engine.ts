import type { RewardType, MemberReward, Reward, RewardProgress } from '@/types'
export const REWARD_DEFINITIONS: Record<
  RewardType,
  {
    name: string
    requiredPoints: number
    durationDays: number
    description: string
    emoji: string
    color: string
    gradient: string
  }
> = {
  GOA: {
    name: 'Goa Trip',
    requiredPoints: 175,
    durationDays: 30,
    description: 'Qualify for the Goa Trip reward',
    emoji: '🏖️',
    color: '#06B6D4',
    gradient: 'from-cyan-500 to-blue-500',
  },

  LAUNCH_EVENT: {
    name: 'Launch Event',
    requiredPoints: 250,
    durationDays: 30,
    description: 'Exclusive access to the prestigious Launch Event',
    emoji: '🎉',
    color: '#8B5CF6',
    gradient: 'from-violet-600 to-purple-500',
  },

  INTERNATIONAL_ASIAN_TOUR: {
    name: 'International Asian Tour',
    requiredPoints: 350,
    durationDays: 45,
    description: 'Experience the ultimate International Asian Tour',
    emoji: '✈️',
    color: '#F97316',
    gradient: 'from-orange-500 to-amber-400',
  },
}
export function calculateRewardProgress(
  reward: Reward,
  currentPoints: number,
  memberReward?: MemberReward
): RewardProgress {
  const isUnlocked = !!memberReward
  const progress = Math.min(Math.round((currentPoints / reward.required_points) * 100), 100)
  const pointsNeeded = Math.max(reward.required_points - currentPoints, 0)

  return {
    reward,
    current_points: currentPoints,
    required_points: reward.required_points,
    progress_percentage: progress,
    is_unlocked: isUnlocked,
    unlocked_at: memberReward?.unlocked_at ?? null,
    expires_at: memberReward?.expires_at ?? null,
    points_needed: pointsNeeded,
  }
}

export function calculateAllRewardProgress(
  rewards: Reward[],
  currentPoints: number,
  memberRewards: MemberReward[]
): RewardProgress[] {
  return rewards.map((reward) => {
    const memberReward = memberRewards.find((mr) => mr.reward_id === reward.id)
    return calculateRewardProgress(reward, currentPoints, memberReward)
  })
}

export function getNextReward(
  rewards: Reward[],
  currentPoints: number,
  memberRewards: MemberReward[]
): RewardProgress | null {
  const unlockedRewardIds = new Set(memberRewards.map((mr) => mr.reward_id))
  const pending = rewards
    .filter((r) => !unlockedRewardIds.has(r.id) && r.is_active)
    .sort((a, b) => a.required_points - b.required_points)

  if (pending.length === 0) return null
  const next = pending[0]
  return calculateRewardProgress(next, currentPoints)
}

export function getDaysRemaining(expiresAt: string | null): number | null {
  if (!expiresAt) return null
  const now = new Date()
  const expiry = new Date(expiresAt)
  const diffMs = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  return Math.max(diffDays, 0)
}