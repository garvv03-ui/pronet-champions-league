'use client'

import { useState } from 'react'
import {
  CheckCircle2,
  XCircle,
  Eye,
  FileImage,
  ExternalLink,
  Clock,
  User,
  Tag,
  MessageSquare,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import type { Activity } from '@/types'
import { ACTIVITY_ICONS, ACTIVITY_LABELS } from '@/constants'
import {
  formatRelativeTime,
  formatDateTime,
  getInitials,
  cn,
} from '@/lib/utils'
import { calculatePoints } from '@/lib/points/calculator'
import { useApproveActivity } from '@/hooks/useActivities'

interface ApprovalCardProps {
  activity: Activity
  onActionComplete: () => void
}

export function ApprovalCard({ activity, onActionComplete }: ApprovalCardProps) {
  const { approveActivity, rejectActivity, isProcessing } = useApproveActivity()
  const [showDetail, setShowDetail] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [adminNotes, setAdminNotes] = useState('')
  const [reasonError, setReasonError] = useState('')

  const member = activity.member as {
    full_name: string
    email: string
    team_name: string
    current_rank: string
    profile_picture: string | null
  } | null

  const pointsPreview = calculatePoints(
    activity.activity_type,
    activity.previous_followers ?? undefined,
    activity.current_followers ?? undefined
  )

  const handleApprove = async () => {
    const result = await approveActivity(activity.id, adminNotes || undefined)
    if (result.success) {
      setShowDetail(false)
      onActionComplete()
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      setReasonError('Rejection reason is required')
      return
    }
    setReasonError('')
    const result = await rejectActivity(activity.id, rejectionReason)
    if (result.success) {
      setShowRejectDialog(false)
      setShowDetail(false)
      onActionComplete()
    }
  }

  return (
    <>
      <Card className="border-0 shadow-sm hover:shadow-md transition-shadow bg-white dark:bg-gray-900">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Member Avatar */}
            <Avatar className="h-9 w-9 flex-shrink-0">
              <AvatarImage src={member?.profile_picture ?? ''} />
              <AvatarFallback className="bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                {member ? getInitials(member.full_name) : 'U'}
              </AvatarFallback>
            </Avatar>

            {/* Content */}
            <div className="flex-1 min-w-0 space-y-2">
              {/* Member info */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {member?.full_name ?? 'Unknown Member'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {member?.team_name ?? '—'} · {member?.current_rank ?? '—'}
                  </p>
                </div>
                <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-0 text-xs flex-shrink-0 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Pending
                </Badge>
              </div>

              {/* Activity info */}
              <div className="flex items-center gap-2">
                <span className="text-base">
                  {ACTIVITY_ICONS[activity.activity_type]}
                </span>
                <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                  {ACTIVITY_LABELS[activity.activity_type]}
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    'text-xs ml-auto',
                    pointsPreview.points > 0
                      ? 'border-green-300 text-green-700 dark:border-green-700 dark:text-green-400'
                      : 'border-gray-300 text-gray-500'
                  )}
                >
                  +{pointsPreview.points} pts
                </Badge>
              </div>

              {/* Social media followers */}
              {activity.activity_type === 'social_media_promotion' && (
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Followers: {activity.previous_followers} → {activity.current_followers}
                  {' '}(+{(activity.current_followers ?? 0) - (activity.previous_followers ?? 0)})
                  {activity.social_media_platform && ` · ${activity.social_media_platform}`}
                </p>
              )}

              {/* Description */}
              {activity.description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                  {activity.description}
                </p>
              )}

              {/* Meta row */}
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {formatRelativeTime(activity.submitted_at)}
                </p>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-gray-500 hover:text-indigo-600"
                    onClick={() => setShowDetail(true)}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" />
                    Review
                  </Button>
                  <Button
                    size="sm"
                    className="h-7 px-2.5 bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-900/20 dark:hover:bg-red-900/40 dark:text-red-400"
                    variant="ghost"
                    onClick={() => setShowRejectDialog(true)}
                    disabled={isProcessing}
                  >
                    <XCircle className="h-3.5 w-3.5 mr-1" />
                    Reject
                  </Button>
                  <Button
                    size="sm"
                    className="h-7 px-2.5 bg-green-600 hover:bg-green-700 text-white"
                    onClick={handleApprove}
                    disabled={isProcessing}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                    Approve
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <span>{ACTIVITY_ICONS[activity.activity_type]}</span>
              {ACTIVITY_LABELS[activity.activity_type]}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto">
            {/* Member */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
              <Avatar className="h-10 w-10">
                <AvatarImage src={member?.profile_picture ?? ''} />
                <AvatarFallback className="bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-sm font-bold">
                  {member ? getInitials(member.full_name) : 'U'}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {member?.full_name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {member?.email} · {member?.team_name}
                </p>
              </div>
            </div>

            {/* Points Preview */}
            <div className="flex items-center justify-between p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800">
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm text-indigo-700 dark:text-indigo-300 font-medium">
                  Points to Award
                </span>
              </div>
              <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                +{pointsPreview.points} pts
              </span>
            </div>

            {/* Details grid */}
            <div className="space-y-2">
              <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-gray-800">
                <span className="text-xs text-gray-500 dark:text-gray-400">Submitted</span>
                <span className="text-xs text-gray-900 dark:text-white">
                  {formatDateTime(activity.submitted_at)}
                </span>
              </div>
              {activity.activity_type === 'social_media_promotion' && (
                <>
                  <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500">Platform</span>
                    <span className="text-xs text-gray-900 dark:text-white">
                      {activity.social_media_platform ?? '—'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-gray-800">
                    <span className="text-xs text-gray-500">Followers</span>
                    <span className="text-xs text-gray-900 dark:text-white">
                      {activity.previous_followers} → {activity.current_followers}
                      {' '}(+{(activity.current_followers ?? 0) - (activity.previous_followers ?? 0)})
                    </span>
                  </div>
                </>
              )}
              {activity.description && (
                <div className="py-1.5 space-y-1">
                  <span className="text-xs text-gray-500">Description</span>
                  <p className="text-xs text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 p-2 rounded">
                    {activity.description}
                  </p>
                </div>
              )}
            </div>

            {/* Proof */}
            {activity.proof_url && (
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Proof / Screenshot
                </p>
                {activity.proof_url.match(/\.(jpg|jpeg|png|webp)$/i) ? (
                  <div className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activity.proof_url}
                      alt="Proof"
                      className="w-full object-contain max-h-64"
                    />
                  </div>
                ) : (
  <a
    href={activity.proof_url}
    target="_blank"
    rel="noopener noreferrer"
    className="flex items-center gap-2 text-sm text-indigo-600 hover:underline p-2 rounded bg-gray-50 dark:bg-gray-800"
  >
    <FileImage className="h-4 w-4" />
    View proof document
    <ExternalLink className="h-3.5 w-3.5 ml-auto" />
  </a>
)}
                
              </div>
            )}

            {/* Admin Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="admin_notes" className="text-xs font-medium">
                Admin Notes{' '}
                <span className="text-gray-400 font-normal">(optional)</span>
              </Label>
              <Textarea
                id="admin_notes"
                placeholder="Add notes for the member..."
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="text-sm resize-none"
              />
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setShowDetail(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setShowDetail(false)
                setShowRejectDialog(true)
              }}
              disabled={isProcessing}
            >
              <XCircle className="h-4 w-4 mr-1.5" />
              Reject
            </Button>
            <Button
              className="bg-green-600 hover:bg-green-700 text-white"
              onClick={handleApprove}
              disabled={isProcessing}
            >
              <CheckCircle2 className="h-4 w-4 mr-1.5" />
              Approve (+{pointsPreview.points} pts)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <XCircle className="h-5 w-5" />
              Reject Activity
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900">
              <p className="text-sm text-red-700 dark:text-red-300">
                <strong>{member?.full_name}</strong> submitted{' '}
                <strong>{ACTIVITY_LABELS[activity.activity_type]}</strong>
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="rejection_reason" className="text-sm font-medium">
                Rejection Reason <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="rejection_reason"
                placeholder="Explain why this activity is being rejected..."
                rows={3}
                value={rejectionReason}
                onChange={(e) => {
                  setRejectionReason(e.target.value)
                  setReasonError('')
                }}
                className={cn(
                  'text-sm resize-none',
                  reasonError ? 'border-red-500' : ''
                )}
              />
              {reasonError && (
                <p className="text-xs text-red-500">{reasonError}</p>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setShowRejectDialog(false)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={isProcessing || !rejectionReason.trim()}
            >
              <XCircle className="h-4 w-4 mr-1.5" />
              Confirm Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}