'use client'

import { useState, useEffect, useCallback } from 'react'
import type { LeaderboardEntry, TeamRanking } from '@/types'

export function useLeaderboard(teamName?: string, limit = 50) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trigger, setTrigger] = useState(0)

  const refetch = useCallback(() => setTrigger((t) => t + 1), [])

  useEffect(() => {
    const fetch_ = async () => {
      setIsLoading(true)
      const params = new URLSearchParams()
      params.set('limit', limit.toString())
      if (teamName) params.set('team_name', teamName)

      try {
        const res = await fetch(`/api/leaderboard?${params}`)
        const json = await res.json()
        if (!res.ok) throw new Error(json.error)
        setEntries(json.data ?? [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch')
      } finally {
        setIsLoading(false)
      }
    }
    fetch_()
  }, [teamName, limit, trigger])

  return { entries, isLoading, error, refetch }
}

export function useTeamRankings() {
  const [rankings, setRankings] = useState<TeamRanking[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trigger, setTrigger] = useState(0)

  const refetch = useCallback(() => setTrigger((t) => t + 1), [])

  useEffect(() => {
    const fetch_ = async () => {
      setIsLoading(true)
      try {
        const res = await fetch('/api/teams?view=rankings')
        const json = await res.json()
        if (!res.ok) throw new Error(json.error)
        setRankings(json.data ?? [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch')
      } finally {
        setIsLoading(false)
      }
    }
    fetch_()
  }, [trigger])

  return { rankings, isLoading, error, refetch }
}