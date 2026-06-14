import { DashboardLayout } from '@/components/dashboard/DashboardLayout'
import { ActivityForm } from '@/components/activities/ActivityForm'

export default function NewActivityPage() {
  return (
    <DashboardLayout role="member" title="Submit Activity">
      <ActivityForm />
    </DashboardLayout>
  )
}