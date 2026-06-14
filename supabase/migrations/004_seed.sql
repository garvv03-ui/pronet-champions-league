-- ============================================================
-- ProNet Champions League - Seed Data
-- Migration: 004_seed.sql
-- ============================================================

-- ============================================================
-- SEED REWARDS
-- ============================================================

INSERT INTO rewards (reward_type, name, description, required_points, duration_days, is_active, image_url) VALUES
(
  'GOA',
  'Goa Trip',
  'Qualify for an all-expenses-paid trip to Goa! Achieve 175 points within 30 days to unlock this amazing reward.',
  175,
  30,
  true,
  '/rewards/goa.jpg'
),
(
  'LAUNCH_EVENT',
  'Launch Event',
  'Get exclusive access to our prestigious Launch Event! Earn 250 points within 30 days to secure your spot.',
  250,
  30,
  true,
  '/rewards/launch-event.jpg'
),
(
  'INTERNATIONAL_ASIAN_TOUR',
  'International Asian Tour',
  'Experience the ultimate reward - an International Asian Tour! Accumulate 350 points within 45 days.',
  350,
  45,
  true,
  '/rewards/asian-tour.jpg'
);

-- ============================================================
-- SEED BADGES
-- ============================================================

INSERT INTO badges (badge_type, name, description, icon, color, points_reward) VALUES
('FIRST_ACTIVITY', 'First Step', 'Submitted your first activity', '🚀', '#4F46E5', 0),
('FIVE_ACTIVITIES', 'Getting Started', 'Submitted 5 activities', '⭐', '#7C3AED', 0),
('TEN_ACTIVITIES', 'Active Member', 'Submitted 10 activities', '🌟', '#2563EB', 0),
('TWENTY_FIVE_ACTIVITIES', 'Committed', 'Submitted 25 activities', '💫', '#059669', 0),
('FIFTY_ACTIVITIES', 'Dedicated', 'Submitted 50 activities', '🔥', '#DC2626', 0),
('HUNDRED_ACTIVITIES', 'Champion', 'Submitted 100 activities', '👑', '#D97706', 0),
('FIRST_APPROVAL', 'Approved!', 'Got your first activity approved', '✅', '#10B981', 0),
('STREAK_7_DAYS', '7-Day Streak', 'Active for 7 consecutive days', '📅', '#6366F1', 0),
('STREAK_30_DAYS', '30-Day Streak', 'Active for 30 consecutive days', '🗓️', '#EC4899', 0),
('TOP_10_LEADERBOARD', 'Top 10', 'Ranked in the top 10 on leaderboard', '🏆', '#F59E0B', 0),
('TOP_3_LEADERBOARD', 'Podium Finish', 'Ranked in the top 3 on leaderboard', '🥉', '#92400E', 0),
('LEADERBOARD_CHAMPION', 'Champion', 'Ranked #1 on the leaderboard', '🥇', '#EF4444', 0),
('GOA_QUALIFIER', 'Goa Qualifier', 'Qualified for the Goa trip reward', '🏖️', '#0EA5E9', 0),
('LAUNCH_EVENT_QUALIFIER', 'Event Qualifier', 'Qualified for the Launch Event', '🎉', '#8B5CF6', 0),
('ASIAN_TOUR_QUALIFIER', 'Tour Qualifier', 'Qualified for the International Asian Tour', '✈️', '#F97316', 0),
('SOCIAL_MEDIA_STAR', 'Social Media Star', 'Earned 50+ points from social media promotion', '📱', '#06B6D4', 0),
('TEAM_PLAYER', 'Team Player', 'Completed 5 team meeting activities', '🤝', '#84CC16', 0),
('RANK_ACHIEVER', 'Rank Achiever', 'Achieved a rank upgrade', '⬆️', '#A855F7', 0),
('EARLY_BIRD', 'Early Bird', 'Submitted activity before 9 AM', '🌅', '#EAB308', 0),
('CONSISTENCY_KING', 'Consistency King', 'Submitted activities on 10 different days', '👑', '#F43F5E', 0);

-- ============================================================
-- SEED ANNOUNCEMENTS
-- ============================================================

INSERT INTO announcements (title, content, is_active) VALUES
(
  'Welcome to ProNet Champions League! 🏆',
  'We are excited to launch the ProNet Champions League! Submit your activities, earn points, and qualify for amazing rewards including the Goa Trip, Launch Event, and International Asian Tour. Let the competition begin!',
  true
),
(
  'How to Earn Points',
  'Here''s a quick guide: New Joining Direct = 10 pts, Addon Sale = 5 pts, Morning Meeting Invite = 2 pts, Invitation Screenshot = 5 pts, Team Meeting/Training = 15 pts, Rank Upgrade = 25 pts, Social Media Promotion = 5 pts per 5 followers gained.',
  true
);