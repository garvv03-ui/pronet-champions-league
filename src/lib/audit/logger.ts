'use server'

import { createClient } from '@/lib/supabase/server'
import type { AuditAction } from '@/types'

interface AuditLogParams {
  actorId?: string
  actorEmail?: string
  action: AuditAction
  resourceType: string
  resourceId?: string
  oldValues?: Record<string, unknown>
  newValues?: Record<string, unknown>
  metadata?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
}

export async function logAuditEvent(params: AuditLogParams): Promise<void> {
  try {
    const supabase = await createClient()

    let resolvedActorId = params.actorId
    let resolvedActorEmail = params.actorEmail

    if (!resolvedActorId) {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      resolvedActorId = user?.id
      resolvedActorEmail = user?.email ?? undefined
    }

    if (!resolvedActorEmail && resolvedActorId) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', resolvedActorId)
        .single()
      resolvedActorEmail = profile?.email ?? undefined
    }

    await supabase.from('audit_logs').insert({
      actor_id: resolvedActorId ?? null,
      actor_email: resolvedActorEmail ?? null,
      action: params.action,
      resource_type: params.resourceType,
      resource_id: params.resourceId ?? null,
      old_values: params.oldValues ?? null,
      new_values: params.newValues ?? null,
      metadata: params.metadata ?? {},
      ip_address: params.ipAddress ?? null,
      user_agent: params.userAgent ?? null,
    })
  } catch (err) {
    // Audit logging should never crash the main flow
    console.error('[AuditLogger] Failed to log event:', err)
  }
}

export async function logActivityApproved(
  activityId: string,
  memberId: string,
  pointsAwarded: number,
  adminId: string
): Promise<void> {
  await logAuditEvent({
    actorId: adminId,
    action: 'activity_approved',
    resourceType: 'activities',
    resourceId: activityId,
    newValues: {
      status: 'approved',
      points_awarded: pointsAwarded,
      member_id: memberId,
    },
  })
}

export async function logActivityRejected(
  activityId: string,
  memberId: string,
  rejectionReason: string,
  adminId: string
): Promise<void> {
  await logAuditEvent({
    actorId: adminId,
    action: 'activity_rejected',
    resourceType: 'activities',
    resourceId: activityId,
    newValues: {
      status: 'rejected',
      rejection_reason: rejectionReason,
      member_id: memberId,
    },
  })
}

export async function logUserLogin(userId: string, email: string): Promise<void> {
  await logAuditEvent({
    actorId: userId,
    actorEmail: email,
    action: 'login',
    resourceType: 'auth',
    resourceId: userId,
  })
}

export async function logProfileUpdated(
  userId: string,
  oldValues: Record<string, unknown>,
  newValues: Record<string, unknown>
): Promise<void> {
  await logAuditEvent({
    actorId: userId,
    action: 'profile_updated',
    resourceType: 'profiles',
    resourceId: userId,
    oldValues,
    newValues,
  })
}

export async function logRoleChanged(
  targetUserId: string,
  oldRole: string,
  newRole: string,
  adminId: string
): Promise<void> {
  await logAuditEvent({
    actorId: adminId,
    action: 'role_changed',
    resourceType: 'profiles',
    resourceId: targetUserId,
    oldValues: { role: oldRole },
    newValues: { role: newRole },
  })
}

export async function logExportGenerated(
  reportType: string,
  format: string,
  actorId: string
): Promise<void> {
  await logAuditEvent({
    actorId,
    action: 'export_generated',
    resourceType: 'reports',
    newValues: { report_type: reportType, format },
  })
}