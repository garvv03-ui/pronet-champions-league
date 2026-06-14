'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'
import { useAuth } from '@/context/AuthContext'
import { toast } from 'sonner'

export function useProfile(profileId?: string) {
  const { user, refreshProfile } = useAuth()
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const targetId = profileId ?? user?.id

  const fetchProfile = useCallback(async () => {
    if (!targetId) return
    setIsLoading(true)
    setError(null)

    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', targetId)
      .single()

    if (fetchError) {
      setError(fetchError.message)
    } else {
      setProfile(data as Profile)
    }
    setIsLoading(false)
  }, [targetId, supabase])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const updateProfile = useCallback(
    async (updates: Partial<Profile>) => {
      if (!targetId) return { success: false, error: 'No user ID' }
      setIsLoading(true)

      const { data, error: updateError } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', targetId)
        .select()
        .single()

      if (updateError) {
        toast.error('Failed to update profile')
        setIsLoading(false)
        return { success: false, error: updateError.message }
      }

      setProfile(data as Profile)
      await refreshProfile()
      toast.success('Profile updated successfully')
      setIsLoading(false)
      return { success: true, data }
    },
    [targetId, supabase, refreshProfile]
  )

  return { profile, isLoading, error, fetchProfile, updateProfile }
}