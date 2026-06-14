# ProNet Champions League — Deployment Guide

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| npm | 9+ | bundled with Node |
| Supabase CLI | latest | `npm i -g supabase` |
| Vercel CLI | latest | `npm i -g vercel` |
| Git | any | [git-scm.com](https://git-scm.com) |

---

## Part 1 — Supabase Setup

### 1.1 Create Project

1. Go to [supabase.com](https://supabase.com) → **New project**
2. Choose a strong database password (save it)
3. Select a region close to your users (e.g. `ap-south-1` for India)
4. Wait for project to be ready (~2 minutes)

### 1.2 Collect Credentials

From **Settings → API**: