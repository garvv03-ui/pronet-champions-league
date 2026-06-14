# Production Checklist — ProNet Champions League

## Pre-Deployment

### Code Quality
- [ ] `npm run lint` passes with no errors
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] `npm run build` completes successfully
- [ ] All TODO/FIXME comments resolved
- [ ] No `console.log` left in production code
- [ ] No hardcoded credentials in any file

### Security Review
- [ ] `.env.local` is in `.gitignore` and not committed
- [ ] `SUPABASE_SERVICE_ROLE_KEY` only used in server-side API routes
- [ ] All API routes have authentication checks
- [ ] Admin routes verify `is_admin()` before proceeding
- [ ] File upload validates type + size before storing
- [ ] Activity submission validates proof requirement per type
- [ ] RLS enabled and tested on all 11 tables
- [ ] Storage policies prevent cross-user file access

### Database
- [ ] Migration 001: Schema applied
- [ ] Migration 002: RLS policies applied
- [ ] Migration 003: Functions applied
- [ ] Migration 004: Seed data applied
- [ ] Migration 005: Storage buckets applied
- [ ] Migration 006: Performance indexes applied
- [ ] Migration 007: Cleanup functions applied
- [ ] All 3 rewards in `rewards` table
- [ ] All 20 badges in `badges` table
- [ ] 2 announcements in `announcements` table
- [ ] `handle_new_user` trigger fires on signup
- [ ] `approve_activity` RPC works end-to-end
- [ ] `check_and_unlock_rewards` fires on approval

---

## Deployment

### Vercel
- [ ] Project linked: `vercel link`
- [ ] All env vars set in Vercel dashboard
- [ ] Framework detected as Next.js
- [ ] Node.js version set to 20.x
- [ ] `vercel.json` applied (security headers, regions)
- [ ] Build completes without errors or warnings
- [ ] Production URL is live

### Supabase
- [ ] Auth → Site URL matches production domain
- [ ] Auth → Redirect URLs include `https://your-domain.vercel.app/**`
- [ ] Realtime enabled on `notifications` table
- [ ] Connection pooling mode: Transaction (for serverless)
- [ ] Row-level security: Enabled on all tables (verify in Table Editor)

---

## Post-Deployment Verification

### Functional Tests
- [ ] `/health` → `{"status":"healthy","services":{"database":{"status":"up"}}}`
- [ ] `/login` → renders login form
- [ ] `/register` → renders registration form
- [ ] Register new member → profile created, referral ID generated
- [ ] Login as member → redirects to `/member`
- [ ] Login as admin → redirects to `/admin`
- [ ] Submit activity → appears in pending queue
- [ ] Approve activity → points awarded, notification sent
- [ ] Reject activity → rejection reason stored, notification sent
- [ ] 175 points → GOA reward unlocked, notification sent
- [ ] 250 points → Launch Event unlocked
- [ ] 350 points → Asian Tour unlocked
- [ ] Leaderboard updates after approval
- [ ] File upload → stores in Supabase Storage, URL accessible
- [ ] Profile picture upload → displays in sidebar and profile card
- [ ] Dark mode → persists across page navigation
- [ ] Mobile layout → sidebar opens/closes correctly on 375px

### Admin Functions
- [ ] Pending activities queue shows all pending
- [ ] Member table loads with search + filters
- [ ] Team rankings calculate correctly
- [ ] Analytics charts render with real data
- [ ] Export CSV/XLSX/PDF downloads correctly
- [ ] Send notification to all → all members receive it
- [ ] Audit logs capture login, approval, rejection, exports
- [ ] Countdown timers show correct time remaining on rewards page

### Security Tests
- [ ] `/api/activities` without auth → 401
- [ ] `/api/members` without auth → 401
- [ ] `/admin` without admin role → redirects to `/member`
- [ ] Direct URL to another member's profile → blocked by RLS
- [ ] Upload to another user's folder → blocked by storage policy

---

## Monitoring Setup

- [ ] Supabase dashboard → set up usage alerts
- [ ] Vercel → enable Error Monitoring
- [ ] External uptime monitor on `https://your-domain.vercel.app/health`
  - Recommended: UptimeRobot (free), Better Uptime, or Freshping
  - Alert threshold: 2 consecutive failures
  - Check interval: 5 minutes
- [ ] Database connection pool monitoring in Supabase dashboard

---

## Rollback Plan

If deployment fails:

```bash
# Revert to previous Vercel deployment
vercel rollback

# Or redeploy specific commit
git revert <commit-hash>
git push origin main
```

If database migration fails:

```bash
# Restore from Supabase backup (Pro plan)
# Or manually revert via SQL in Supabase SQL Editor
```

---

## Sign-off

| Check | Owner | Date | Status |
|-------|-------|------|--------|
| Code review complete | | | ☐ |
| Database migrations verified | | | ☐ |
| Security review passed | | | ☐ |
| Production deploy successful | | | ☐ |
| Post-deploy verification passed | | | ☐ |
| Admin user created | | | ☐ |
| Monitoring configured | | | ☐ |
| Stakeholders notified | | | ☐ |