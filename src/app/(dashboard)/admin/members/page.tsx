'use client'

import { useState, useCallback, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { MemberTable } from '@/components/admin/MemberTable'
import { ExportButton } from '@/components/shared/ExportButton'
import { useAuth } from '@/context/AuthContext'
import type { Profile } from '@/types'
import { useDebounce } from '@/hooks/useDebounce'

export default function AdminMembersPage() {
  const { isSuperAdmin } = useAuth()
  const [members, setMembers] = useState<Profile[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [page, setPage] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [roleFilter, setRoleFilter] = useState('all')
  const [trigger, setTrigger] = useState(0)

  const debouncedSearch = useDebounce(search, 300)

  const fetchMembers = useCallback(async () => {
    setIsLoading(true)
    const params = new URLSearchParams()
    params.set('page', page.toString())
    params.set('pageSize', '20')
    if (debouncedSearch) params.set('search', debouncedSearch)
    if (statusFilter !== 'all') params.set('is_active', statusFilter)
    if (roleFilter !== 'all') params.set('role', roleFilter)

    const res = await fetch(`/api/members?${params}`)
    const json = await res.json()
    if (res.ok) {
      setMembers(json.data ?? [])
      setTotal(json.total ?? 0)
      setTotalPages(json.totalPages ?? 0)
    }
    setIsLoading(false)
  }, [page, debouncedSearch, statusFilter, roleFilter, trigger])

  useEffect(() => { fetchMembers() }, [fetchMembers])

  return (
    <DashboardLayout role="admin" title="Member Management">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage all registered members
          </p>
          <ExportButton reportType="members" label="Export Members" />
        </div>

        <MemberTable
          members={members}
          total={total}
          totalPages={totalPages}
          currentPage={page}
          isLoading={isLoading}
          onPageChange={setPage}
          onSearch={(q) => { setSearch(q); setPage(1) }}
          onStatusFilter={(s) => { setStatusFilter(s); setPage(1) }}
          onRoleFilter={(r) => { setRoleFilter(r); setPage(1) }}
          onRefresh={() => setTrigger((t) => t + 1)}
          isSuperAdmin={isSuperAdmin}
        />
      </div>
    </DashboardLayout>
  )
}