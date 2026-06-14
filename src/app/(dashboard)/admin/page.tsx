import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Suspense } from 'react'
import { AdminDashboardClient } from './AdminDashboardClient'

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')
  if (profile.role === 'member') redirect('/member')

  const { data: stats } = await supabase.rpc('get_admin_dashboard_stats')

  return (
    <Suspense>
      <AdminDashboardClient
        initialProfile={profile as never}
        initialStats={stats}
      />
    </Suspense>
  )
}