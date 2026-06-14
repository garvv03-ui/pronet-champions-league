#!/usr/bin/env bash
# ============================================================
# ProNet Champions League - Supabase Setup Script
# ============================================================
set -euo pipefail

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
BOLD='\033[1m'
NC='\033[0m'

log_info()    { echo -e "${BLUE}[INFO]${NC} $1"; }
log_success() { echo -e "${GREEN}[OK]${NC} $1"; }
log_warn()    { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error()   { echo -e "${RED}[ERROR]${NC} $1"; }
log_step()    { echo -e "\n${BOLD}${BLUE}==> $1${NC}"; }

check_command() {
  if ! command -v "$1" &> /dev/null; then
    log_error "$1 is required but not installed."
    echo "    Install: $2"
    exit 1
  fi
  log_success "$1 found"
}

# ── 1. Prerequisites ───────────────────────────────────────
log_step "Checking prerequisites"
check_command "node"     "https://nodejs.org"
check_command "npm"      "https://nodejs.org"
check_command "supabase" "npm install -g supabase"
check_command "git"      "https://git-scm.com"

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  log_error "Node.js 18+ required (found v$NODE_VERSION)"
  exit 1
fi
log_success "Node.js v$NODE_VERSION"

# ── 2. Environment variables ───────────────────────────────
log_step "Checking environment variables"

if [ ! -f ".env.local" ]; then
  log_warn ".env.local not found. Copying from .env.example..."
  if [ -f ".env.example" ]; then
    cp .env.example .env.local
    log_warn "Please fill in your Supabase credentials in .env.local"
  else
    log_error ".env.example not found either. Please create .env.local manually."
    exit 1
  fi
fi

# Source env vars
set -a
# shellcheck disable=SC1091
source .env.local
set +a

REQUIRED_VARS=(
  "NEXT_PUBLIC_SUPABASE_URL"
  "NEXT_PUBLIC_SUPABASE_ANON_KEY"
  "SUPABASE_SERVICE_ROLE_KEY"
)

MISSING=0
for VAR in "${REQUIRED_VARS[@]}"; do
  if [ -z "${!VAR:-}" ] || [ "${!VAR}" = "your-${VAR,,}" ]; then
    log_error "Missing or placeholder: $VAR"
    MISSING=1
  else
    log_success "$VAR is set"
  fi
done

if [ "$MISSING" -eq 1 ]; then
  log_error "Please set all required environment variables in .env.local"
  exit 1
fi

# ── 3. Install dependencies ────────────────────────────────
log_step "Installing npm dependencies"
npm install
log_success "Dependencies installed"

# ── 4. Run database migrations ─────────────────────────────
log_step "Running Supabase migrations"

if supabase status &>/dev/null; then
  log_info "Local Supabase running — pushing migrations locally"
  supabase db push
else
  log_info "Pushing migrations to remote Supabase project..."
  SUPABASE_PROJECT_ID=$(echo "$NEXT_PUBLIC_SUPABASE_URL" | \
    sed 's|https://||' | cut -d'.' -f1)

  if [ -z "$SUPABASE_PROJECT_ID" ]; then
    log_error "Cannot extract project ID from NEXT_PUBLIC_SUPABASE_URL"
    exit 1
  fi

  supabase link --project-ref "$SUPABASE_PROJECT_ID" 2>/dev/null || true
  supabase db push
fi

log_success "Migrations applied"

# ── 5. Create storage buckets via API ──────────────────────
log_step "Creating storage buckets"

create_bucket() {
  local BUCKET_ID="$1"
  local PUBLIC="$2"
  local FILE_SIZE="$3"

  HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
    -X POST \
    "${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/bucket" \
    -H "Authorization: Bearer ${SUPABASE_SERVICE_ROLE_KEY}" \
    -H "Content-Type: application/json" \
    -d "{
      \"id\": \"${BUCKET_ID}\",
      \"name\": \"${BUCKET_ID}\",
      \"public\": ${PUBLIC},
      \"file_size_limit\": ${FILE_SIZE}
    }")

  if [ "$HTTP_STATUS" = "200" ] || [ "$HTTP_STATUS" = "201" ]; then
    log_success "Bucket '${BUCKET_ID}' created"
  elif [ "$HTTP_STATUS" = "409" ]; then
    log_warn "Bucket '${BUCKET_ID}' already exists (skipping)"
  else
    log_warn "Bucket '${BUCKET_ID}' returned HTTP $HTTP_STATUS"
  fi
}

create_bucket "activity-proofs"   "true"  "10485760"
create_bucket "profile-pictures"  "true"  "5242880"

# ── 6. Type generation ─────────────────────────────────────
log_step "Generating TypeScript types from Supabase schema"
if supabase gen types typescript \
    --project-id "$(echo "$NEXT_PUBLIC_SUPABASE_URL" | sed 's|https://||' | cut -d'.' -f1)" \
    > src/types/supabase.ts 2>/dev/null; then
  log_success "Types generated → src/types/supabase.ts"
else
  log_warn "Type generation skipped (requires Supabase CLI login)"
fi

# ── 7. Build verification ──────────────────────────────────
log_step "Running TypeScript type check"
if npx tsc --noEmit 2>&1; then
  log_success "TypeScript check passed"
else
  log_warn "TypeScript errors found — review before deploying"
fi

log_step "Running lint"
if npm run lint 2>&1; then
  log_success "Lint passed"
else
  log_warn "Lint warnings found"
fi

# ── 8. Done ────────────────────────────────────────────────
echo ""
echo -e "${GREEN}${BOLD}============================================${NC}"
echo -e "${GREEN}${BOLD}  Supabase setup complete!${NC}"
echo -e "${GREEN}${BOLD}============================================${NC}"
echo ""
echo -e "  Next steps:"
echo -e "  ${BOLD}1.${NC} npm run dev          → Start local dev server"
echo -e "  ${BOLD}2.${NC} Verify /health       → Check API health"
echo -e "  ${BOLD}3.${NC} Create admin user    → See scripts/create-admin.sh"
echo ""