import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Suspense } from 'react'
import { MemberDashboardClient } from './MemberDashboardClient'

export default async function MemberDashboardPage() {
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
  if (profile.role === 'admin' || profile.role === 'super_admin') redirect('/admin')

  return (
    <Suspense>
      <MemberDashboardClient initialProfile={profile as never} />
    </Suspense>
  )
}