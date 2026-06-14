'use client'

import { Search, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NotificationBell } from '@/components/notifications/NotificationBell'
import { ThemeToggle } from '@/components/shared/ThemeToggle'
import { useAuth } from '@/context/AuthContext'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'

interface HeaderProps {
  title?: string
  onMenuClick?: () => void
  showSearch?: boolean
  onSearch?: (query: string) => void
}

export function Header({ title, onMenuClick, showSearch, onSearch }: HeaderProps) {
  const { profile } = useAuth()

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-4 sm:px-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center gap-3 min-w-0">
        {onMenuClick && (
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden flex-shrink-0"
            onClick={onMenuClick}
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        {title && (
          <h1 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">
            {title}
          </h1>
        )}
        {showSearch && (
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search..."
              className="pl-9 h-9 w-56 lg:w-72 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm"
              onChange={(e) => onSearch?.(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
        <ThemeToggle />
        <NotificationBell />

        {/* Profile avatar (mobile quick view) */}
        {profile && (
          <div className="hidden sm:block ml-1">
            <Avatar className="h-8 w-8">
              <AvatarImage src={profile.profile_picture ?? ''} />
              <AvatarFallback className="bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                {getInitials(profile.full_name)}
              </AvatarFallback>
            </Avatar>
          </div>
        )}
      </div>
    </header>
  )
}