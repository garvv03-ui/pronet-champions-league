'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Reward, MemberReward, RewardProgress } from '@/types'
import { calculateAllRewardProgress, getNextReward } from '@/lib/rewards/engine'

export function useRewards(memberId?: string) {
  const [rewards, setRewards] = useState<Reward[]>([])
  const [memberRewards, setMemberRewards] = useState<MemberReward[]>([])
  const [currentPoints, setCurrentPoints] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trigger, setTrigger] = useState(0)

  const refetch = useCallback(() => setTrigger((t) => t + 1), [])

  useEffect(() => {
    const fetch_ = async () => {
      setIsLoading(true)
      const params = new URLSearchParams()
      if (memberId) params.set('member_id', memberId)
      try {
        const res = await fetch(`/api/rewards?${params.toString()}`)
        const json = await res.json()
        if (!res.ok) throw new Error(json.error)
        setRewards(json.rewards ?? [])
        setMemberRewards(json.memberRewards ?? [])
        setCurrentPoints(json.currentPoints ?? 0)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch rewards')
      } finally {
        setIsLoading(false)
      }
    }
    fetch_()
  }, [memberId, trigger])

  const progress: RewardProgress[] = calculateAllRewardProgress(
    rewards,
    currentPoints,
    memberRewards
  )

  const nextReward = getNextReward(rewards, currentPoints, memberRewards)

  return {
    rewards,
    memberRewards,
    currentPoints,
    progress,
    nextReward,
    isLoading,
    error,
    refetch,
  }
}