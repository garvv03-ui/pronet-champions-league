-- ============================================================
-- ProNet Champions League - Initial Schema
-- Migration: 001_initial_schema.sql
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE user_role AS ENUM ('member', 'admin', 'super_admin');

CREATE TYPE activity_type AS ENUM (
  'new_joining_direct',
  'addon_sale',
  'morning_meeting_invite',
  'invitation_screenshot',
  'team_meeting_training_get_together',
  'rank_upgrade',
  'social_media_promotion'
);

CREATE TYPE submission_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TYPE reward_type AS ENUM (
  'GOA',
  'LAUNCH_EVENT',
  'INTERNATIONAL_ASIAN_TOUR'
);

CREATE TYPE badge_type AS ENUM (
  'FIRST_ACTIVITY',
  'FIVE_ACTIVITIES',
  'TEN_ACTIVITIES',
  'TWENTY_FIVE_ACTIVITIES',
  'FIFTY_ACTIVITIES',
  'HUNDRED_ACTIVITIES',
  'FIRST_APPROVAL',
  'STREAK_7_DAYS',
  'STREAK_30_DAYS',
  'TOP_10_LEADERBOARD',
  'TOP_3_LEADERBOARD',
  'LEADERBOARD_CHAMPION',
  'GOA_QUALIFIER',
  'LAUNCH_EVENT_QUALIFIER',
  'ASIAN_TOUR_QUALIFIER',
  'SOCIAL_MEDIA_STAR',
  'TEAM_PLAYER',
  'RANK_ACHIEVER',
  'EARLY_BIRD',
  'CONSISTENCY_KING'
);

CREATE TYPE notification_type AS ENUM (
  'activity_approved',
  'activity_rejected',
  'reward_unlocked',
  'badge_earned',
  'rank_upgrade',
  'system_announcement',
  'points_updated',
  'leaderboard_change'
);

CREATE TYPE audit_action AS ENUM (
  'user_created',
  'user_updated',
  'user_deleted',
  'activity_submitted',
  'activity_approved',
  'activity_rejected',
  'points_awarded',
  'points_deducted',
  'reward_unlocked',
  'badge_awarded',
  'role_changed',
  'login',
  'logout',
  'profile_updated',
  'export_generated'
);

-- ============================================================
-- PROFILES TABLE
-- ============================================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  mobile_number TEXT,
  referral_id TEXT UNIQUE,
  sponsor_name TEXT,
  team_name TEXT,
  current_rank TEXT DEFAULT 'Associate',
  join_date DATE NOT NULL DEFAULT CURRENT_DATE,
  profile_picture TEXT,
  role user_role NOT NULL DEFAULT 'member',
  is_active BOOLEAN NOT NULL DEFAULT true,
  total_points INTEGER NOT NULL DEFAULT 0,
  approved_activities INTEGER NOT NULL DEFAULT 0,
  pending_activities INTEGER NOT NULL DEFAULT 0,
  rejected_activities INTEGER NOT NULL DEFAULT 0,
  last_activity_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ACTIVITIES TABLE
-- ============================================================

CREATE TABLE activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_type activity_type NOT NULL,
  description TEXT,
  proof_url TEXT,
  proof_file_name TEXT,
  status submission_status NOT NULL DEFAULT 'pending',
  points_awarded INTEGER DEFAULT 0,

  -- Social media specific fields
  previous_followers INTEGER,
  current_followers INTEGER,
  social_media_platform TEXT,

  -- Review fields
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  admin_notes TEXT,

  -- Timestamps
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- POINTS LEDGER TABLE
-- ============================================================

CREATE TABLE points_ledger (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_id UUID REFERENCES activities(id) ON DELETE SET NULL,
  points INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  description TEXT NOT NULL,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('credit', 'debit', 'adjustment')),
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- REWARDS TABLE
-- ============================================================

CREATE TABLE rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reward_type reward_type NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  required_points INTEGER NOT NULL,
  duration_days INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MEMBER REWARDS TABLE
-- ============================================================

CREATE TABLE member_rewards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
  reward_type reward_type NOT NULL,
  points_at_unlock INTEGER NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_claimed BOOLEAN NOT NULL DEFAULT false,
  claimed_at TIMESTAMPTZ,
  UNIQUE(member_id, reward_id)
);

-- ============================================================
-- BADGES TABLE
-- ============================================================

CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  badge_type badge_type NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#FFD700',
  points_reward INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MEMBER BADGES TABLE
-- ============================================================

CREATE TABLE member_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  badge_type badge_type NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(member_id, badge_id)
);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  member_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

-- ============================================================
-- AUDIT LOGS TABLE
-- ============================================================

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  action audit_action NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  old_values JSONB,
  new_values JSONB,
  metadata JSONB DEFAULT '{}',
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TEAMS TABLE
-- ============================================================

CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  leader_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  total_points INTEGER NOT NULL DEFAULT 0,
  member_count INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ANNOUNCEMENTS TABLE
-- ============================================================

CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

-- Profiles
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_team_name ON profiles(team_name);
CREATE INDEX idx_profiles_total_points ON profiles(total_points DESC);
CREATE INDEX idx_profiles_referral_id ON profiles(referral_id);
CREATE INDEX idx_profiles_is_active ON profiles(is_active);

-- Activities
CREATE INDEX idx_activities_member_id ON activities(member_id);
CREATE INDEX idx_activities_status ON activities(status);
CREATE INDEX idx_activities_activity_type ON activities(activity_type);
CREATE INDEX idx_activities_submitted_at ON activities(submitted_at DESC);
CREATE INDEX idx_activities_reviewed_by ON activities(reviewed_by);

-- Points Ledger
CREATE INDEX idx_points_ledger_member_id ON points_ledger(member_id);
CREATE INDEX idx_points_ledger_created_at ON points_ledger(created_at DESC);
CREATE INDEX idx_points_ledger_activity_id ON points_ledger(activity_id);

-- Member Rewards
CREATE INDEX idx_member_rewards_member_id ON member_rewards(member_id);
CREATE INDEX idx_member_rewards_reward_type ON member_rewards(reward_type);

-- Member Badges
CREATE INDEX idx_member_badges_member_id ON member_badges(member_id);

-- Notifications
CREATE INDEX idx_notifications_member_id ON notifications(member_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- Audit Logs
CREATE INDEX idx_audit_logs_actor_id ON audit_logs(actor_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_resource_type ON audit_logs(resource_type);

-- Teams
CREATE INDEX idx_teams_total_points ON teams(total_points DESC);

-- ============================================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================================

CREATE OR REPLACE FUNCTION handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_activities_updated_at
  BEFORE UPDATE ON activities
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_rewards_updated_at
  BEFORE UPDATE ON rewards
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_teams_updated_at
  BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_announcements_updated_at
  BEFORE UPDATE ON announcements
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- ============================================================
-- HANDLE NEW USER FUNCTION (Auto-create profile on signup)
-- ============================================================

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_referral_id TEXT;
BEGIN
  -- Generate unique referral ID
  new_referral_id := 'PCL-' || UPPER(SUBSTRING(MD5(NEW.id::TEXT || EXTRACT(EPOCH FROM NOW())::TEXT), 1, 8));

  INSERT INTO profiles (
    id,
    full_name,
    email,
    mobile_number,
    referral_id,
    sponsor_name,
    team_name,
    role,
    join_date
  ) VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New Member'),
    NEW.email,
    NEW.raw_user_meta_data->>'mobile_number',
    new_referral_id,
    NEW.raw_user_meta_data->>'sponsor_name',
    NEW.raw_user_meta_data->>'team_name',
    COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'member'),
    CURRENT_DATE
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users insert
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();