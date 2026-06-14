-- ============================================================
-- ProNet Champions League - Cleanup & Maintenance Jobs
-- Migration: 007_cleanup_jobs.sql
-- ============================================================

-- Function: Delete old read notifications (older than 30 days)
CREATE OR REPLACE FUNCTION cleanup_old_notifications()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM notifications
  WHERE is_read = true
    AND created_at < NOW() - INTERVAL '30 days';

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Delete old audit logs (older than 90 days, keep important ones)
CREATE OR REPLACE FUNCTION cleanup_old_audit_logs()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM audit_logs
  WHERE created_at < NOW() - INTERVAL '90 days'
    AND action NOT IN (
      'user_deleted',
      'role_changed',
      'points_deducted',
      'user_created'
    );

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Mark expired member rewards
CREATE OR REPLACE FUNCTION mark_expired_rewards()
RETURNS INTEGER AS $$
DECLARE
  expired_count INTEGER;
BEGIN
  -- Just a count for monitoring; expiry is handled by expires_at field
  SELECT COUNT(*) INTO expired_count
  FROM member_rewards
  WHERE expires_at < NOW()
    AND is_claimed = false;

  RETURN expired_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Recalculate all member stats from scratch (maintenance tool)
CREATE OR REPLACE FUNCTION recalculate_member_stats(p_member_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_approved INTEGER;
  v_pending INTEGER;
  v_rejected INTEGER;
  v_total_points INTEGER;
BEGIN
  SELECT
    COUNT(*) FILTER (WHERE status = 'approved'),
    COUNT(*) FILTER (WHERE status = 'pending'),
    COUNT(*) FILTER (WHERE status = 'rejected')
  INTO v_approved, v_pending, v_rejected
  FROM activities
  WHERE member_id = p_member_id;

  SELECT COALESCE(SUM(points), 0)
  INTO v_total_points
  FROM points_ledger
  WHERE member_id = p_member_id
    AND transaction_type = 'credit';

  -- Subtract debits
  UPDATE profiles SET
    approved_activities = v_approved,
    pending_activities = v_pending,
    rejected_activities = v_rejected,
    total_points = v_total_points,
    updated_at = NOW()
  WHERE id = p_member_id;

  RETURN jsonb_build_object(
    'member_id', p_member_id,
    'approved', v_approved,
    'pending', v_pending,
    'rejected', v_rejected,
    'total_points', v_total_points,
    'recalculated_at', NOW()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function: Recalculate all members stats
CREATE OR REPLACE FUNCTION recalculate_all_member_stats()
RETURNS TABLE(member_id UUID, result JSONB) AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    recalculate_member_stats(p.id)
  FROM profiles p
  WHERE p.role = 'member';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;