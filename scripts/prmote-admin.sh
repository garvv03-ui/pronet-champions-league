#!/usr/bin/env bash
# ============================================================
# ProNet Champions League - Promote Existing User to Admin
# ============================================================
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'
BOLD='\033[1m'

log_info()    { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[OK]${NC} $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1"; }

if [ -f ".env.local" ]; then
  set -a; source .env.local; set +a
else
  log_error ".env.local not found"; exit 1
fi

: "${NEXT_PUBLIC_SUPABASE_URL:?}"
: "${SUPABASE_SERVICE_ROLE_KEY:?}"

echo ""
echo -e "${BOLD}Promote User to Admin${NC}"
echo -e "──────────────────────────────────────"

read -rp "User Email:   " EMAIL
read -rp "New Role (admin / super_admin): " ROLE

if [[ "$ROLE" != "admin" && "$ROLE" != "super_admin" ]]; then
  log_error "Role must be 'admin' or 'super_admin'"
  exit 1
fi

log_info "Looking up user: $EMAIL"

LOOKUP=$(curl -s \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/profiles?email=eq.${EMAIL}&select=id,full_name,role" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}")

USER_ID=$(echo "$LOOKUP" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)
CURRENT_ROLE=$(echo "$LOOKUP" | grep -o '"role":"[^"]*"' | head -1 | cut -d'"' -f4)
FULL_NAME=$(echo "$LOOKUP" | grep -o '"full_name":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$USER_ID" ]; then
  log_error "User not found: $EMAIL"
  exit 1
fi

echo ""
echo -e "  Name:     ${BOLD}${FULL_NAME}${NC}"
echo -e "  Current:  ${BOLD}${CURRENT_ROLE}${NC}"
echo -e "  New Role: ${BOLD}${ROLE}${NC}"
echo ""
read -rp "Confirm? (y/N): " CONFIRM

if [[ "$CONFIRM" != "y" && "$CONFIRM" != "Y" ]]; then
  echo "Cancelled."
  exit 0
fi

HTTP=$(curl -s -o /dev/null -w "%{http_code}" \
  -X PATCH \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/profiles?id=eq.${USER_ID}" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=minimal" \
  -d "{\"role\": \"${ROLE}\"}")

if [ "$HTTP" = "204" ]; then
  log_success "${FULL_NAME} promoted to ${ROLE}"
else
  log_error "Update failed (HTTP $HTTP)"
  exit 1
fi