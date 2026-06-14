'use client'

import { useState } from 'react'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { ExportButton } from '@/components/shared/ExportButton'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Users, Activity, Star, Gift, BarChart3, FileText } from 'lucide-react'

const REPORTS = [
  {
    id: 'members' as const,
    title: 'Members Report',
    description: 'All member profiles with points, activities, and status',
    icon: Users,
    color: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    badge: 'Full export',
    dateFilter: false,
  },
  {
    id: 'activities' as const,
    title: 'Activities Report',
    description: 'All submissions with status, points, and reviewer info',
    icon: Activity,
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-900/20',
    badge: 'Date filterable',
    dateFilter: true,
  },
  {
    id: 'points' as const,
    title: 'Points Ledger',
    description: 'Complete points transaction history for all members',
    icon: Star,
    color: 'text-yellow-600 dark:text-yellow-400',
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    badge: 'Date filterable',
    dateFilter: true,
  },
  {
    id: 'rewards' as const,
    title: 'Rewards Report',
    description: 'All unlocked rewards with member info and expiry',
    icon: Gift,
    color: 'text-purple-600 dark:text-purple-400',
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    badge: 'Full export',
    dateFilter: false,
  },
  {
    id: 'team_rankings' as const,
    title: 'Team Rankings',
    description: 'Team performance with total points and averages',
    icon: BarChart3,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    badge: 'Full export',
    dateFilter: false,
  },
]

export default function AdminReportsPage() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  return (
    <DashboardLayout role="admin" title="Reports & Exports">
      <div className="space-y-6 max-w-5xl">
        {/* Date Range */}
        <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Date Range Filter</CardTitle>
            <CardDescription className="text-xs">
              Applies to Activities and Points reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-4 flex-wrap">
              <div className="space-y-1.5">
                <Label className="text-xs">Start Date</Label>
                <Input
                  type="date"
                  className="h-9 text-sm w-44"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">End Date</Label>
                <Input
                  type="date"
                  className="h-9 text-sm w-44"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              {(startDate || endDate) && (
                <button
                  onClick={() => { setStartDate(''); setEndDate('') }}
                  className="text-xs text-gray-400 hover:text-gray-600 underline mb-1"
                >
                  Clear
                </button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Report Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {REPORTS.map((report) => (
            <Card
              key={report.id}
              className="border-0 shadow-sm bg-white dark:bg-gray-900 hover:shadow-md transition-shadow"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className={`h-10 w-10 rounded-xl ${report.bg} flex items-center justify-center`}>
                    <report.icon className={`h-5 w-5 ${report.color}`} />
                  </div>
                  <Badge variant="outline" className="text-xs border-gray-200 dark:border-gray-700 text-gray-500">
                    {report.badge}
                  </Badge>
                </div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                  {report.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">
                  {report.description}
                </p>
                <ExportButton
                  reportType={report.id}
                  startDate={report.dateFilter ? startDate || undefined : undefined}
                  endDate={report.dateFilter ? endDate || undefined : undefined}
                  label="Export"
                  variant="outline"
                  size="sm"
                />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-0 shadow-sm bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-900">
          <CardContent className="p-4 flex items-start gap-3">
            <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80">
              All reports can be exported as <strong>CSV</strong>, <strong>Excel (XLSX)</strong>, or{' '}
              <strong>PDF</strong>. Exports are logged in the audit trail.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}