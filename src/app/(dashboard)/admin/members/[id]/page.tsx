import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { MemberDetailClient } from './MemberDetailClient'

export default async function AdminMemberDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: actor } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!actor || !['admin', 'super_admin'].includes(actor.role)) {
    redirect('/member')
  }

  const { data: memberProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single()

  if (!memberProfile) notFound()

  const [{ data: rewards }, { data: memberRewards }] = await Promise.all([
    supabase.from('rewards').select('*').eq('is_active', true).order('required_points'),
    supabase
      .from('member_rewards')
      .select('*, reward:rewards(*)')
      .eq('member_id', id),
  ])

  return (
    <DashboardLayout
      role={actor.role as 'admin' | 'super_admin'}
      title={`Member: ${memberProfile.full_name}`}
    >
      <MemberDetailClient
        memberProfile={memberProfile as never}
        rewards={rewards ?? []}
        memberRewards={memberRewards ?? []}
        actorRole={actor.role}
      />
    </DashboardLayout>
  )
}