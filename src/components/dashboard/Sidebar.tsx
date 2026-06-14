'use client'

import { useState } from 'react'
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
  ChevronLeft,
  ChevronRight,
  Users,
  BarChart3,
  ClipboardList,
  Settings,
  FileText,
  Bell,
  ScrollText,
  Trophy as TrophyIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { getInitials } from '@/lib/utils'
import { APP_NAME } from '@/constants'
import { toast } from 'sonner'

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

interface SidebarProps {
  role: 'member' | 'admin' | 'super_admin'
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { profile, signOut } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  const navItems = role === 'member' ? MEMBER_NAV : ADMIN_NAV

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out successfully')
    router.push('/login')
  }

  const isActive = (href: string) => {
    if (href === '/member' || href === '/admin') {
      return pathname === href
    }
    return pathname.startsWith(href)
  }

  return (
    <aside
      className={cn(
        'relative flex flex-col h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 shadow-sm flex-shrink-0',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100 dark:border-gray-800">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-md">
          <TrophyIcon className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight truncate">
              ProNet
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
              Champions League
            </p>
          </div>
        )}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-16 z-10 h-6 w-6 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 flex items-center justify-center shadow-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3 text-gray-500" />
        ) : (
          <ChevronLeft className="h-3 w-3 text-gray-500" />
        )}
      </button>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="px-3 py-1.5 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            {role === 'member' ? 'Member' : 'Admin'}
          </p>
        )}
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
              isActive(item.href)
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
              collapsed && 'justify-center px-2'
            )}
            title={collapsed ? item.label : undefined}
          >
            <item.icon
              className={cn(
                'h-5 w-5 flex-shrink-0',
                isActive(item.href)
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-gray-400 dark:text-gray-500'
              )}
            />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* User Profile & Sign Out */}
      <div className="border-t border-gray-100 dark:border-gray-800 p-3">
        {profile && !collapsed && (
          <div className="flex items-center gap-2 px-2 py-2 rounded-lg bg-gray-50 dark:bg-gray-800 mb-2">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage src={profile.profile_picture ?? ''} />
              <AvatarFallback className="bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                {getInitials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                {profile.full_name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {profile.role}
              </p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className={cn(
            'w-full text-gray-600 dark:text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors',
            collapsed ? 'px-0 justify-center' : 'justify-start'
          )}
          title={collapsed ? 'Sign out' : undefined}
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          {!collapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </div>
    </aside>
  )
}