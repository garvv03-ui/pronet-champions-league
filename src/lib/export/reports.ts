import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
export interface ExportColumn {
  key: string
  header: string
  label?: string
  width?: number
  formatter?: (
    value: unknown,
    row?: Record<string, unknown>
  ) => string
}
import { formatDateTime } from '@/lib/utils'
import { APP_NAME } from '@/constants'

export function exportToCSV(
  data: Record<string, unknown>[],
  columns: ExportColumn[],
  filename: string
): void {
  const headers = columns.map((c) => c.header)
  const rows = data.map((row) =>
    columns.map((col) => {
      const val = row[col.key]
      if (val === null || val === undefined) return ''
      if (typeof val === 'boolean') return val ? 'Yes' : 'No'
      return String(val)
    })
  )

  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => (cell.includes(',') ? `"${cell}"` : cell)).join(',')
    ),
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  saveAs(blob, `${filename}.csv`)
}

export function exportToXLSX(
  data: Record<string, unknown>[],
  columns: ExportColumn[],
  filename: string,
  sheetName = 'Report'
): void {
  const wsData = [
    columns.map((c) => c.header),
    ...data.map((row) =>
      columns.map((col) => {
        const val = row[col.key]
        if (val === null || val === undefined) return ''
        if (typeof val === 'boolean') return val ? 'Yes' : 'No'
        return val
      })
    ),
  ]

  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(wsData)

  // Column widths
  ws['!cols'] = columns.map((col) => ({ wch: col.width ?? 20 }))

  // Style header row
  const headerRange = XLSX.utils.decode_range(ws['!ref'] ?? 'A1')
  for (let col = headerRange.s.c; col <= headerRange.e.c; col++) {
    const cellRef = XLSX.utils.encode_cell({ r: 0, c: col })
    if (!ws[cellRef]) ws[cellRef] = {}
    ws[cellRef].s = {
      font: { bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '4F46E5' } },
    }
  }

  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  saveAs(new Blob([wbout], { type: 'application/octet-stream' }), `${filename}.xlsx`)
}

export function exportToPDF(
  data: Record<string, unknown>[],
  columns: ExportColumn[],
  filename: string,
  title: string
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })

  // Header
  doc.setFillColor(79, 70, 229)
  doc.rect(0, 0, 297, 20, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(APP_NAME, 14, 13)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(title, 150, 13, { align: 'center' })
  doc.text(`Generated: ${formatDateTime(new Date().toISOString())}`, 283, 13, { align: 'right' })

  // Table
  const headers = columns.map((c) => c.header)
  const rows = data.map((row) =>
    columns.map((col) => {
      const val = row[col.key]
      if (val === null || val === undefined) return ''
      if (typeof val === 'boolean') return val ? 'Yes' : 'No'
      return String(val)
    })
  )

  autoTable(doc, {
    head: [headers],
    body: rows,
    startY: 24,
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: { fillColor: [248, 248, 255] },
    margin: { left: 14, right: 14 },
  })

  doc.save(`${filename}.pdf`)
}

// ── Report Column Definitions ──────────────────────────────

export const MEMBER_REPORT_COLUMNS: ExportColumn[] = [
  { key: 'full_name', header: 'Full Name', width: 25 },
  { key: 'email', header: 'Email', width: 30 },
  { key: 'mobile_number', header: 'Mobile', width: 18 },
  { key: 'team_name', header: 'Team', width: 20 },
  { key: 'current_rank', header: 'Rank', width: 22 },
  { key: 'total_points', header: 'Total Points', width: 14 },
  { key: 'approved_activities', header: 'Approved', width: 12 },
  { key: 'pending_activities', header: 'Pending', width: 12 },
  { key: 'rejected_activities', header: 'Rejected', width: 12 },
  { key: 'join_date', header: 'Join Date', width: 14 },
  { key: 'is_active', header: 'Active', width: 10 },
  { key: 'referral_id', header: 'Referral ID', width: 16 },
  { key: 'sponsor_name', header: 'Sponsor', width: 22 },
]

export const ACTIVITY_REPORT_COLUMNS: ExportColumn[] = [
  { key: 'member_name', header: 'Member', width: 22 },
  { key: 'member_email', header: 'Email', width: 28 },
  { key: 'team_name', header: 'Team', width: 18 },
  { key: 'activity_type', header: 'Activity Type', width: 30 },
  { key: 'status', header: 'Status', width: 12 },
  { key: 'points_awarded', header: 'Points', width: 10 },
  { key: 'description', header: 'Description', width: 35 },
  { key: 'submitted_at', header: 'Submitted At', width: 20 },
  { key: 'reviewed_at', header: 'Reviewed At', width: 20 },
  { key: 'reviewed_by', header: 'Reviewed By', width: 20 },
  { key: 'rejection_reason', header: 'Rejection Reason', width: 30 },
]

export const POINTS_REPORT_COLUMNS: ExportColumn[] = [
  { key: 'member_name', header: 'Member', width: 22 },
  { key: 'member_email', header: 'Email', width: 28 },
  { key: 'team_name', header: 'Team', width: 18 },
  { key: 'points', header: 'Points', width: 10 },
  { key: 'balance_after', header: 'Balance After', width: 14 },
  { key: 'description', header: 'Description', width: 35 },
  { key: 'transaction_type', header: 'Type', width: 12 },
  { key: 'created_at', header: 'Date', width: 20 },
]

export const REWARDS_REPORT_COLUMNS: ExportColumn[] = [
  { key: 'member_name', header: 'Member', width: 22 },
  { key: 'member_email', header: 'Email', width: 28 },
  { key: 'team_name', header: 'Team', width: 18 },
  { key: 'reward_name', header: 'Reward', width: 25 },
  { key: 'reward_type', header: 'Type', width: 22 },
  { key: 'points_at_unlock', header: 'Points at Unlock', width: 16 },
  { key: 'unlocked_at', header: 'Unlocked At', width: 20 },
  { key: 'expires_at', header: 'Expires At', width: 20 },
  { key: 'is_claimed', header: 'Claimed', width: 10 },
]

export const TEAM_REPORT_COLUMNS: ExportColumn[] = [
  { key: 'rank', header: 'Rank', width: 8 },
  { key: 'team_name', header: 'Team Name', width: 28 },
  { key: 'total_points', header: 'Total Points', width: 14 },
  { key: 'member_count', header: 'Members', width: 12 },
  { key: 'avg_points', header: 'Avg Points', width: 12 },
]