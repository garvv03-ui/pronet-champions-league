-- ============================================================
-- ProNet Champions League - RLS Policies
-- Migration: 002_rls_policies.sql
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE points_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'super_admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'super_admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- PROFILES POLICIES
-- ============================================================

-- Members can read their own profile
CREATE POLICY "profiles_select_own"
  ON profiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Admins can read all profiles
CREATE POLICY "profiles_select_admin"
  ON profiles FOR SELECT
  TO authenticated
  USING (is_admin());

-- Members can update their own profile (except role and points)
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid() AND
    role = (SELECT role FROM profiles WHERE id = auth.uid()) AND
    total_points = (SELECT total_points FROM profiles WHERE id = auth.uid())
  );

-- Admins can update any profile
CREATE POLICY "profiles_update_admin"
  ON profiles FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Super admin can delete profiles
CREATE POLICY "profiles_delete_super_admin"
  ON profiles FOR DELETE
  TO authenticated
  USING (is_super_admin());

-- Service role can insert profiles (for handle_new_user trigger)
CREATE POLICY "profiles_insert_service"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

-- ============================================================
-- ACTIVITIES POLICIES
-- ============================================================

-- Members can view their own activities
CREATE POLICY "activities_select_own"
  ON activities FOR SELECT
  TO authenticated
  USING (member_id = auth.uid());

-- Admins can view all activities
CREATE POLICY "activities_select_admin"
  ON activities FOR SELECT
  TO authenticated
  USING (is_admin());

-- Members can submit activities
CREATE POLICY "activities_insert_member"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (
    member_id = auth.uid() AND
    status = 'pending'
  );

-- Members can update only their own pending activities
CREATE POLICY "activities_update_own_pending"
  ON activities FOR UPDATE
  TO authenticated
  USING (
    member_id = auth.uid() AND
    status = 'pending'
  )
  WITH CHECK (
    member_id = auth.uid() AND
    status = 'pending'
  );

-- Admins can update any activity (approve/reject)
CREATE POLICY "activities_update_admin"
  ON activities FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- Members can delete their own pending activities
CREATE POLICY "activities_delete_own_pending"
  ON activities FOR DELETE
  TO authenticated
  USING (
    member_id = auth.uid() AND
    status = 'pending'
  );

-- Admins can delete any activity
CREATE POLICY "activities_delete_admin"
  ON activities FOR DELETE
  TO authenticated
  USING (is_admin());

-- ============================================================
-- POINTS LEDGER POLICIES
-- ============================================================

-- Members can view their own points ledger
CREATE POLICY "points_ledger_select_own"
  ON points_ledger FOR SELECT
  TO authenticated
  USING (member_id = auth.uid());

-- Admins can view all points ledger entries
CREATE POLICY "points_ledger_select_admin"
  ON points_ledger FOR SELECT
  TO authenticated
  USING (is_admin());

-- Only admins (via service role functions) can insert ledger entries
CREATE POLICY "points_ledger_insert_admin"
  ON points_ledger FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- ============================================================
-- REWARDS POLICIES
-- ============================================================

-- Everyone authenticated can view active rewards
CREATE POLICY "rewards_select_all"
  ON rewards FOR SELECT
  TO authenticated
  USING (is_active = true OR is_admin());

-- Only admins can manage rewards
CREATE POLICY "rewards_insert_admin"
  ON rewards FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "rewards_update_admin"
  ON rewards FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "rewards_delete_admin"
  ON rewards FOR DELETE
  TO authenticated
  USING (is_super_admin());

-- ============================================================
-- MEMBER REWARDS POLICIES
-- ============================================================

-- Members can view their own rewards
CREATE POLICY "member_rewards_select_own"
  ON member_rewards FOR SELECT
  TO authenticated
  USING (member_id = auth.uid());

-- Admins can view all member rewards
CREATE POLICY "member_rewards_select_admin"
  ON member_rewards FOR SELECT
  TO authenticated
  USING (is_admin());

-- System (admin functions) can insert member rewards
CREATE POLICY "member_rewards_insert_admin"
  ON member_rewards FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "member_rewards_update_admin"
  ON member_rewards FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ============================================================
-- BADGES POLICIES
-- ============================================================

-- Everyone can view badges
CREATE POLICY "badges_select_all"
  ON badges FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can manage badges
CREATE POLICY "badges_insert_admin"
  ON badges FOR INSERT
  TO authenticated
  WITH CHECK (is_super_admin());

CREATE POLICY "badges_update_admin"
  ON badges FOR UPDATE
  TO authenticated
  USING (is_super_admin())
  WITH CHECK (is_super_admin());

-- ============================================================
-- MEMBER BADGES POLICIES
-- ============================================================

-- Members can view their own badges
CREATE POLICY "member_badges_select_own"
  ON member_badges FOR SELECT
  TO authenticated
  USING (member_id = auth.uid());

-- Admins can view all member badges
CREATE POLICY "member_badges_select_admin"
  ON member_badges FOR SELECT
  TO authenticated
  USING (is_admin());

-- System can insert member badges
CREATE POLICY "member_badges_insert_admin"
  ON member_badges FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

-- ============================================================
-- NOTIFICATIONS POLICIES
-- ============================================================

-- Members can view their own notifications
CREATE POLICY "notifications_select_own"
  ON notifications FOR SELECT
  TO authenticated
  USING (member_id = auth.uid());

-- Members can update their own notifications (mark as read)
CREATE POLICY "notifications_update_own"
  ON notifications FOR UPDATE
  TO authenticated
  USING (member_id = auth.uid())
  WITH CHECK (member_id = auth.uid());

-- Admins can insert notifications for any member
CREATE POLICY "notifications_insert_admin"
  ON notifications FOR INSERT
  TO authenticated
  WITH CHECK (is_admin() OR member_id = auth.uid());

-- Members can delete their own notifications
CREATE POLICY "notifications_delete_own"
  ON notifications FOR DELETE
  TO authenticated
  USING (member_id = auth.uid());

-- ============================================================
-- AUDIT LOGS POLICIES
-- ============================================================

-- Only admins can view audit logs
CREATE POLICY "audit_logs_select_admin"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (is_admin());

-- System can insert audit logs
CREATE POLICY "audit_logs_insert_all"
  ON audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Super admin can delete old audit logs
CREATE POLICY "audit_logs_delete_super_admin"
  ON audit_logs FOR DELETE
  TO authenticated
  USING (is_super_admin());

-- ============================================================
-- TEAMS POLICIES
-- ============================================================

-- Everyone authenticated can view teams
CREATE POLICY "teams_select_all"
  ON teams FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can manage teams
CREATE POLICY "teams_insert_admin"
  ON teams FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "teams_update_admin"
  ON teams FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "teams_delete_admin"
  ON teams FOR DELETE
  TO authenticated
  USING (is_super_admin());

-- ============================================================
-- ANNOUNCEMENTS POLICIES
-- ============================================================

-- Everyone authenticated can view active announcements
CREATE POLICY "announcements_select_all"
  ON announcements FOR SELECT
  TO authenticated
  USING (is_active = true OR is_admin());

-- Only admins can manage announcements
CREATE POLICY "announcements_insert_admin"
  ON announcements FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "announcements_update_admin"
  ON announcements FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "announcements_delete_admin"
  ON announcements FOR DELETE
  TO authenticated
  USING (is_admin());