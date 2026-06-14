'use client'

import { useState } from 'react'
import { Download, FileSpreadsheet, FileText, File, ChevronDown, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  exportToCSV,
  exportToXLSX,
  exportToPDF,
  MEMBER_REPORT_COLUMNS,
  ACTIVITY_REPORT_COLUMNS,
  POINTS_REPORT_COLUMNS,
  REWARDS_REPORT_COLUMNS,
  TEAM_REPORT_COLUMNS,
} from '@/lib/export/reports'
import type { ExportFormat } from '@/types'
import { formatDate } from '@/lib/utils'
import { toast } from 'sonner'

type ReportType = 'members' | 'activities' | 'points' | 'rewards' | 'team_rankings'

interface ExportButtonProps {
  reportType: ReportType
  startDate?: string
  endDate?: string
  label?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'default'
}

const REPORT_COLUMNS = {
  members: MEMBER_REPORT_COLUMNS,
  activities: ACTIVITY_REPORT_COLUMNS,
  points: POINTS_REPORT_COLUMNS,
  rewards: REWARDS_REPORT_COLUMNS,
  team_rankings: TEAM_REPORT_COLUMNS,
}

const REPORT_TITLES = {
  members: 'Members Report',
  activities: 'Activities Report',
  points: 'Points Ledger Report',
  rewards: 'Rewards Report',
  team_rankings: 'Team Rankings Report',
}

export function ExportButton({
  reportType,
  startDate,
  endDate,
  label = 'Export',
  variant = 'outline',
  size = 'sm',
}: ExportButtonProps) {
  const [isLoading, setIsLoading] = useState(false)

  const fetchData = async () => {
    const params = new URLSearchParams()
    params.set('type', reportType)
    if (startDate) params.set('start_date', startDate)
    if (endDate) params.set('end_date', endDate)

    const res = await fetch(`/api/reports?${params}`)
    const json = await res.json()
    if (!res.ok) throw new Error(json.error || 'Failed to fetch report data')
    return json.data as Record<string, unknown>[]
  }

  const handleExport = async (format: ExportFormat) => {
    setIsLoading(true)
    try {
      const data = await fetchData()
      const columns = REPORT_COLUMNS[reportType]
      const title = REPORT_TITLES[reportType]
      const dateStr = formatDate(new Date().toISOString(), 'yyyy-MM-dd')
      const filename = `${reportType}_${dateStr}`

      if (format === 'csv') exportToCSV(data, columns, filename)
      else if (format === 'xlsx') exportToXLSX(data, columns, filename, title)
      else if (format === 'pdf') exportToPDF(data, columns, filename, title)

      toast.success(`${title} exported as ${format.toUpperCase()}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Export failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size={size}
          disabled={isLoading}
          className="gap-1.5"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          {label}
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="text-xs">Export Format</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleExport('csv')}>
          <File className="h-4 w-4 mr-2 text-gray-500" />
          CSV
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('xlsx')}>
          <FileSpreadsheet className="h-4 w-4 mr-2 text-green-600" />
          Excel (XLSX)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleExport('pdf')}>
          <FileText className="h-4 w-4 mr-2 text-red-500" />
          PDF
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}