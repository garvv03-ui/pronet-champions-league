'use client'

import { useState, useEffect, useCallback } from 'react'
import type { PointsLedger } from '@/types'

export function usePoints(memberId?: string, page = 1, pageSize = 20) {
  const [ledger, setLedger] = useState<PointsLedger[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [currentBalance, setCurrentBalance] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trigger, setTrigger] = useState(0)

  const refetch = useCallback(() => setTrigger((t) => t + 1), [])

  useEffect(() => {
    const fetch_ = async () => {
      setIsLoading(true)
      const params = new URLSearchParams()
      params.set('page', page.toString())
      params.set('pageSize', pageSize.toString())
      if (memberId) params.set('member_id', memberId)
      try {
        const res = await fetch(`/api/points?${params.toString()}`)
        const json = await res.json()
        if (!res.ok) throw new Error(json.error)
        setLedger(json.data ?? [])
        setTotal(json.total ?? 0)
        setTotalPages(json.totalPages ?? 0)
        setCurrentBalance(json.currentBalance ?? 0)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch points')
      } finally {
        setIsLoading(false)
      }
    }
    fetch_()
  }, [memberId, page, pageSize, trigger])

  return { ledger, total, totalPages, currentBalance, isLoading, error, refetch }
}