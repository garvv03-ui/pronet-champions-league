import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { ActivityDetailClient } from './ActivityDetailClient'

export default async function AdminActivityDetailPage({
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

  const { data: activity } = await supabase
    .from('activities')
    .select(
      `
      *,
      member:profiles!activities_member_id_fkey(
        id, full_name, email, mobile_number, team_name,
        current_rank, profile_picture, total_points,
        approved_activities, referral_id, sponsor_name, join_date
      ),
      reviewer:profiles!activities_reviewed_by_fkey(
        id, full_name, email
      )
    `
    )
    .eq('id', id)
    .single()

  if (!activity) notFound()

  return (
    <DashboardLayout
      role={actor.role as 'admin' | 'super_admin'}
      title="Activity Detail"
    >
      <ActivityDetailClient
        activity={activity as never}
        actorRole={actor.role}
        adminId={user.id}
      />
    </DashboardLayout>
  )
}