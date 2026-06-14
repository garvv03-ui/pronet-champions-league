'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { StatCard } from '@/components/dashboard/StatCard'
import {
  PointsOverTimeChart,
  ActivityBreakdownChart,
  StatusPieChart,
} from '@/components/admin/AnalyticsChart'
import { ExportButton } from '@/components/shared/ExportButton'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Activity,
  Star,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react'
import type { ActivityType } from '@/types'
import { formatDate } from '@/lib/utils'

export default function AdminAnalyticsPage() {
  const [activityBreakdown, setActivityBreakdown] = useState<
    { activity_type: ActivityType; count: number; points: number }[]
  >([])
  const [pointsOverTime, setPointsOverTime] = useState<
    { date: string; points: number; activities: number }[]
  >([])
  const [isLoading, setIsLoading] = useState(true)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      const res = await fetch('/api/activities?pageSize=1000&status=approved')
      const json = await res.json()
      const activities = json.data ?? []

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
          activity_type: k as ActivityType,
          count: v.count,
          points: v.points,
        }))
      )

      const last30Days: { date: string; points: number; activities: number }[] = []
      for (let i = 29; i >= 0; i--) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        const dateStr = formatDate(d.toISOString(), 'MMM dd')
        const dayActivities = activities.filter(
          (a: { submitted_at: string; points_awarded: number }) =>
            formatDate(a.submitted_at, 'MMM dd') === dateStr
        )
        last30Days.push({
          date: dateStr,
          points: dayActivities.reduce(
            (sum: number, a: { points_awarded: number }) => sum + (a.points_awarded ?? 0),
            0
          ),
          activities: dayActivities.length,
        })
      }
      setPointsOverTime(last30Days)
      setIsLoading(false)
    }
    fetchData()
  }, [])

  const totalApproved = activityBreakdown.reduce((s, d) => s + d.count, 0)
  const totalPoints = activityBreakdown.reduce((s, d) => s + d.points, 0)

  return (
    <DashboardLayout role="admin" title="Analytics">
      <div className="space-y-6">
        {/* Date + Export controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
          <div className="flex gap-3 items-end flex-wrap">
            <div className="space-y-1">
              <Label className="text-xs">From</Label>
              <Input
                type="date"
                className="h-8 text-xs w-36"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">To</Label>
              <Input
                type="date"
                className="h-8 text-xs w-36"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <ExportButton
              reportType="activities"
              startDate={startDate || undefined}
              endDate={endDate || undefined}
              label="Export Activities"
            />
            <ExportButton
              reportType="points"
              startDate={startDate || undefined}
              endDate={endDate || undefined}
              label="Export Points"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Approved Activities"
            value={totalApproved}
            icon={CheckCircle2}
            color="green"
            isLoading={isLoading}
          />
          <StatCard
            title="Total Points Awarded"
            value={totalPoints}
            icon={Star}
            color="indigo"
            isLoading={isLoading}
          />
          <StatCard
            title="Activity Types"
            value={activityBreakdown.length}
            icon={Activity}
            color="purple"
            isLoading={isLoading}
          />
          <StatCard
            title="Avg Pts / Activity"
            value={totalApproved > 0 ? Math.round(totalPoints / totalApproved) : 0}
            icon={TrendingUp}
            color="blue"
            isLoading={isLoading}
          />
        </div>

        {/* Charts */}
        <PointsOverTimeChart data={pointsOverTime} isLoading={isLoading} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ActivityBreakdownChart data={activityBreakdown} isLoading={isLoading} />
          <StatusPieChart
            pending={0}
            approved={totalApproved}
            rejected={0}
            isLoading={isLoading}
          />
        </div>
      </div>
    </DashboardLayout>
  )
}