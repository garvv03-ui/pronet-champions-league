-- ============================================================
-- ProNet Champions League - Database Functions
-- Migration: 003_functions.sql
-- ============================================================

-- ============================================================
-- POINT CALCULATION FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION calculate_activity_points(
  p_activity_type activity_type,
  p_previous_followers INTEGER DEFAULT NULL,
  p_current_followers INTEGER DEFAULT NULL
)
RETURNS INTEGER AS $$
DECLARE
  points INTEGER := 0;
  follower_diff INTEGER := 0;
BEGIN
  CASE p_activity_type
    WHEN 'new_joining_direct' THEN
      points := 10;
    WHEN 'addon_sale' THEN
      points := 5;
    WHEN 'morning_meeting_invite' THEN
      points := 2;
    WHEN 'invitation_screenshot' THEN
      points := 5;
    WHEN 'team_meeting_training_get_together' THEN
      points := 15;
    WHEN 'rank_upgrade' THEN
      points := 25;
    WHEN 'social_media_promotion' THEN
      IF p_previous_followers IS NOT NULL AND p_current_followers IS NOT NULL THEN
        follower_diff := p_current_followers - p_previous_followers;
        IF follower_diff > 0 THEN
          -- 5 points per 5 followers gained
          points := (follower_diff / 5) * 5;
        ELSE
          points := 0;
        END IF;
      ELSE
        points := 0;
      END IF;
    ELSE
      points := 0;
  END CASE;

  RETURN points;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================
-- APPROVE ACTIVITY FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION approve_activity(
  p_activity_id UUID,
  p_admin_id UUID,
  p_admin_notes TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_activity activities%ROWTYPE;
  v_points INTEGER;
  v_current_balance INTEGER;
  v_new_balance INTEGER;
  v_member profiles%ROWTYPE;
BEGIN
  -- Get activity
  SELECT * INTO v_activity FROM activities WHERE id = p_activity_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Activity not found');
  END IF;

  IF v_activity.status != 'pending' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Activity is not pending');
  END IF;

  -- Calculate points
  v_points := calculate_activity_points(
    v_activity.activity_type,
    v_activity.previous_followers,
    v_activity.current_followers
  );

  -- Get current member balance
  SELECT * INTO v_member FROM profiles WHERE id = v_activity.member_id;
  v_current_balance := v_member.total_points;
  v_new_balance := v_current_balance + v_points;

  -- Update activity status
  UPDATE activities SET
    status = 'approved',
    points_awarded = v_points,
    reviewed_by = p_admin_id,
    reviewed_at = NOW(),
    admin_notes = p_admin_notes,
    updated_at = NOW()
  WHERE id = p_activity_id;

  -- Update member points and stats
  UPDATE profiles SET
    total_points = v_new_balance,
    approved_activities = approved_activities + 1,
    pending_activities = GREATEST(pending_activities - 1, 0),
    last_activity_at = NOW(),
    updated_at = NOW()
  WHERE id = v_activity.member_id;

  -- Insert points ledger entry
  INSERT INTO points_ledger (
    member_id,
    activity_id,
    points,
    balance_after,
    description,
    transaction_type,
    created_by
  ) VALUES (
    v_activity.member_id,
    p_activity_id,
    v_points,
    v_new_balance,
    'Points awarded for ' || v_activity.activity_type::TEXT,
    'credit',
    p_admin_id
  );

  -- Create notification for member
  INSERT INTO notifications (
    member_id,
    type,
    title,
    message,
    metadata
  ) VALUES (
    v_activity.member_id,
    'activity_approved',
    'Activity Approved! 🎉',
    'Your ' || v_activity.activity_type::TEXT || ' activity has been approved. You earned ' || v_points || ' points!',
    jsonb_build_object(
      'activity_id', p_activity_id,
      'points_awarded', v_points,
      'new_balance', v_new_balance
    )
  );

  -- Check and unlock rewards
  PERFORM check_and_unlock_rewards(v_activity.member_id, v_new_balance);

  RETURN jsonb_build_object(
    'success', true,
    'points_awarded', v_points,
    'new_balance', v_new_balance,
    'activity_id', p_activity_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- REJECT ACTIVITY FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION reject_activity(
  p_activity_id UUID,
  p_admin_id UUID,
  p_rejection_reason TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_activity activities%ROWTYPE;
BEGIN
  SELECT * INTO v_activity FROM activities WHERE id = p_activity_id;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Activity not found');
  END IF;

  IF v_activity.status != 'pending' THEN
    RETURN jsonb_build_object('success', false, 'error', 'Activity is not pending');
  END IF;

  -- Update activity
  UPDATE activities SET
    status = 'rejected',
    points_awarded = 0,
    reviewed_by = p_admin_id,
    reviewed_at = NOW(),
    rejection_reason = p_rejection_reason,
    updated_at = NOW()
  WHERE id = p_activity_id;

  -- Update member stats
  UPDATE profiles SET
    rejected_activities = rejected_activities + 1,
    pending_activities = GREATEST(pending_activities - 1, 0),
    updated_at = NOW()
  WHERE id = v_activity.member_id;

  -- Notify member
  INSERT INTO notifications (
    member_id,
    type,
    title,
    message,
    metadata
  ) VALUES (
    v_activity.member_id,
    'activity_rejected',
    'Activity Requires Attention',
    'Your ' || v_activity.activity_type::TEXT || ' activity was not approved. Reason: ' || p_rejection_reason,
    jsonb_build_object(
      'activity_id', p_activity_id,
      'rejection_reason', p_rejection_reason
    )
  );

  RETURN jsonb_build_object('success', true, 'activity_id', p_activity_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- CHECK AND UNLOCK REWARDS FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION check_and_unlock_rewards(
  p_member_id UUID,
  p_current_points INTEGER
)
RETURNS VOID AS $$
DECLARE
  v_reward rewards%ROWTYPE;
  v_exists BOOLEAN;
BEGIN
  FOR v_reward IN
    SELECT * FROM rewards WHERE is_active = true
  LOOP
    IF p_current_points >= v_reward.required_points THEN
      -- Check if already unlocked
      SELECT EXISTS(
        SELECT 1 FROM member_rewards
        WHERE member_id = p_member_id AND reward_id = v_reward.id
      ) INTO v_exists;

      IF NOT v_exists THEN
        -- Unlock reward
        INSERT INTO member_rewards (
          member_id,
          reward_id,
          reward_type,
          points_at_unlock,
          unlocked_at,
          expires_at
        ) VALUES (
          p_member_id,
          v_reward.id,
          v_reward.reward_type,
          p_current_points,
          NOW(),
          NOW() + (v_reward.duration_days || ' days')::INTERVAL
        );

        -- Notify member
        INSERT INTO notifications (
          member_id,
          type,
          title,
          message,
          metadata
        ) VALUES (
          p_member_id,
          'reward_unlocked',
          '🏆 Reward Unlocked: ' || v_reward.name,
          'Congratulations! You have qualified for ' || v_reward.name || '!',
          jsonb_build_object(
            'reward_id', v_reward.id,
            'reward_type', v_reward.reward_type,
            'required_points', v_reward.required_points
          )
        );
      END IF;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- GET LEADERBOARD FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION get_leaderboard(
  p_limit INTEGER DEFAULT 50,
  p_offset INTEGER DEFAULT 0,
  p_team_name TEXT DEFAULT NULL
)
RETURNS TABLE (
  rank BIGINT,
  id UUID,
  full_name TEXT,
  team_name TEXT,
  current_rank TEXT,
  profile_picture TEXT,
  total_points INTEGER,
  approved_activities INTEGER
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ROW_NUMBER() OVER (ORDER BY p.total_points DESC) AS rank,
    p.id,
    p.full_name,
    p.team_name,
    p.current_rank,
    p.profile_picture,
    p.total_points,
    p.approved_activities
  FROM profiles p
  WHERE
    p.is_active = true AND
    p.role = 'member' AND
    (p_team_name IS NULL OR p.team_name = p_team_name)
  ORDER BY p.total_points DESC
  LIMIT p_limit
  OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================
-- GET TEAM RANKINGS FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION get_team_rankings()
RETURNS TABLE (
  rank BIGINT,
  team_name TEXT,
  total_points BIGINT,
  member_count BIGINT,
  avg_points NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ROW_NUMBER() OVER (ORDER BY SUM(p.total_points) DESC) AS rank,
    p.team_name,
    SUM(p.total_points) AS total_points,
    COUNT(p.id) AS member_count,
    ROUND(AVG(p.total_points), 2) AS avg_points
  FROM profiles p
  WHERE
    p.is_active = true AND
    p.role = 'member' AND
    p.team_name IS NOT NULL AND
    p.team_name != ''
  GROUP BY p.team_name
  ORDER BY SUM(p.total_points) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================
-- GET DASHBOARD STATS FUNCTION
-- ============================================================
CREATE OR REPLACE FUNCTION get_admin_dashboard_stats()
RETURNS JSONB AS $$
DECLARE
  v_stats JSONB;
BEGIN
  SELECT jsonb_build_object(
    'total_members',
      (SELECT COUNT(*) FROM profiles WHERE role = 'member'),

    'active_members',
      (SELECT COUNT(*) FROM profiles WHERE role = 'member'),

    'pending_activities',
      (SELECT COUNT(*) FROM activities WHERE status = 'pending'),

    'approved_activities',
      (SELECT COUNT(*) FROM activities WHERE status = 'approved'),

    'rejected_activities',
      (SELECT COUNT(*) FROM activities WHERE status = 'rejected'),

    'total_points_awarded',
      (SELECT COALESCE(SUM(total_points),0) FROM profiles WHERE role='member'),

    'total_rewards_unlocked',
      (SELECT COUNT(*) FROM member_rewards),

    'total_teams',
      (SELECT COUNT(DISTINCT team_name)
       FROM profiles
       WHERE team_name IS NOT NULL
       AND team_name <> ''),

    'activities_today',
      (
        SELECT COUNT(*)
        FROM activities
        WHERE DATE(submitted_at) = CURRENT_DATE
      ),

    'new_members_this_month',
      (
        SELECT COUNT(*)
        FROM profiles
        WHERE role='member'
      )
  )
  INTO v_stats;

  RETURN v_stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- AWARD BADGE FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION award_badge(
  p_member_id UUID,
  p_badge_type badge_type
)
RETURNS BOOLEAN AS $$
DECLARE
  v_badge badges%ROWTYPE;
  v_exists BOOLEAN;
BEGIN
  -- Get badge
  SELECT * INTO v_badge FROM badges WHERE badge_type = p_badge_type AND is_active = true;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  -- Check if already has badge
  SELECT EXISTS(
    SELECT 1 FROM member_badges
    WHERE member_id = p_member_id AND badge_type = p_badge_type
  ) INTO v_exists;

  IF v_exists THEN
    RETURN false;
  END IF;

  -- Award badge
  INSERT INTO member_badges (member_id, badge_id, badge_type)
  VALUES (p_member_id, v_badge.id, p_badge_type);

  -- Award bonus points if any
  IF v_badge.points_reward > 0 THEN
    UPDATE profiles SET
      total_points = total_points + v_badge.points_reward
    WHERE id = p_member_id;

    INSERT INTO points_ledger (
      member_id,
      points,
      balance_after,
      description,
      transaction_type
    )
    SELECT
      p_member_id,
      v_badge.points_reward,
      total_points,
      'Badge bonus: ' || v_badge.name,
      'credit'
    FROM profiles WHERE id = p_member_id;
  END IF;

  -- Notify member
  INSERT INTO notifications (member_id, type, title, message, metadata)
  VALUES (
    p_member_id,
    'badge_earned',
    '🏅 Badge Earned: ' || v_badge.name,
    v_badge.description,
    jsonb_build_object('badge_type', p_badge_type, 'badge_name', v_badge.name)
  );

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- UPDATE TEAM STATS FUNCTION (called via trigger)
-- ============================================================

CREATE OR REPLACE FUNCTION update_team_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Update team stats when a member's points change
  IF OLD.team_name IS DISTINCT FROM NEW.team_name OR OLD.total_points != NEW.total_points THEN
    -- Update or insert team record
    INSERT INTO teams (name, total_points, member_count)
    SELECT
      p.team_name,
      SUM(p.total_points),
      COUNT(p.id)
    FROM profiles p
    WHERE p.team_name = NEW.team_name AND p.is_active = true AND p.role = 'member'
    GROUP BY p.team_name
    ON CONFLICT (name) DO UPDATE SET
      total_points = EXCLUDED.total_points,
      member_count = EXCLUDED.member_count,
      updated_at = NOW();
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_team_stats_on_profile_change
  AFTER UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_team_stats();