-- ============================================================
-- ProNet Champions League - Performance Indexes
-- Migration: 006_performance_indexes.sql
-- ============================================================

-- Composite index for activity approval workflow
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_activities_status_submitted_at
  ON activities(status, submitted_at DESC)
  WHERE status = 'pending';

-- Composite index for member activity history
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_activities_member_status
  ON activities(member_id, status, submitted_at DESC);

-- Index for leaderboard queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_profiles_points_active
  ON profiles(total_points DESC, is_active)
  WHERE is_active = true AND role = 'member';

-- Index for team queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_profiles_team_points
  ON profiles(team_name, total_points DESC)
  WHERE team_name IS NOT NULL AND is_active = true;

-- Partial index for unread notifications
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_notifications_unread
  ON notifications(member_id, created_at DESC)
  WHERE is_read = false;

-- Index for audit log queries by date
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_audit_logs_created_at_action
  ON audit_logs(created_at DESC, action);

-- Index for points ledger balance queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_points_ledger_member_balance
  ON points_ledger(member_id, created_at DESC);

-- Index for member rewards expiry check
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_member_rewards_expires_at
  ON member_rewards(expires_at)
  WHERE expires_at IS NOT NULL;

-- Index for badges lookup
CREATE INDEX CONCURRENTLY IF NOT EXISTS
  idx_member_badges_member_type
  ON member_badges(member_id, badge_type);

-- ============================================================
-- MATERIALIZED VIEW: Leaderboard snapshot (optional optimization)
-- ============================================================

CREATE MATERIALIZED VIEW IF NOT EXISTS leaderboard_snapshot AS
SELECT
  ROW_NUMBER() OVER (ORDER BY p.total_points DESC) AS rank,
  p.id,
  p.full_name,
  p.team_name,
  p.current_rank,
  p.profile_picture,
  p.total_points,
  p.approved_activities,
  NOW() AS refreshed_at
FROM profiles p
WHERE p.is_active = true AND p.role = 'member'
ORDER BY p.total_points DESC;

CREATE UNIQUE INDEX IF NOT EXISTS
  leaderboard_snapshot_id
  ON leaderboard_snapshot(id);

-- Function to refresh materialized view
CREATE OR REPLACE FUNCTION refresh_leaderboard_snapshot()
RETURNS VOID AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY leaderboard_snapshot;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- VACUUM SETTINGS for high-write tables
-- ============================================================

ALTER TABLE activities SET (
  autovacuum_vacuum_scale_factor = 0.05,
  autovacuum_analyze_scale_factor = 0.02,
  autovacuum_vacuum_cost_delay = 2
);

ALTER TABLE points_ledger SET (
  autovacuum_vacuum_scale_factor = 0.05,
  autovacuum_analyze_scale_factor = 0.02
);

ALTER TABLE notifications SET (
  autovacuum_vacuum_scale_factor = 0.1,
  autovacuum_analyze_scale_factor = 0.05
);

ALTER TABLE audit_logs SET (
  autovacuum_vacuum_scale_factor = 0.1,
  autovacuum_analyze_scale_factor = 0.05
);