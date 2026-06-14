'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  Users,
  CheckCircle2,
  Clock,
  Star,
  Gift,
  ArrowRight,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { StatCard } from '@/components/dashboard/StatCard'
import { ApprovalCard } from '@/components/admin/ApprovalCard'
import { TeamRankings } from '@/components/admin/TeamRankings'
import {
  PointsOverTimeChart,
  ActivityBreakdownChart,
  StatusPieChart,
} from '@/components/admin/AnalyticsChart'
import type { Activity as ActivityType, AdminDashboardStats, Profile } from '@/types'
import { formatDate } from '@/lib/utils'
import { useTeamRankings } from '@/hooks/useLeaderboard'

interface AdminDashboardClientProps {
  initialProfile: Profile
  initialStats: AdminDashboardStats | null
}

export function AdminDashboardClient({
  initialProfile,
  initialStats,
}: AdminDashboardClientProps) {
  const [pendingActivities, setPendingActivities] = useState<ActivityType[]>([])
  const [activityBreakdown, setActivityBreakdown] = useState<
    { activity_type: string; count: number; points: number }[]
  >([])
  const [pointsOverTime, setPointsOverTime] = useState<
    { date: string; points: number; activities: number }[]
  >([])
  const [isLoadingPending, setIsLoadingPending] = useState(true)
  const [isLoadingCharts, setIsLoadingCharts] = useState(true)
  const [stats] = useState<AdminDashboardStats | null>(initialStats)
  const [pendingTrigger, setPendingTrigger] = useState(0)

  const { rankings, isLoading: rankingsLoading } = useTeamRankings()

  useEffect(() => {
    const fetchPending = async () => {
      setIsLoadingPending(true)
      const res = await fetch('/api/activities?status=pending&pageSize=10')
      const json = await res.json()
      if (res.ok) setPendingActivities(json.data ?? [])
      setIsLoadingPending(false)
    }
    fetchPending()
  }, [pendingTrigger])

  useEffect(() => {
    const fetchAnalytics = async () => {
      setIsLoadingCharts(true)
      try {
        const res = await fetch('/api/activities?pageSize=1000&status=approved')
        const json = await res.json()
        const activities: ActivityType[] = json.data ?? []

        const breakdownMap: Record<string, { count: number; points: number }> = {}
        for (const a of activities) {
          if (!breakdownMap[a.activity_type]) {
            breakdownMap[a.activity_type] = { count: 0, points: 0 }
          }
          breakdownMap[a.activity_type].count += 1
          breakdownMap[a.activity_type].points += a.points_awarded ?? 0
        }
        setActivityBreakdown(
          Object.entries(breakdownMap).map(([k, v]) => ({
            activity_type: k,
            count: v.count,
            points: v.points,
          }))
        )

        const last14: { date: string; points: number; activities: number }[] = []
        for (let i = 13; i >= 0; i--) {
          const d = new Date()
          d.setDate(d.getDate() - i)
          const dateStr = formatDate(d.toISOString(), 'MMM dd')
          const day = activities.filter(
            (a) => formatDate(a.submitted_at, 'MMM dd') === dateStr
          )
          last14.push({
            date: dateStr,
            points: day.reduce((sum, a) => sum + (a.points_awarded ?? 0), 0),
            activities: day.length,
          })
        }
        setPointsOverTime(last14)
      } finally {
        setIsLoadingCharts(false)
      }
    }
    fetchAnalytics()
  }, [])

  return (
    <DashboardLayout
      role={initialProfile.role as 'admin' | 'super_admin'}
      title="Admin Dashboard"
    >
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Welcome Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-800 via-gray-900 to-slate-800 p-5 sm:p-6 text-white shadow-lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-gray-400 text-sm">
                Welcome back, {initialProfile.full_name}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold mt-0.5">Admin Dashboard</h2>
              <p className="text-gray-400 text-sm mt-1 capitalize">
                Role: {initialProfile.role.replace('_', ' ')}
              </p>
            </div>
            {(stats?.pending_activities ?? 0) > 0 && (
              <div className="flex items-center gap-2 bg-yellow-500/20 border border-yellow-500/30 rounded-xl px-4 py-3 w-fit">
                <AlertCircle className="h-5 w-5 text-yellow-400 flex-shrink-0" />
                <div>
                  <p className="text-yellow-300 font-bold text-xl leading-none">
                    {stats?.pending_activities}
                  </p>
                  <p className="text-yellow-400/80 text-xs">Pending</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <StatCard title="Total Members" value={stats?.total_members ?? 0} icon={Users} color="indigo" subtitle={`${stats?.active_members ?? 0} active`} />
          <StatCard title="Pending" value={stats?.pending_activities ?? 0} icon={Clock} color="yellow" subtitle="Awaiting review" />
          <StatCard title="Approved" value={stats?.approved_activities ?? 0} icon={CheckCircle2} color="green" subtitle="Total approved" />
          <StatCard title="Points Awarded" value={stats?.total_points_awarded ?? 0} icon={Star} color="purple" subtitle="Total lifetime" />
          <StatCard title="Rewards" value={stats?.total_rewards_unlocked ?? 0} icon={Gift} color="blue" subtitle="Unlocked" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <PointsOverTimeChart data={pointsOverTime} isLoading={isLoadingCharts} />
          </div>
          <StatusPieChart
            pending={stats?.pending_activities ?? 0}
            approved={stats?.approved_activities ?? 0}
            rejected={stats?.rejected_activities ?? 0}
            isLoading={!stats}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ActivityBreakdownChart data={activityBreakdown as never} isLoading={isLoadingCharts} />
          <TeamRankings rankings={rankings.slice(0, 5)} isLoading={rankingsLoading} />
        </div>

        {/* Pending Approvals */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              Pending Approvals
              {(stats?.pending_activities ?? 0) > 0 && (
                <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs px-2 py-0.5 rounded-full font-normal">
                  {stats?.pending_activities}
                </span>
              )}
            </h3>
            <Button asChild variant="ghost" size="sm" className="text-indigo-600 dark:text-indigo-400">
              <Link href="/admin/activities?status=pending">
                View all <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Link>
            </Button>
          </div>

          {isLoadingPending ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-28 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : pendingActivities.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <CardContent className="py-10 text-center">
                <CheckCircle2 className="h-10 w-10 text-green-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  All caught up!
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  No pending activities to review
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {pendingActivities.map((activity) => (
                <ApprovalCard
                  key={activity.id}
                  activity={activity}
                  onActionComplete={() => setPendingTrigger((t) => t + 1)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}