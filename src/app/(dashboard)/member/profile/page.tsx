import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { ProfileCard } from '@/components/member/ProfileCard'

export default async function MemberProfilePage() {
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

  return (
    <DashboardLayout role="member" title="My Profile">
      <div className="max-w-lg mx-auto">
        <ProfileCard profile={profile as never} isOwnProfile={true} />
      </div>
    </DashboardLayout>
  )
}