'use client'

import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { AuditLog } from '@/components/shared/AuditLog'

export default function AdminAuditLogsPage() {
  return (
    <DashboardLayout role="admin" title="Audit Logs">
      <div className="max-w-5xl">
        <AuditLog
          maxHeight={700}
          showFilters={true}
          title="System Audit Trail"
          pageSize={25}
        />
      </div>
    </DashboardLayout>
  )
}