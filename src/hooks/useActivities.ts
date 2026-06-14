'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Activity, ActivityFilters, PaginationParams } from '@/types'
import { toast } from 'sonner'

interface UseActivitiesOptions extends ActivityFilters, PaginationParams {}

interface UseActivitiesReturn {
  activities: Activity[]
  total: number
  totalPages: number
  isLoading: boolean
  error: string | null
  refetch: () => void
}

export function useActivities(options: Partial<UseActivitiesOptions> = {}): UseActivitiesReturn {
  const {
    page = 1,
    pageSize = 10,
    status,
    activity_type,
    member_id,
    start_date,
    end_date,
    search,
  } = options

  const [activities, setActivities] = useState<Activity[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [trigger, setTrigger] = useState(0)

  const refetch = useCallback(() => setTrigger((t) => t + 1), [])

  useEffect(() => {
    const fetchActivities = async () => {
      setIsLoading(true)
      setError(null)
      const params = new URLSearchParams()
      params.set('page', page.toString())
      params.set('pageSize', pageSize.toString())
      if (status) params.set('status', status)
      if (activity_type) params.set('activity_type', activity_type)
      if (member_id) params.set('member_id', member_id)
      if (start_date) params.set('start_date', start_date)
      if (end_date) params.set('end_date', end_date)
      if (search) params.set('search', search)

      try {
        const res = await fetch(`/api/activities?${params.toString()}`)
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Failed to fetch')
        setActivities(json.data ?? [])
        setTotal(json.total ?? 0)
        setTotalPages(json.totalPages ?? 0)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to fetch activities'
        setError(msg)
      } finally {
        setIsLoading(false)
      }
    }

    fetchActivities()
  }, [page, pageSize, status, activity_type, member_id, start_date, end_date, search, trigger])

  return { activities, total, totalPages, isLoading, error, refetch }
}

export function useSubmitActivity() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submitActivity = useCallback(async (data: Record<string, unknown>) => {
    setIsSubmitting(true)
    try {
      const res = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Submission failed')
      toast.success('Activity submitted successfully!')
      return { success: true, data: json.data }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Submission failed'
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      setIsSubmitting(false)
    }
  }, [])

  return { submitActivity, isSubmitting }
}

export function useApproveActivity() {
  const [isProcessing, setIsProcessing] = useState(false)

  const approveActivity = useCallback(
    async (activityId: string, adminNotes?: string) => {
      setIsProcessing(true)
      try {
        const res = await fetch(`/api/activities/${activityId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'approve', admin_notes: adminNotes }),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Approval failed')
        toast.success('Activity approved and points awarded!')
        return { success: true, data: json.data }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Approval failed'
        toast.error(msg)
        return { success: false, error: msg }
      } finally {
        setIsProcessing(false)
      }
    },
    []
  )

  const rejectActivity = useCallback(
    async (activityId: string, rejectionReason: string) => {
      setIsProcessing(true)
      try {
        const res = await fetch(`/api/activities/${activityId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reject', rejection_reason: rejectionReason }),
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Rejection failed')
        toast.success('Activity rejected')
        return { success: true }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Rejection failed'
        toast.error(msg)
        return { success: false, error: msg }
      } finally {
        setIsProcessing(false)
      }
    },
    []
  )

  return { approveActivity, rejectActivity, isProcessing }
}