'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Activity,
  Gift,
  Trophy,
  Medal,
  User,
  LogOut,
  Users,
  BarChart3,
  ClipboardList,
  FileText,
  Bell,
  ScrollText,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { getInitials } from '@/lib/utils'
import { toast } from 'sonner'
import { Trophy as TrophyIcon } from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
}

const MEMBER_NAV: NavItem[] = [
  { href: '/member', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/member/activities', label: 'Activities', icon: Activity },
  { href: '/member/rewards', label: 'Rewards', icon: Gift },
  { href: '/member/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/member/badges', label: 'Badges', icon: Medal },
  { href: '/member/profile', label: 'Profile', icon: User },
]

const ADMIN_NAV: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/activities', label: 'Activities', icon: ClipboardList },
  { href: '/admin/members', label: 'Members', icon: Users },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/leaderboard', label: 'Leaderboard', icon: TrophyIcon },
  { href: '/admin/teams', label: 'Teams', icon: Users },
  { href: '/admin/reports', label: 'Reports', icon: FileText },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
  { href: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
]

interface MobileSidebarProps {
  role: 'member' | 'admin' | 'super_admin'
  open: boolean
  onClose: () => void
}

export function MobileSidebar({ role, open, onClose }: MobileSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { profile, signOut } = useAuth()

  const navItems = role === 'member' ? MEMBER_NAV : ADMIN_NAV

  // Close on route change
  useEffect(() => {
    onClose()
  }, [pathname])

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out')
    router.push('/login')
  }

  const isActive = (href: string) => {
    if (href === '/member' || href === '/admin') return pathname === href
    return pathname.startsWith(href)
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="left"
        className="w-[280px] p-0 flex flex-col bg-white dark:bg-gray-900"
      >
        <SheetHeader className="px-4 py-5 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-md">
                <TrophyIcon className="h-5 w-5 text-white" />
              </div>
              <div>
                <SheetTitle className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
                  ProNet
                </SheetTitle>
                <p className="text-xs text-gray-500 dark:text-gray-400">Champions League</p>
              </div>
            </div>
          </div>
        </SheetHeader>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3 py-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            {role === 'member' ? 'Member' : 'Admin'}
          </p>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all',
                isActive(item.href)
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 active:scale-95'
              )}
            >
              <item.icon
                className={cn(
                  'h-5 w-5',
                  isActive(item.href)
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-gray-400 dark:text-gray-500'
                )}
              />
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User + sign out */}
        <div className="border-t border-gray-100 dark:border-gray-800 p-3 space-y-2">
          {profile && (
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800">
              <Avatar className="h-9 w-9 flex-shrink-0">
                <AvatarImage src={profile.profile_picture ?? ''} />
                <AvatarFallback className="bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-sm font-bold">
                  {getInitials(profile.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                  {profile.full_name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 capitalize truncate">
                  {profile.role.replace('_', ' ')}
                </p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="w-full justify-start text-gray-600 dark:text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 dark:hover:text-red-400"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}