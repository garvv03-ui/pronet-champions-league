#!/usr/bin/env bash
# ============================================================
# ProNet Champions League - Post-Deployment Verification
# ============================================================
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'
BOLD='\033[1m'

PASS=0
FAIL=0

log_pass() { echo -e "  ${GREEN}✓${NC} $1"; PASS=$((PASS+1)); }
log_fail() { echo -e "  ${RED}✗${NC} $1"; FAIL=$((FAIL+1)); }
log_warn() { echo -e "  ${YELLOW}!${NC} $1"; }
log_step() { echo -e "\n${BOLD}${BLUE}$1${NC}"; }

BASE_URL="${1:-http://localhost:3000}"

echo ""
echo -e "${BOLD}ProNet Champions League — Deployment Verification${NC}"
echo -e "${BOLD}Target: ${BASE_URL}${NC}"
echo -e "────────────────────────────────────────────────────"

# ── Health check ───────────────────────────────────────────
log_step "1. Health Check"

HEALTH=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}/health")
if [ "$HEALTH" = "200" ]; then
  log_pass "Health endpoint: 200 OK"
  HEALTH_BODY=$(curl -s "${BASE_URL}/health")
  DB_STATUS=$(echo "$HEALTH_BODY" | grep -o '"database":{"status":"[^"]*"' | cut -d'"' -f6)
  if [ "$DB_STATUS" = "up" ]; then
    log_pass "Database: up"
  else
    log_fail "Database: $DB_STATUS"
  fi
else
  log_fail "Health endpoint returned HTTP $HEALTH"
fi

# ── Page availability ──────────────────────────────────────
log_step "2. Page Availability"

check_page() {
  local URL="${BASE_URL}${1}"
  local LABEL="$2"
  local EXPECTED="${3:-200}"
  HTTP=$(curl -s -o /dev/null -w "%{http_code}" -L "$URL")
  if [ "$HTTP" = "$EXPECTED" ] || [ "$HTTP" = "200" ]; then
    log_pass "$LABEL ($HTTP)"
  elif [ "$HTTP" = "307" ] || [ "$HTTP" = "302" ]; then
    log_pass "$LABEL (redirect $HTTP — expected)"
  else
    log_fail "$LABEL returned HTTP $HTTP (expected $EXPECTED)"
  fi
}

check_page "/"          "Root redirect"
check_page "/login"     "Login page"
check_page "/register"  "Register page"

# ── Security headers ───────────────────────────────────────
log_step "3. Security Headers"

HEADERS=$(curl -s -I "${BASE_URL}/login")

check_header() {
  if echo "$HEADERS" | grep -qi "$1"; then
    log_pass "Header: $1"
  else
    log_warn "Missing header: $1"
  fi
}

check_header "x-frame-options"
check_header "x-content-type-options"
check_header "strict-transport-security"
check_header "referrer-policy"

# ── API endpoints ──────────────────────────────────────────
log_step "4. API Endpoints (unauthenticated — expect 401)"

check_api() {
  HTTP=$(curl -s -o /dev/null -w "%{http_code}" "${BASE_URL}${1}")
  if [ "$HTTP" = "401" ]; then
    log_pass "$1 → 401 Unauthorized (correct)"
  elif [ "$HTTP" = "307" ] || [ "$HTTP" = "302" ]; then
    log_pass "$1 → $HTTP redirect (correct)"
  else
    log_warn "$1 → $HTTP (expected 401)"
  fi
}

check_api "/api/activities"
check_api "/api/members"
check_api "/api/points"
check_api "/api/rewards"
check_api "/api/leaderboard"

# ── Environment variables check ────────────────────────────
log_step "5. Environment Variables"

if [ -f ".env.local" ]; then
  set -a; source .env.local; set +a

  check_env() {
    if [ -n "${!1:-}" ] && [[ "${!1}" != *"your-"* ]]; then
      log_pass "$1 is set"
    else
      log_fail "$1 is missing or placeholder"
    fi
  }

  check_env "NEXT_PUBLIC_SUPABASE_URL"
  check_env "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  check_env "SUPABASE_SERVICE_ROLE_KEY"
  check_env "NEXT_PUBLIC_APP_URL"
else
  log_warn ".env.local not found (normal for production)"
fi

# ── Summary ────────────────────────────────────────────────
echo ""
echo -e "────────────────────────────────────────────────────"
echo -e "${BOLD}Results: ${GREEN}${PASS} passed${NC}, ${RED}${FAIL} failed${NC}"

if [ "$FAIL" -eq 0 ]; then
  echo -e "${GREEN}${BOLD}All checks passed! Deployment looks healthy.${NC}"
  exit 0
else
  echo -e "${RED}${BOLD}${FAIL} check(s) failed. Review above output.${NC}"
  exit 1
fi