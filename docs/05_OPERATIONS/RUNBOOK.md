# Runbook: Personal To-Do Manager MVP

**Purpose**: Step-by-step operational guide for developers, DevOps, and operations teams  
**Last Updated**: 2026-07-23  
**Version**: 1.0.0

---

## Table of Contents

1. [Quick Start (5 minutes)](#quick-start)
2. [Database Startup](#database-startup)
3. [Backend Startup](#backend-startup)
4. [Frontend Startup](#frontend-startup)
5. [Environment Variables](#environment-variables)
6. [OAuth Configuration](#oauth-configuration)
7. [Seed Data](#seed-data)
8. [Test Commands](#test-commands)
9. [Troubleshooting](#troubleshooting)
10. [Production Deployment](#production-deployment)

---

## QUICK START

### Prerequisites Check
```bash
# Check Node.js version (need 18+)
node --version

# Check pnpm version (need 8+)
pnpm --version

# Check Docker (need for PostgreSQL + Redis)
docker --version
```

### 5-Minute Start
```bash
# 1. Install dependencies
cd ~/workspace/INI_ToDoManager
pnpm install

# 2. Start Docker services (PostgreSQL + Redis)
docker-compose up -d

# 3. Create environment files
cp apps/backend/.env.example apps/backend/.env.local
cp apps/frontend/.env.example apps/frontend/.env.local

# 4. Setup database
cd apps/backend
pnpm prisma:migrate dev

# 5. Start services (in separate terminals)
# Terminal 1:
pnpm backend:dev

# Terminal 2:
pnpm frontend:dev

# 6. Open browser
# http://localhost:3000
```

---

## DATABASE STARTUP

### Start PostgreSQL + Redis

```bash
# Start both services
docker-compose up -d

# Verify services running
docker-compose ps

# Expected output:
# NAME                 STATUS
# postgres             Up 2 minutes
# redis                Up 2 minutes
```

### Stop Services

```bash
# Stop but keep data
docker-compose stop

# Stop and remove containers (data preserved in volumes)
docker-compose down

# Remove everything (WARNING: deletes data)
docker-compose down -v
```

### Database Access

```bash
# Connect to PostgreSQL directly
docker exec -it INI_ToDoManager-postgres-1 psql -U postgres -d todomanager

# List tables
\dt

# Exit
\q
```

### View Database with Prisma Studio

```bash
cd apps/backend
pnpm prisma:studio

# Opens http://localhost:5555 in browser
# Visual database browser and editor
```

### Database Migrations

```bash
cd apps/backend

# Create new migration
pnpm prisma:migrate dev --name add_new_column

# Apply pending migrations
pnpm prisma:migrate deploy

# Reset database (development only)
pnpm prisma:reset

# Check migration status
pnpm prisma:migrate status
```

### Seed Database

```bash
cd apps/backend

# Run seed script (if exists)
pnpm prisma:seed

# Or insert test data manually
pnpm prisma:studio
# Use visual editor to add data
```

---

## BACKEND STARTUP

### Prerequisites
- [ ] Node.js 18+ installed
- [ ] PostgreSQL running (docker-compose up -d)
- [ ] Redis running (docker-compose up -d)
- [ ] `.env.local` file created with required variables

### Start Backend Server

```bash
cd apps/backend

# Install dependencies (if not done)
pnpm install

# Start development server
pnpm dev

# Expected output:
# [Nest] 12345  - 07/23/2026, 10:30:00 AM     LOG [NestFactory] Starting Nest application...
# [Nest] 12345  - 07/23/2026, 10:30:01 AM     LOG [InstanceLoader] AppModule dependencies initialized
# [Nest] 12345  - 07/23/2026, 10:30:01 AM     LOG [RoutesResolver] AppController {/}:
# [Nest] 12345  - 07/23/2026, 10:30:01 AM     LOG [RoutesResolver] AuthController {/auth}:
# [Nest] 12345  - 07/23/2026, 10:30:01 AM     LOG [NestApplication] Nest application successfully started
# [Nest] 12345  - 07/23/2026, 10:30:01 AM     LOG Application is running on: http://localhost:3001
```

### Verify Backend Running

```bash
# Health check
curl http://localhost:3001/health

# Expected response:
# {"status":"ok","timestamp":"2026-07-23T10:30:00.000Z"}
```

### Backend Commands

```bash
# Development mode (auto-reload)
pnpm backend:dev

# Production build
pnpm backend:build

# Production run
node dist/main.js

# Run tests
pnpm backend:test

# Run tests with coverage
pnpm backend:test --coverage

# Linting
pnpm backend:lint

# Type checking
pnpm backend:type-check
```

### Backend Directory Structure

```
apps/backend/
├── src/
│   ├── auth/              # OAuth & authentication
│   ├── project/           # Project management
│   ├── task/              # Task management
│   ├── notification/      # WebSocket notifications
│   ├── health/            # Health check endpoint
│   ├── app.module.ts      # Main application module
│   └── main.ts            # Entry point
├── prisma/
│   ├── schema.prisma      # Data model
│   └── migrations/
├── .env.example
├── tsconfig.json
├── package.json
└── README.md
```

### Debug Backend

```bash
# Start with debugging enabled
node --inspect-brk -r tsconfig-paths/register -r ts-node/register src/main.ts

# Then connect debugger in VS Code
# Or visit chrome://inspect
```

---

## FRONTEND STARTUP

### Prerequisites
- [ ] Node.js 18+ installed
- [ ] Backend running on http://localhost:3001
- [ ] `.env.local` file created with API_URL

### Start Frontend Server

```bash
cd apps/frontend

# Install dependencies (if not done)
pnpm install

# Start development server
pnpm dev

# Expected output:
# ▲ Next.js 15.x.x
# - Local:        http://localhost:3000
# - Environments: .env.local
#
# ✓ Ready in 2.5s
```

### Verify Frontend Running

```bash
# Open browser
# http://localhost:3000

# Expected:
# Login page with "Login with Google" and "Login with GitHub" buttons
```

### Frontend Commands

```bash
# Development mode (auto-reload, hot refresh)
pnpm frontend:dev

# Production build
pnpm frontend:build

# Production run
pnpm start

# Run E2E tests
pnpm frontend:test:e2e

# Run E2E tests in headed mode (see browser)
pnpm frontend:test:e2e --headed

# Run E2E tests in debug mode
pnpm frontend:test:e2e --debug

# Linting
pnpm frontend:lint

# Type checking
pnpm frontend:type-check
```

### Frontend Directory Structure

```
apps/frontend/
├── app/
│   ├── dashboard/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── projects/
│   │   └── tasks/
│   ├── auth/
│   │   └── callback/
│   ├── layout.tsx
│   └── page.tsx
├── components/        # Reusable React components
├── hooks/             # Custom React hooks
├── e2e/              # Playwright tests
├── .env.example
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

### Debug Frontend

```bash
# VS Code debugger
# .vscode/launch.json:
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js Debug",
      "type": "node",
      "request": "launch",
      "runtimeExecutable": "npm",
      "runtimeArgs": ["run", "dev"],
      "cwd": "${workspaceFolder}/apps/frontend"
    }
  ]
}
```

---

## ENVIRONMENT VARIABLES

### Backend (.env.local)

```env
# ===== Database =====
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/todomanager"

# ===== Session =====
SESSION_SECRET="your-random-secret-key-minimum-32-characters-required"

# ===== OAuth - Google =====
GOOGLE_CLIENT_ID="xxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="xxxx-xxxx-xxxx"

# ===== OAuth - GitHub =====
GITHUB_CLIENT_ID="xxxx"
GITHUB_CLIENT_SECRET="xxxx"

# ===== Application =====
NODE_ENV="development"
API_PORT=3001
API_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:3000"

# ===== WebSocket =====
WS_NOTIFICATION_INTERVAL=60000
```

### Frontend (.env.local)

```env
# ===== API Configuration =====
NEXT_PUBLIC_API_URL="http://localhost:3001"
NEXT_PUBLIC_WS_URL="http://localhost:3001"

# ===== Environment =====
NEXT_PUBLIC_ENV="development"
```

### Generate Random SESSION_SECRET

```bash
# macOS/Linux
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((Get-Random -Count 32 -InputObject (33..126 | ForEach-Object {[char]$_}) | Join-String)))

# Or use online generator
# https://www.browserling.com/tools/random-string
```

### Production Environment Variables

```env
# Backend (.env)
NODE_ENV="production"
API_URL="https://api.yourdomain.com"
FRONTEND_URL="https://www.yourdomain.com"

# Frontend (.env.local)
NEXT_PUBLIC_API_URL="https://api.yourdomain.com"
NEXT_PUBLIC_WS_URL="wss://api.yourdomain.com"  # Note: wss:// for WebSocket over HTTPS
```

---

## OAUTH CONFIGURATION

### Google OAuth Setup

#### 1. Google Cloud Console
```
1. Go to https://console.cloud.google.com
2. Create new project (or select existing)
3. Search for "Google+ API"
4. Click "Enable"
5. Go to "Credentials"
6. Click "Create Credentials" → "OAuth 2.0 Client ID"
7. Choose "Web application"
8. Add authorized redirect URIs:
   - http://localhost:3001/auth/google/callback (development)
   - https://api.yourdomain.com/auth/google/callback (production)
9. Copy Client ID and Client Secret
```

#### 2. Add to Environment
```bash
# .env.local (backend)
GOOGLE_CLIENT_ID="xxxx-xxxx-xxxx.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="xxxx-xxxx-xxxx"
```

#### 3. Test
```bash
# Login with Google on http://localhost:3000
# Should redirect to Google login
# Then redirect back to app with new user created
```

### GitHub OAuth Setup

#### 1. GitHub Settings
```
1. Go to https://github.com/settings/developers
2. Click "New OAuth App"
3. Application name: "To-Do Manager MVP"
4. Homepage URL: http://localhost:3000 (development)
5. Authorization callback URL: http://localhost:3001/auth/github/callback
6. For production, update to https://yourdomain.com
7. Copy Client ID and Client Secret
```

#### 2. Add to Environment
```bash
# .env.local (backend)
GITHUB_CLIENT_ID="xxxx"
GITHUB_CLIENT_SECRET="xxxx"
```

#### 3. Test
```bash
# Login with GitHub on http://localhost:3000
# Should redirect to GitHub login
# Then redirect back to app with new user created
```

### OAuth Troubleshooting

#### "Invalid redirect_uri"
- Verify callback URL in OAuth provider settings matches exactly
- Check FRONTEND_URL and API_URL in .env

#### "Client ID/Secret not found"
- Check .env.local has correct values
- Restart backend after updating .env

#### "User creation failed"
- Check database is running: `docker-compose ps`
- Check DATABASE_URL is correct
- Check PostgreSQL logs: `docker-compose logs postgres`

---

## SEED DATA

### Option 1: Manual Seed (Prisma Studio)

```bash
cd apps/backend

# Open Prisma Studio
pnpm prisma:studio

# Navigate to tables and add data manually
# - Create User
# - Create Project (linked to User)
# - Create Task (linked to Project)
```

### Option 2: Seed Script

```bash
# Create seed script
# apps/backend/prisma/seed.ts

import { PrismaClient } from '@prisma/client'
import { faker } from '@faker-js/faker'

const prisma = new PrismaClient()

async function main() {
  // Create test user
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      name: 'Test User',
      googleId: 'google-123'
    }
  })

  // Create test project
  const project = await prisma.project.create({
    data: {
      name: 'Test Project',
      ownerId: user.id
    }
  })

  // Create test tasks
  for (let i = 0; i < 5; i++) {
    await prisma.task.create({
      data: {
        title: `Task ${i + 1}`,
        status: ['TODO', 'IN_PROGRESS', 'DONE'][i % 3],
        priority: ['LOW', 'MEDIUM', 'HIGH'][i % 3],
        projectId: project.id,
        ownerId: user.id,
        dueDate: new Date(Date.now() + (i - 2) * 24 * 60 * 60 * 1000)
      }
    })
  }

  console.log('Seeding completed')
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect())
```

```bash
# Run seed
pnpm prisma:seed
```

### Option 3: SQL Insert

```bash
# Connect to database
docker exec -it INI_ToDoManager-postgres-1 psql -U postgres -d todomanager

# Insert test user
INSERT INTO "User" (id, email, name, "googleId", "createdAt", "updatedAt") 
VALUES ('550e8400-e29b-41d4-a716-446655440000', 'test@example.com', 'Test User', 'google-123', NOW(), NOW());

# Insert test project
INSERT INTO "Project" (id, name, "ownerId", "createdAt", "updatedAt") 
VALUES ('550e8400-e29b-41d4-a716-446655440001', 'Test Project', '550e8400-e29b-41d4-a716-446655440000', NOW(), NOW());

# Insert test task
INSERT INTO "Task" (id, title, status, priority, "projectId", "ownerId", "dueDate", "createdAt", "updatedAt") 
VALUES ('550e8400-e29b-41d4-a716-446655440002', 'Test Task', 'TODO', 'HIGH', '550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440000', NOW() + INTERVAL '1 day', NOW(), NOW());

# Exit
\q
```

---

## TEST COMMANDS

### Run All Tests

```bash
# From root directory
pnpm test

# Expected output:
# PASS  apps/backend/src/auth/auth.service.spec.ts
# PASS  apps/backend/src/project/project.service.spec.ts
# PASS  apps/backend/src/task/task.service.spec.ts
# ...
# Tests:       167 passed, 167 total
# Test Suites: 8 passed, 8 total
```

### Backend Tests

```bash
cd apps/backend

# All backend tests
pnpm test

# Unit tests only
pnpm test --testPathPattern="\.spec\.ts$" --testPathIgnorePatterns="test/"

# Integration tests
pnpm test apps/backend/src/test/auth.spec.ts
pnpm test apps/backend/src/test/project.spec.ts
pnpm test apps/backend/src/test/task.spec.ts
pnpm test apps/backend/src/test/authorization.spec.ts
pnpm test apps/backend/src/test/websocket.spec.ts

# Watch mode
pnpm test --watch

# Coverage report
pnpm test --coverage

# Specific test file
pnpm test auth.spec.ts

# Specific test by name
pnpm test -t "should create project"
```

### Frontend E2E Tests

```bash
cd apps/frontend

# All E2E tests
pnpm test:e2e

# Headed mode (see browser)
pnpm test:e2e --headed

# Debug mode (pause and inspect)
pnpm test:e2e --debug

# Specific test file
pnpm test:e2e tests.spec.ts

# Specific test by name
pnpm test:e2e -g "should load dashboard"

# Report
pnpm test:e2e --reporter=html
# Open playwright-report/index.html
```

### Linting & Type Checking

```bash
# Lint all
pnpm lint

# Type check all
pnpm type-check

# Format code
pnpm format
```

### Test Coverage Report

```bash
cd apps/backend

# Generate coverage
pnpm test --coverage

# View report
open coverage/lcov-report/index.html
```

---

## TROUBLESHOOTING

### Port Already in Use

**Error**: `Error: listen EADDRINUSE :::3001`

**Solution**:
```bash
# Find process on port 3001
lsof -i :3001

# Kill process
kill -9 <PID>

# Or use different port
API_PORT=3002 pnpm backend:dev
```

### Database Connection Failed

**Error**: `error connecting to server: ECONNREFUSED 127.0.0.1:5432`

**Solution**:
```bash
# Verify Docker services running
docker-compose ps

# Start Docker services
docker-compose up -d

# Check PostgreSQL logs
docker-compose logs postgres

# Reset Docker (WARNING: loses data)
docker-compose down -v
docker-compose up -d
```

### Session/Cookie Issues

**Error**: `Session validation failed` or `401 Unauthorized`

**Solution**:
```bash
# Clear browser cookies
# DevTools → Application → Cookies → Delete all

# Verify SESSION_SECRET in .env.local
# Should be at least 32 characters

# Restart backend
# Kill backend process and restart pnpm backend:dev
```

### WebSocket Connection Failed

**Error**: `WebSocket connection to 'ws://localhost:3001' failed`

**Solution**:
```bash
# Verify backend running
curl http://localhost:3001/health

# Check FRONTEND_URL in .env
# Should match your actual frontend URL

# Check browser console for CORS errors
# Restart backend after changes
```

### Environment Variables Not Loading

**Error**: `undefined` values in backend/frontend

**Solution**:
```bash
# Verify .env.local exists
ls apps/backend/.env.local
ls apps/frontend/.env.local

# Restart service (changes don't hot-reload)
# Kill process and restart pnpm dev

# Check syntax
# No spaces around = (DATABASE_URL=... not DATABASE_URL = ...)
```

### OAuth Callback Errors

**Error**: `Invalid state parameter` or `CORS error`

**Solution**:
```bash
# Verify OAuth redirect URIs
# Google Console → http://localhost:3001/auth/google/callback
# GitHub Settings → http://localhost:3001/auth/github/callback

# Verify API_URL and FRONTEND_URL in .env
API_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:3000"

# Verify Client ID and Secret
# Should match values in .env.local

# Restart backend
```

### Prisma Schema Issues

**Error**: `Prisma validation error` or `Migration failed`

**Solution**:
```bash
cd apps/backend

# View pending migrations
pnpm prisma:migrate status

# Create new migration if needed
pnpm prisma:migrate dev --name describe_change

# Reset database (development only)
pnpm prisma:reset

# View schema in Prisma Studio
pnpm prisma:studio
```

### Tests Failing/Timing Out

**Error**: `Test timeout` or `Database error in test`

**Solution**:
```bash
# Ensure fresh database
cd apps/backend
pnpm prisma:reset

# Increase timeout
pnpm test --testTimeout=10000

# Run specific test
pnpm test auth.spec.ts

# View database state during test
pnpm prisma:studio
```

### Frontend Build Errors

**Error**: `Module not found` or `Type error`

**Solution**:
```bash
cd apps/frontend

# Clear cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
pnpm install

# Check TypeScript
pnpm type-check

# Rebuild
pnpm build
```

### Memory Issues / OOM

**Error**: `JavaScript heap out of memory` or crashes

**Solution**:
```bash
# Increase Node memory
NODE_OPTIONS=--max-old-space-size=4096 pnpm backend:dev

# Kill unnecessary processes
# Close browser tabs, other apps

# Restart Docker
docker-compose restart
```

### Network Issues

**Error**: `Cannot GET /` or `Failed to fetch`

**Solution**:
```bash
# Verify all services running
docker-compose ps       # PostgreSQL + Redis
curl http://localhost:3001/health    # Backend
curl http://localhost:3000           # Frontend

# Check firewall
# Windows: Check Windows Firewall
# Mac: System Preferences → Security & Privacy

# Restart all services
docker-compose restart
pnpm backend:dev &
pnpm frontend:dev
```

---

## PRODUCTION DEPLOYMENT

### Pre-Deployment Checklist

- [ ] All tests passing (`pnpm test`)
- [ ] No console errors or warnings
- [ ] Environment variables set (not .local files)
- [ ] Database backed up
- [ ] SSL certificates ready
- [ ] OAuth credentials configured for production domain
- [ ] Monitoring/logging configured
- [ ] Runbook reviewed and team trained

### Production Build

```bash
# Backend
cd apps/backend
pnpm build

# Frontend
cd apps/frontend
pnpm build
```

### Docker Deployment

```bash
# Build Docker images
docker build -f apps/backend/Dockerfile -t todomanager-backend:1.0.0 .
docker build -f apps/frontend/Dockerfile -t todomanager-frontend:1.0.0 .

# Tag for registry
docker tag todomanager-backend:1.0.0 registry.example.com/todomanager-backend:1.0.0
docker tag todomanager-frontend:1.0.0 registry.example.com/todomanager-frontend:1.0.0

# Push to registry
docker push registry.example.com/todomanager-backend:1.0.0
docker push registry.example.com/todomanager-frontend:1.0.0
```

### Health Checks

```bash
# Backend
curl https://api.yourdomain.com/health

# Expected response:
# {"status":"ok","timestamp":"2026-07-23T10:30:00.000Z"}
```

### Monitoring

```bash
# Enable structured logging
NODE_ENV=production pnpm start

# Monitor application metrics
# CPU usage, memory, request latency
# Database connection pool, query performance
# WebSocket connections

# Set up alerts for:
# - API error rate > 1%
# - Response time > 1000ms
# - Database connection pool exhausted
# - Memory usage > 80%
```

### Rollback Procedure

```bash
# If deployment fails:

# 1. Stop current containers
docker-compose stop

# 2. Revert to previous image
docker-compose up -d

# 3. Verify health
curl https://api.yourdomain.com/health

# 4. Restore database if needed
# Contact DBA for database rollback
```

### Production Environment Variables

```bash
# Create .env file (NOT .env.local)
# This should be secured (e.g., AWS Secrets Manager)

NODE_ENV="production"
DATABASE_URL="postgresql://user:pass@prod-db.example.com:5432/todomanager"
SESSION_SECRET="<random-secure-string>"
GOOGLE_CLIENT_ID="<production-client-id>"
GOOGLE_CLIENT_SECRET="<production-client-secret>"
GITHUB_CLIENT_ID="<production-client-id>"
GITHUB_CLIENT_SECRET="<production-client-secret>"
API_URL="https://api.yourdomain.com"
FRONTEND_URL="https://www.yourdomain.com"
WS_NOTIFICATION_INTERVAL=60000
```

---

## QUICK REFERENCE

### Start Everything

```bash
# Terminal 1: Docker services
docker-compose up -d

# Terminal 2: Backend
cd apps/backend
pnpm dev

# Terminal 3: Frontend
cd apps/frontend
pnpm dev

# Open browser
# http://localhost:3000
```

### Status Check

```bash
# Docker
docker-compose ps

# Backend health
curl http://localhost:3001/health

# Frontend
curl http://localhost:3000

# Database
docker exec -it INI_ToDoManager-postgres-1 psql -U postgres -d todomanager -c "SELECT count(*) FROM \"User\";"
```

### Restart Services

```bash
# Stop all
docker-compose stop

# Start all
docker-compose up -d

# Restart backend (if running in terminal, Ctrl+C then pnpm backend:dev)

# Restart frontend (if running in terminal, Ctrl+C then pnpm frontend:dev)
```

### Logs

```bash
# Docker logs
docker-compose logs postgres
docker-compose logs redis

# Backend logs (running in terminal)
# View in same terminal

# Frontend logs (running in terminal)
# View in same terminal

# Browser console
# DevTools → Console tab
```

---

**Contact**: For questions or issues, refer to:
- README_PHASE_10.md - Full documentation
- TROUBLESHOOTING section above
- Project team Slack/email

**Last Updated**: 2026-07-23  
**Status**: Production Ready ✅

