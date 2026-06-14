'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  XCircle,
  Clock,
  FileImage,
  ExternalLink,
  ArrowLeft,
  User,
  Calendar,
  Tag,
  MessageSquare,
  TrendingUp,
  Share2,
  AlertCircle,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { Activity } from '@/types'
import { ACTIVITY_ICONS, ACTIVITY_LABELS } from '@/constants'
import { calculatePoints } from '@/lib/points/calculator'
import { formatDateTime, formatRelativeTime, getInitials, cn } from '@/lib/utils'
import { useApproveActivity } from '@/hooks/useActivities'
import { toast } from 'sonner'

interface ActivityDetailClientProps {
  activity: Activity
  actorRole: string
  adminId: string
}

const STATUS_CONFIG = {
  pending: {
    icon: Clock,
    label: 'Pending Review',
    className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
    iconColor: 'text-yellow-600 dark:text-yellow-400',
  },
  approved: {
    icon: CheckCircle2,
    label: 'Approved',
    className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  rejected: {
    icon: XCircle,
    label: 'Rejected',
    className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    iconColor: 'text-red-600 dark:text-red-400',
  },
}

export function ActivityDetailClient({
  activity,
  actorRole,
  adminId,
}: ActivityDetailClientProps) {
  const router = useRouter()
  const { approveActivity, rejectActivity, isProcessing } = useApproveActivity()

  const [adminNotes, setAdminNotes] = useState(activity.admin_notes ?? '')
  const [rejectionReason, setRejectionReason] = useState('')
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectionError, setRejectionError] = useState('')

  const member = activity.member as {
    id: string
    full_name: string
    email: string
    mobile_number: string | null
    team_name: string | null
    current_rank: string
    profile_picture: string | null
    total_points: number
    approved_activities: number
    referral_id: string | null
    sponsor_name: string | null
    join_date: string
  } | null

  const reviewer = activity.reviewer as {
    id: string
    full_name: string
    email: string
  } | null

const statusConfig =
  STATUS_CONFIG[activity.status as keyof typeof STATUS_CONFIG]
const StatusIcon = statusConfig?.icon ?? Clock

  const pointsPreview = calculatePoints(
    activity.activity_type,
    activity.previous_followers ?? undefined,
    activity.current_followers ?? undefined
  )

  const handleApprove = async () => {
    const result = await approveActivity(activity.id, adminNotes || undefined)
    if (result.success) {
      toast.success(`Activity approved — ${pointsPreview.points} pts awarded`)
      router.push('/admin/activities')
      router.refresh()
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setRejectionError('Rejection reason is required')
      return
    }
    setRejectionError('')
    const result = await rejectActivity(activity.id, rejectionReason)
    if (result.success) {
      router.push('/admin/activities')
      router.refresh()
    }
  }

  const isProofImage = activity.proof_url?.match(/\.(jpg|jpeg|png|webp)$/i)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="gap-2 text-gray-500 hover:text-gray-900 dark:hover:text-white -ml-1"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Activities
      </Button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-2xl flex-shrink-0">
            {ACTIVITY_ICONS[activity.activity_type] ?? '📋'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {ACTIVITY_LABELS[activity.activity_type]}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Submitted {formatRelativeTime(activity.submitted_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <Badge className={cn('text-sm px-3 py-1 border-0 flex items-center gap-1.5', statusConfig.className)}>
            <StatusIcon className="h-4 w-4" />
            {statusConfig.label}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — Member + Activity details */}
        <div className="lg:col-span-2 space-y-5">
          {/* Member Card */}
          <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Submitted By
              </CardTitle>
            </CardHeader>
            <CardContent>
              {member ? (
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12 flex-shrink-0">
                    <AvatarImage src={member.profile_picture ?? ''} />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-purple-400 text-white font-bold">
                      {getInitials(member.full_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {member.full_name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{member.email}</p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs flex-shrink-0"
                        onClick={() => router.push(`/admin/members/${member.id}`)}
                      >
                        View Profile
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3">
                      {[
                        { label: 'Team', value: member.team_name ?? '—' },
                        { label: 'Rank', value: member.current_rank },
                        { label: 'Total Points', value: `${member.total_points.toLocaleString()} pts` },
                        { label: 'Approved Activities', value: member.approved_activities.toString() },
                        { label: 'Referral ID', value: member.referral_id ?? '—' },
                        { label: 'Sponsor', value: member.sponsor_name ?? '—' },
                      ].map(({ label, value }) => (
                        <div key={label}>
                          <p className="text-xs text-gray-400 dark:text-gray-500">{label}</p>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">{value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">Member not found</p>
              )}
            </CardContent>
          </Card>

          {/* Activity Details Card */}
          <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Tag className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Activity Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Timestamps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                  <Calendar className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Submitted</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {formatDateTime(activity.submitted_at)}
                    </p>
                  </div>
                </div>
                {activity.reviewed_at && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800">
                    <CheckCircle2 className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-gray-400 dark:text-gray-500">Reviewed</p>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {formatDateTime(activity.reviewed_at)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Social Media Fields */}
              {activity.activity_type === 'social_media_promotion' && (
                <div className="rounded-xl bg-pink-50 dark:bg-pink-900/10 border border-pink-100 dark:border-pink-900/30 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Share2 className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                    <p className="text-sm font-semibold text-pink-800 dark:text-pink-300">
                      Social Media Details
                    </p>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                      <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Platform</p>
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {activity.social_media_platform ?? '—'}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                      <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Previous</p>
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {activity.previous_followers?.toLocaleString() ?? '—'}
                      </p>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-900 rounded-lg shadow-sm">
                      <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Current</p>
                      <p className="text-sm font-semibold text-green-700 dark:text-green-400">
                        {activity.current_followers?.toLocaleString() ?? '—'}
                      </p>
                    </div>
                  </div>
                  {activity.previous_followers !== null && activity.current_followers !== null && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-pink-700 dark:text-pink-400 font-medium">
                        New followers gained:
                      </span>
                      <span className="font-bold text-pink-800 dark:text-pink-300">
                        +{(activity.current_followers - activity.previous_followers).toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Description */}
              {activity.description && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Description
                  </p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 rounded-xl p-3 leading-relaxed">
                    {activity.description}
                  </p>
                </div>
              )}

              {/* Rejection reason */}
              {activity.status === 'rejected' && activity.rejection_reason && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-red-500 uppercase tracking-wide">
                    Rejection Reason
                  </p>
                  <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl p-3">
                    <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700 dark:text-red-300">{activity.rejection_reason}</p>
                  </div>
                </div>
              )}

              {/* Admin notes */}
              {activity.admin_notes && activity.status !== 'pending' && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Admin Notes
                  </p>
                  <div className="flex items-start gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30 rounded-xl p-3">
                    <MessageSquare className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-700 dark:text-blue-300">{activity.admin_notes}</p>
                  </div>
                </div>
              )}

              {/* Reviewed by */}
              {reviewer && activity.status !== 'pending' && (
                <div className="flex items-center justify-between py-2 border-t border-gray-100 dark:border-gray-800">
                  <span className="text-xs text-gray-400 dark:text-gray-500">Reviewed by</span>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    {reviewer.full_name}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Proof Upload */}
          {activity.proof_url && (
            <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <FileImage className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Proof / Screenshot
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isProofImage ? (
                  <div className="space-y-3">
                    <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activity.proof_url}
                        alt="Activity proof"
                        className="w-full object-contain max-h-96"
                      />
                    </div>
                    <a
                      href={activity.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                      Open in new tab
                    </a>
                  </div>
                ) : (
                  <a
                    href={activity.proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors group"
                  >
                    <div className="h-10 w-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center flex-shrink-0">
                      <FileImage className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                        {activity.proof_file_name ?? 'View proof document'}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">Click to open</p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex-shrink-0 transition-colors" />
                  </a>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right column — Points + Actions */}
        <div className="space-y-5">
          {/* Points Preview */}
          <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Points
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activity.status === 'approved' ? (
                <div className="text-center py-3">
                  <p className="text-4xl font-extrabold text-green-600 dark:text-green-400">
                    +{activity.points_awarded}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Points awarded</p>
                </div>
              ) : activity.status === 'pending' ? (
                <div className="text-center py-3">
                  <p className="text-4xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    +{pointsPreview.points}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Points to award on approval</p>
                  {pointsPreview.breakdown && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                      {pointsPreview.breakdown}
                    </p>
                  )}
                </div>
              ) : (
                <div className="text-center py-3">
                  <p className="text-4xl font-extrabold text-gray-400 dark:text-gray-600">0</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">No points awarded</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Panel — only for pending */}
          {activity.status === 'pending' &&
 (actorRole === 'admin' || actorRole === 'super_admin') && (
            <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Review Action</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Admin notes field */}
                <div className="space-y-1.5">
                  <Label htmlFor="admin_notes" className="text-xs font-medium">
                    Admin Notes{' '}
                    <span className="text-gray-400 font-normal">(optional)</span>
                  </Label>
                  <Textarea
                    id="admin_notes"
                    placeholder="Add a note for the member..."
                    rows={3}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="resize-none text-sm"
                    disabled={isProcessing}
                  />
                </div>

                <Separator />

                {/* Approve */}
                {!showRejectForm && (
                  <Button
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-medium shadow-sm"
                    onClick={handleApprove}
                    disabled={isProcessing}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Approve (+{pointsPreview.points} pts)
                  </Button>
                )}

                {/* Reject toggle */}
                {!showRejectForm ? (
                  <Button
                    variant="outline"
                    className="w-full border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    onClick={() => setShowRejectForm(true)}
                    disabled={isProcessing}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject Activity
                  </Button>
                ) : (
                  <div className="space-y-3 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-4">
                    <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                      Confirm Rejection
                    </p>
                    <div className="space-y-1.5">
                      <Label htmlFor="rejection_reason" className="text-xs font-medium text-red-700 dark:text-red-300">
                        Reason <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="rejection_reason"
                        placeholder="Explain why this activity is being rejected..."
                        rows={3}
                        value={rejectionReason}
                        onChange={(e) => {
                          setRejectionReason(e.target.value)
                          setRejectionError('')
                        }}
                        className={cn('resize-none text-sm', rejectionError ? 'border-red-500' : '')}
                        disabled={isProcessing}
                      />
                      {rejectionError && (
                        <p className="text-xs text-red-500">{rejectionError}</p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          setShowRejectForm(false)
                          setRejectionReason('')
                          setRejectionError('')
                        }}
                        disabled={isProcessing}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1"
                        onClick={handleReject}
                        disabled={isProcessing || !rejectionReason.trim()}
                      >
                        <XCircle className="h-4 w-4 mr-1.5" />
                        Confirm Reject
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Already reviewed info */}
          {activity.status !== 'pending' && (
            <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
              <CardContent className="p-5">
                <div
                  className={cn(
                    'flex items-center gap-3 p-4 rounded-xl',
                    activity.status === 'approved'
                      ? 'bg-green-50 dark:bg-green-900/20'
                      : 'bg-red-50 dark:bg-red-900/20'
                  )}
                >
                  <StatusIcon
                    className={cn(
                      'h-6 w-6 flex-shrink-0',
                      activity.status === 'approved'
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    )}
                  />
                  <div>
                    <p
                      className={cn(
                        'text-sm font-semibold',
                        activity.status === 'approved'
                          ? 'text-green-800 dark:text-green-300'
                          : 'text-red-800 dark:text-red-300'
                      )}
                    >
                      {activity.status === 'approved' ? 'Activity Approved' : 'Activity Rejected'}
                    </p>
                    {activity.reviewed_at && (
                      <p
                        className={cn(
                          'text-xs mt-0.5',
                          activity.status === 'approved'
                            ? 'text-green-600 dark:text-green-400'
                            : 'text-red-600 dark:text-red-400'
                        )}
                      >
                        {formatRelativeTime(activity.reviewed_at)}
                      </p>
                    )}
                  </div>
                </div>

                {reviewer && (
                  <div className="mt-3 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-800 pt-3">
                    <span>Reviewed by</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {reviewer.full_name}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Quick navigation */}
          <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
            <CardContent className="p-4 space-y-2">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                Quick Links
              </p>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                onClick={() => router.push('/admin/activities?status=pending')}
              >
                <Clock className="h-4 w-4 mr-2" />
                All Pending Activities
              </Button>
              {member && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                  onClick={() => router.push(`/admin/members/${member.id}`)}
                >
                  <User className="h-4 w-4 mr-2" />
                  View Member Profile
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                onClick={() => router.push('/admin')}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Admin Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}