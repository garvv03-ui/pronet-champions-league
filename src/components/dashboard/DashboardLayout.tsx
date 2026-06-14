'use client'

import { useState } from 'react'
import { Menu } from 'lucide-react'
import { Sidebar } from '@/components/dashboard/Sidebar'
import { MobileSidebar } from '@/components/dashboard/MobileSidebar'
import { Header } from '@/components/dashboard/Header'
import { Button } from '@/components/ui/button'
import type { UserRole } from '@/types'
import { cn } from '@/lib/utils'

interface DashboardLayoutProps {
  role: UserRole
  title?: string
  children: React.ReactNode
  showSearch?: boolean
  onSearch?: (q: string) => void
  className?: string
}

export function DashboardLayout({
  role,
  title,
  children,
  showSearch,
  onSearch,
  className,
}: DashboardLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const layoutRole = role === 'member' ? 'member' : 'admin'

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-950 overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar role={layoutRole} />
      </div>

      {/* Mobile sidebar */}
      <MobileSidebar
        role={layoutRole}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header
          title={title}
          onMenuClick={() => setMobileOpen(true)}
          showSearch={showSearch}
          onSearch={onSearch}
        />
        <main className={cn('flex-1 overflow-y-auto p-4 sm:p-6', className)}>
          {children}
        </main>
      </div>
    </div>
  )
}