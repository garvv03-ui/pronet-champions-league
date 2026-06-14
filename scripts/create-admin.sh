#!/usr/bin/env bash
# ============================================================
# ProNet Champions League - Create Super Admin User
# ============================================================
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'
BOLD='\033[1m'

log_info()    { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[OK]${NC} $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1"; }

# Load env
if [ -f ".env.local" ]; then
  set -a; source .env.local; set +a
else
  log_error ".env.local not found"
  exit 1
fi

# Required vars
: "${NEXT_PUBLIC_SUPABASE_URL:?Missing NEXT_PUBLIC_SUPABASE_URL}"
: "${SUPABASE_SERVICE_ROLE_KEY:?Missing SUPABASE_SERVICE_ROLE_KEY}"

echo ""
echo -e "${BOLD}Create Super Admin User${NC}"
echo -e "─────────────────────────────────────"

# Prompt for details
read -rp "Full Name:      " FULL_NAME
read -rp "Email:          " EMAIL
read -rsp "Password:      " PASSWORD
echo ""
read -rp "Mobile Number:  " MOBILE
read -rp "Team Name:      " TEAM_NAME

if [ -z "$FULL_NAME" ] || [ -z "$EMAIL" ] || [ -z "$PASSWORD" ]; then
  log_error "Full name, email, and password are required."
  exit 1
fi

if [ ${#PASSWORD} -lt 8 ]; then
  log_error "Password must be at least 8 characters."
  exit 1
fi

log_info "Creating user in Supabase Auth..."

# Create auth user via Admin API
RESPONSE=$(curl -s -X POST \
  "${NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Content-Type: application/json" \
  -d "{
    \"email\": \"${EMAIL}\",
    \"password\": \"${PASSWORD}\",
    \"email_confirm\": true,
    \"user_metadata\": {
      \"full_name\": \"${FULL_NAME}\",
      \"mobile_number\": \"${MOBILE}\",
      \"team_name\": \"${TEAM_NAME}\",
      \"role\": \"super_admin\"
    }
  }")

USER_ID=$(echo "$RESPONSE" | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -z "$USER_ID" ]; then
  log_error "Failed to create auth user. Response: $RESPONSE"
  exit 1
fi

log_success "Auth user created: $USER_ID"

# Wait for trigger to create profile
sleep 2

# Upgrade role to super_admin via service role
UPDATE_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" \
  -X PATCH \
  "${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/profiles?id=eq.${USER_ID}" \
  -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "apikey: ${SUPABASE_SERVICE_ROLE_KEY}" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=minimal" \
  -d "{
    \"role\": \"super_admin\",
    \"full_name\": \"${FULL_NAME}\",
    \"mobile_number\": \"${MOBILE}\",
    \"team_name\": \"${TEAM_NAME}\"
  }")

if [ "$UPDATE_RESPONSE" = "204" ]; then
  log_success "Profile role set to super_admin"
else
  log_error "Profile update returned HTTP $UPDATE_RESPONSE"
  exit 1
fi

echo ""
echo -e "${GREEN}${BOLD}Super admin created successfully!${NC}"
echo -e "  Email:    ${BOLD}${EMAIL}${NC}"
echo -e "  User ID:  ${BOLD}${USER_ID}${NC}"
echo -e "  Role:     ${BOLD}super_admin${NC}"
echo ""