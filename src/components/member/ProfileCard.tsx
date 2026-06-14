'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Camera, Edit2, Save, X, Loader2, Copy, CheckCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import type { Profile } from '@/types'
import { useProfile } from '@/hooks/useProfile'
import { MEMBER_RANKS, PROFILE_PICTURES_BUCKET } from '@/constants'
import { formatDate, getInitials } from '@/lib/utils'
import { toast } from 'sonner'

const profileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  mobile_number: z.string().min(10, 'Enter a valid mobile number'),
  sponsor_name: z.string().min(2, 'Sponsor name required'),
  team_name: z.string().min(2, 'Team name required'),
  current_rank: z.string().min(1, 'Select a rank'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

interface ProfileCardProps {
  profile: Profile
  isOwnProfile?: boolean
}

export function ProfileCard({ profile, isOwnProfile = true }: ProfileCardProps) {
  const { updateProfile, isLoading } = useProfile()
  const [isEditing, setIsEditing] = useState(false)
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [copied, setCopied] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile.full_name,
      mobile_number: profile.mobile_number ?? '',
      sponsor_name: profile.sponsor_name ?? '',
      team_name: profile.team_name ?? '',
      current_rank: profile.current_rank,
    },
  })

  const onSubmit = async (values: ProfileFormValues) => {
    await updateProfile(values)
    setIsEditing(false)
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploadingPhoto(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('bucket', PROFILE_PICTURES_BUCKET)
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      await updateProfile({ profile_picture: json.url })
      toast.success('Profile picture updated!')
    } catch (err) {
      toast.error('Failed to upload photo')
    } finally {
      setIsUploadingPhoto(false)
    }
  }

  const copyReferralId = () => {
    if (profile.referral_id) {
      navigator.clipboard.writeText(profile.referral_id)
      setCopied(true)
      toast.success('Referral ID copied!')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Card className="border-0 shadow-md bg-white dark:bg-gray-900">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Profile</CardTitle>
          {isOwnProfile && !isEditing && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-8 gap-1.5"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Avatar */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative">
            <Avatar className="h-24 w-24 ring-4 ring-indigo-100 dark:ring-indigo-900">
              <AvatarImage src={profile.profile_picture ?? ''} alt={profile.full_name} />
              <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-2xl font-bold">
                {getInitials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
            {isOwnProfile && (
              <label
                htmlFor="photo-upload"
                className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-indigo-600 hover:bg-indigo-700 flex items-center justify-center cursor-pointer shadow-md transition-colors"
              >
                {isUploadingPhoto ? (
                  <Loader2 className="h-4 w-4 text-white animate-spin" />
                ) : (
                  <Camera className="h-4 w-4 text-white" />
                )}
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                  disabled={isUploadingPhoto}
                />
              </label>
            )}
          </div>

          <div className="text-center">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              {profile.full_name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{profile.email}</p>
            <Badge className="mt-1.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 border-0">
              {profile.current_rank}
            </Badge>
          </div>

          {/* Referral ID */}
          {profile.referral_id && (
            <button
              onClick={copyReferralId}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="text-xs font-mono text-gray-600 dark:text-gray-300">
                {profile.referral_id}
              </span>
              {copied ? (
                <CheckCheck className="h-3.5 w-3.5 text-green-500" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-gray-400" />
              )}
            </button>
          )}
        </div>

        {/* Profile Form / Details */}
        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input id="full_name" {...register('full_name')} />
              {errors.full_name && (
                <p className="text-xs text-red-500">{errors.full_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mobile_number">Mobile Number</Label>
              <Input id="mobile_number" {...register('mobile_number')} />
              {errors.mobile_number && (
                <p className="text-xs text-red-500">{errors.mobile_number.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="sponsor_name">Sponsor Name</Label>
              <Input id="sponsor_name" {...register('sponsor_name')} />
              {errors.sponsor_name && (
                <p className="text-xs text-red-500">{errors.sponsor_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="team_name">Team Name</Label>
              <Input id="team_name" {...register('team_name')} />
              {errors.team_name && (
                <p className="text-xs text-red-500">{errors.team_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Current Rank</Label>
              <Select
                defaultValue={profile.current_rank}
                onValueChange={(v) => setValue('current_rank', v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MEMBER_RANKS.map((rank) => (
                    <SelectItem key={rank} value={rank}>
                      {rank}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsEditing(false)}
              >
                <X className="h-4 w-4 mr-1" /> Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-1" />
                )}
                Save
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-3 divide-y divide-gray-100 dark:divide-gray-800">
            {[
              { label: 'Email', value: profile.email },
              { label: 'Mobile', value: profile.mobile_number ?? '—' },
              { label: 'Sponsor', value: profile.sponsor_name ?? '—' },
              { label: 'Team', value: profile.team_name ?? '—' },
              { label: 'Rank', value: profile.current_rank },
              { label: 'Join Date', value: formatDate(profile.join_date) },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center pt-3 first:pt-0">
                <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-white text-right max-w-[55%] truncate">
                  {value}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}