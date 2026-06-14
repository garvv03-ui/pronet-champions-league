'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Loader2, Bell, Send, CheckCircle2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import type { NotificationType } from '@/types'

const notificationSchema = z.object({
  title: z.string().min(3).max(100),
  message: z.string().min(5).max(500),
  type: z.enum([
    'system_announcement',
    'activity_approved',
    'activity_rejected',
    'reward_unlocked',
    'badge_earned',
    'rank_upgrade',
    'points_updated',
    'leaderboard_change',
  ] as const),
  send_to_all: z.boolean().default(true),
})

type FormValues = z.infer<typeof notificationSchema>

const NOTIFICATION_TYPES: { value: NotificationType; label: string }[] = [
  { value: 'system_announcement', label: 'System Announcement' },
  { value: 'points_updated', label: 'Points Update' },
  { value: 'leaderboard_change', label: 'Leaderboard Change' },
  { value: 'rank_upgrade', label: 'Rank Upgrade' },
]

export default function AdminNotificationsPage() {
  const [isSending, setIsSending] = useState(false)
  const [lastSent, setLastSent] = useState<{ title: string; count: number } | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(notificationSchema),
    defaultValues: { type: 'system_announcement', send_to_all: true },
  })

  const sendToAll = watch('send_to_all')

  const onSubmit = async (values: FormValues) => {
    setIsSending(true)
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setLastSent({ title: values.title, count: json.sent_to })
      toast.success(`Notification sent to ${json.sent_to} members`)
      reset()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to send')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <DashboardLayout role="admin" title="Send Notifications">
      <div className="max-w-xl space-y-5">
        {lastSent && (
          <Alert className="bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-green-700 dark:text-green-300">
              <strong>{lastSent.title}</strong> sent to{' '}
              <strong>{lastSent.count}</strong> members successfully.
            </AlertDescription>
          </Alert>
        )}

        <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="h-4 w-4 text-indigo-600" />
              Broadcast Notification
            </CardTitle>
            <CardDescription className="text-xs">
              Send a message to all active members
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Notification Type</Label>
                <Select
                  defaultValue="system_announcement"
                  onValueChange={(v) => setValue('type', v as NotificationType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NOTIFICATION_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Title *</Label>
                <Input
                  placeholder="Notification title"
                  {...register('title')}
                  className={errors.title ? 'border-red-500' : ''}
                />
                {errors.title && (
                  <p className="text-xs text-red-500">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Message *</Label>
                <Textarea
                  placeholder="Write your message..."
                  rows={4}
                  {...register('message')}
                  className={cn('resize-none', errors.message ? 'border-red-500' : '')}
                />
                {errors.message && (
                  <p className="text-xs text-red-500">{errors.message.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    Send to all members
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Broadcast to all active members
                  </p>
                </div>
                <Switch
                  checked={sendToAll}
                  onCheckedChange={(v) => setValue('send_to_all', v)}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white"
                disabled={isSending}
              >
                {isSending ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Sending...</>
                ) : (
                  <><Send className="h-4 w-4 mr-2" />Send Notification</>
                )}
              </Button>
            </CardContent>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  )
}