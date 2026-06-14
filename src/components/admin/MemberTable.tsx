'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  MoreHorizontal,
  UserCheck,
  UserX,
  Shield,
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
} from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Profile } from '@/types'
import { formatDate, getInitials, cn } from '@/lib/utils'
import { toast } from 'sonner'

interface MemberTableProps {
  members: Profile[]
  total: number
  totalPages: number
  currentPage: number
  isLoading?: boolean
  onPageChange: (page: number) => void
  onSearch: (query: string) => void
  onStatusFilter: (status: string) => void
  onRoleFilter: (role: string) => void
  onRefresh: () => void
  isSuperAdmin?: boolean
}

export function MemberTable({
  members,
  total,
  totalPages,
  currentPage,
  isLoading,
  onPageChange,
  onSearch,
  onStatusFilter,
  onRoleFilter,
  onRefresh,
  isSuperAdmin,
}: MemberTableProps) {
  const router = useRouter()
  const [processingId, setProcessingId] = useState<string | null>(null)

  const handleToggleActive = async (member: Profile) => {
    setProcessingId(member.id)
    try {
      const res = await fetch(`/api/members/${member.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !member.is_active }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      toast.success(`Member ${member.is_active ? 'deactivated' : 'activated'}`)
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed')
    } finally {
      setProcessingId(null)
    }
  }

  const handleRoleChange = async (member: Profile, newRole: string) => {
    setProcessingId(member.id)
    try {
      const res = await fetch(`/api/members/${member.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      toast.success('Role updated')
      onRefresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Role change failed')
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <Card className="border-0 shadow-sm bg-white dark:bg-gray-900">
      {/* Toolbar */}
      <CardHeader className="pb-3 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search name, email, team, referral ID..."
              className="pl-9 h-9"
              onChange={(e) => onSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Select defaultValue="all" onValueChange={onStatusFilter}>
              <SelectTrigger className="w-32 h-9 text-xs">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="true">Active</SelectItem>
                <SelectItem value="false">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all" onValueChange={onRoleFilter}>
              <SelectTrigger className="w-32 h-9 text-xs">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="member">Member</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="super_admin">Super Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {total} member{total !== 1 ? 's' : ''} found
        </p>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 px-6 py-4 animate-pulse"
              >
                <div className="h-9 w-9 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
                </div>
                <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
                <div className="h-7 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
              </div>
            ))}
          </div>
        ) : members.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm text-gray-500 dark:text-gray-400">No members found</p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="hidden lg:grid grid-cols-[auto_1fr_auto_auto_auto_auto_auto] items-center px-6 py-2 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 gap-4">
              <div className="w-9" />
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Member</p>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide w-24 text-right">Points</p>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide w-20">Status</p>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">Role</p>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide w-24">Joined</p>
              <div className="w-8" />
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-col sm:grid sm:grid-cols-[auto_1fr] lg:grid-cols-[auto_1fr_auto_auto_auto_auto_auto] items-start sm:items-center gap-3 lg:gap-4 px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                >
                  {/* Avatar */}
                  <Avatar className="h-9 w-9 flex-shrink-0">
                    <AvatarImage src={member.profile_picture ?? ''} />
                    <AvatarFallback className="bg-gradient-to-br from-indigo-400 to-purple-400 text-white text-xs font-bold">
                      {getInitials(member.full_name)}
                    </AvatarFallback>
                  </Avatar>

                  {/* Name + info */}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                      {member.full_name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {member.email}
                      {member.team_name ? ` · ${member.team_name}` : ''}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 lg:hidden mt-0.5">
                      {member.total_points.toLocaleString()} pts · {member.current_rank}
                    </p>
                  </div>

                  {/* Points */}
                  <div className="hidden lg:block text-right w-24">
                    <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                      {member.total_points.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">pts</p>
                  </div>

                  {/* Status */}
                  <div className="hidden lg:block w-20">
                    <Badge
                      className={cn(
                        'text-xs border-0',
                        member.is_active
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                      )}
                    >
                      {member.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>

                  {/* Role */}
                  <div className="hidden lg:block w-24">
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-xs',
                        member.role === 'super_admin'
                          ? 'border-purple-300 text-purple-700 dark:border-purple-700 dark:text-purple-400'
                          : member.role === 'admin'
                          ? 'border-blue-300 text-blue-700 dark:border-blue-700 dark:text-blue-400'
                          : 'border-gray-200 text-gray-600 dark:border-gray-700 dark:text-gray-400'
                      )}
                    >
                      {member.role}
                    </Badge>
                  </div>

                  {/* Joined */}
                  <div className="hidden lg:block w-24">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(member.join_date)}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="w-8 ml-auto sm:ml-0">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          disabled={processingId === member.id}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => router.push(`/admin/members/${member.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Profile
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleActive(member)}>
                          {member.is_active ? (
                            <>
                              <UserX className="h-4 w-4 mr-2 text-red-500" />
                              Deactivate
                            </>
                          ) : (
                            <>
                              <UserCheck className="h-4 w-4 mr-2 text-green-500" />
                              Activate
                            </>
                          )}
                        </DropdownMenuItem>
                        {isSuperAdmin && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() =>
                                handleRoleChange(
                                  member,
                                  member.role === 'admin' ? 'member' : 'admin'
                                )
                              }
                            >
                              <Shield className="h-4 w-4 mr-2 text-blue-500" />
                              {member.role === 'admin'
                                ? 'Remove Admin'
                                : 'Make Admin'}
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-3 border-t border-gray-100 dark:border-gray-800">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Page {currentPage} of {totalPages} · {total} total
                </p>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                  >
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}