'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import {
  Loader2,
  Info,
  TrendingUp,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { FileUpload } from '@/components/activities/FileUpload'
import { useSubmitActivity } from '@/hooks/useActivities'
import { calculatePoints, previewPoints } from '@/lib/points/calculator'
import { ACTIVITY_LABELS, ACTIVITY_ICONS, SOCIAL_MEDIA_PLATFORMS } from '@/constants'
import type { ActivityType } from '@/types'
import { cn } from '@/lib/utils'

const activitySchema = z.object({
  activity_type: z.enum([
    'new_joining_direct',
    'addon_sale',
    'morning_meeting_invite',
    'invitation_screenshot',
    'team_meeting_training_get_together',
    'rank_upgrade',
    'social_media_promotion',
  ] as const),
  description: z.string().max(500, 'Description too long').optional(),
  previous_followers: z.coerce.number().int().min(0).optional(),
  current_followers: z.coerce.number().int().min(0).optional(),
  social_media_platform: z.string().optional(),
})
.refine(
  (data) => {
    if (data.activity_type === 'social_media_promotion') {
      return data.previous_followers !== undefined && data.current_followers !== undefined
    }
    return true
  },
  {
    message: 'Follower counts are required for social media promotion',
    path: ['current_followers'],
  }
)

type ActivityFormValues = z.infer<typeof activitySchema>

const PROOF_REQUIRED_TYPES: ActivityType[] = [
  'new_joining_direct',
  'invitation_screenshot',
  'social_media_promotion',
  'rank_upgrade',
]

const ACTIVITY_TYPES: ActivityType[] = [
  'new_joining_direct',
  'addon_sale',
  'morning_meeting_invite',
  'invitation_screenshot',
  'team_meeting_training_get_together',
  'rank_upgrade',
  'social_media_promotion',
]

export function ActivityForm() {
  const router = useRouter()
  const { submitActivity, isSubmitting } = useSubmitActivity()

  const [proofUrl, setProofUrl] = useState<string | null>(null)
  const [proofFileName, setProofFileName] = useState<string | null>(null)
  const [proofError, setProofError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const [pointsPreview, setPointsPreview] = useState<number | null>(null)
  const [pointsBreakdown, setPointsBreakdown] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
  })

  const selectedType = watch('activity_type')
  const prevFollowers = watch('previous_followers')
  const currFollowers = watch('current_followers')

  const isSocialMedia = selectedType === 'social_media_promotion'
  const requiresProof = PROOF_REQUIRED_TYPES.includes(selectedType as ActivityType)

  // Live point preview
  useEffect(() => {
    if (!selectedType) return
    const result = calculatePoints(
      selectedType as ActivityType,
      isSocialMedia ? prevFollowers : undefined,
      isSocialMedia ? currFollowers : undefined
    )
    setPointsPreview(result.points)
    setPointsBreakdown(result.breakdown)
  }, [selectedType, prevFollowers, currFollowers, isSocialMedia])

  const onSubmit = async (values: ActivityFormValues) => {
    setServerError(null)
    setProofError(null)

    if (requiresProof && !proofUrl) {
      setProofError('Proof upload is required for this activity type')
      return
    }

    const result = await submitActivity({
      activity_type: values.activity_type,
      description: values.description || null,
      proof_url: proofUrl,
      proof_file_name: proofFileName,
      previous_followers: values.previous_followers ?? null,
      current_followers: values.current_followers ?? null,
      social_media_platform: values.social_media_platform || null,
    })

    if (result.success) {
      router.push('/member/activities')
      router.refresh()
    } else {
      setServerError(result.error || 'Submission failed')
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="border-0 shadow-md bg-white dark:bg-gray-900">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">
            Submit New Activity
          </CardTitle>
          <CardDescription>
            Submit your activity for review. Points will be awarded upon admin approval.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {/* Activity Type */}
            <div className="space-y-2">
              <Label htmlFor="activity_type" className="text-sm font-medium">
                Activity Type <span className="text-red-500">*</span>
              </Label>
              <Select
                onValueChange={(val) => {
                  setValue('activity_type', val as ActivityType)
                  setProofUrl(null)
                  setProofFileName(null)
                  setProofError(null)
                }}
              >
                <SelectTrigger
                  id="activity_type"
                  className={cn(
                    'h-11',
                    errors.activity_type ? 'border-red-500' : ''
                  )}
                >
                  <SelectValue placeholder="Select an activity type" />
                </SelectTrigger>
                <SelectContent>
                  {ACTIVITY_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      <div className="flex items-center gap-2">
                        <span>{ACTIVITY_ICONS[type]}</span>
                        <span>{ACTIVITY_LABELS[type]}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.activity_type && (
                <p className="text-xs text-red-500">{errors.activity_type.message}</p>
              )}
            </div>

            {/* Points Preview */}
            {selectedType && pointsPreview !== null && (
              <div
                className={cn(
                  'rounded-xl border p-4 flex items-center gap-3 transition-all',
                  pointsPreview > 0
                    ? 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800'
                    : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                )}
              >
                <div
                  className={cn(
                    'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0',
                    pointsPreview > 0
                      ? 'bg-indigo-100 dark:bg-indigo-800'
                      : 'bg-gray-100 dark:bg-gray-700'
                  )}
                >
                  <TrendingUp
                    className={cn(
                      'h-5 w-5',
                      pointsPreview > 0
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-gray-400'
                    )}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Estimated Points:{' '}
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                      {pointsPreview} pts
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {pointsBreakdown}
                  </p>
                </div>
              </div>
            )}

            {/* Social Media Specific Fields */}
            {isSocialMedia && (
              <div className="space-y-4 rounded-xl bg-pink-50 dark:bg-pink-900/10 border border-pink-100 dark:border-pink-900 p-4">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📱</span>
                  <p className="text-sm font-semibold text-pink-800 dark:text-pink-300">
                    Social Media Promotion Details
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="social_media_platform">Platform</Label>
                  <Select
                    onValueChange={(val) => setValue('social_media_platform', val)}
                  >
                    <SelectTrigger id="social_media_platform">
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      {SOCIAL_MEDIA_PLATFORMS.map((platform) => (
                        <SelectItem key={platform} value={platform}>
                          {platform}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="previous_followers">
                      Previous Followers <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="previous_followers"
                      type="number"
                      min="0"
                      placeholder="e.g. 100"
                      {...register('previous_followers')}
                      className={errors.previous_followers ? 'border-red-500' : ''}
                    />
                    {errors.previous_followers && (
                      <p className="text-xs text-red-500">
                        {errors.previous_followers.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="current_followers">
                      Current Followers <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="current_followers"
                      type="number"
                      min="0"
                      placeholder="e.g. 130"
                      {...register('current_followers')}
                      className={errors.current_followers ? 'border-red-500' : ''}
                    />
                    {errors.current_followers && (
                      <p className="text-xs text-red-500">
                        {errors.current_followers.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2 text-xs text-pink-700 dark:text-pink-400">
                  <Info className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                  <span>
                    You earn 5 points for every 5 new followers gained. Example: 30 new followers
                    = 30 points.
                  </span>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">
                Description{' '}
                <span className="text-gray-400 text-xs font-normal">(optional)</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Add any additional details about this activity..."
                rows={3}
                {...register('description')}
                className={errors.description ? 'border-red-500' : ''}
              />
              {errors.description && (
                <p className="text-xs text-red-500">{errors.description.message}</p>
              )}
            </div>

            {/* File Upload */}
            {selectedType && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label>
                    Proof Upload{' '}
                    {requiresProof ? (
                      <span className="text-red-500">*</span>
                    ) : (
                      <span className="text-gray-400 text-xs font-normal">(optional)</span>
                    )}
                  </Label>
                  {requiresProof && (
                    <Badge variant="outline" className="text-xs border-orange-300 text-orange-600">
                      Required
                    </Badge>
                  )}
                </div>

                <FileUpload
                  onUploadComplete={({ url, fileName }) => {
                    setProofUrl(url)
                    setProofFileName(fileName)
                    setProofError(null)
                  }}
                  onUploadError={(err) => setProofError(err)}
                  disabled={isSubmitting}
                  label=""
                />

                {proofError && (
                  <p className="text-xs text-red-500">{proofError}</p>
                )}

                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <Info className="h-3 w-3" />
                  {requiresProof
                    ? 'A screenshot or proof document is required for this activity'
                    : 'Upload a screenshot or document to support your submission'}
                </p>
              </div>
            )}

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
                disabled={isSubmitting || !selectedType}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Activity'
                )}
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  )
}