# 9. Deployment Guide — Build, Test, Deploy

**For:** Understanding how to build and deploy the application  
**Prerequisites:** All previous documents  
**Time to Read:** 10 minutes

---

## Development vs. Production

**Development:**
- Hot reload (code changes instant)
- Mock authentication allowed
- Debug logs enabled
- Unoptimized bundle size

**Production:**
- Requires real JWT
- Rate limiting (planned)
- Performance optimized
- Secure defaults

---

## Local Development Workflow

### 1. Initial Setup

```bash
# Clone repository
git clone <repo>
cd INI_ToDoManager_V2

# Install dependencies
pnpm install

# Setup environment
cp .env.example .env
# Edit .env with local values

# Start Docker containers (PostgreSQL, Redis)
docker-compose up -d

# Run database migrations
cd apps/backend
npx prisma migrate dev
cd ../..
```

### 2. Start Development Servers

```bash
# Starts both backend (3001) and frontend (3000)
pnpm dev

# In separate terminals:
pnpm dev:backend
pnpm dev:frontend
```

### 3. Verify Running

```bash
# Backend health check
curl http://localhost:3001/api/health

# Frontend
open http://localhost:3000
```

---

## Build Process

### Full Build

```bash
# Compile all packages
pnpm build

# Output:
# ✔ apps/backend built
# ✔ apps/frontend built
# ✔ packages/shared built
```

**What happens:**
1. TypeScript compiled to JavaScript
2. Prisma client generated
3. Next.js optimized for production
4. Code bundled and minified

### Build Individual Package

```bash
# Backend only
cd apps/backend && pnpm build

# Frontend only
cd apps/frontend && pnpm build

# Shared types only
cd packages/shared && pnpm build
```

---

## Testing Before Deployment

### Step 1: Type Check

```bash
# Verify TypeScript (no runtime errors)
pnpm check

# Should complete without errors
```

### Step 2: Unit & Integration Tests

```bash
# Run all tests
pnpm test

# Expected output:
# Test Suites: 4 passed
# Tests:       167 passed (claimed in docs)
```

### Step 3: E2E Tests

```bash
# Run end-to-end tests (browser automation)
pnpm test:e2e

# Tests complete user journeys in real browser
```

### Step 4: Build Verification

```bash
# Verify build succeeds
pnpm build

# No errors should appear
```

### Checklist Before Deployment

```
□ pnpm build succeeds (no TypeScript errors)
□ pnpm test passes (all unit tests passing)
□ pnpm test:e2e passes (all E2E tests passing)
□ No console errors in browser (DevTools)
□ Manual feature testing complete
□ No uncommitted changes (git status clean)
```

---

## Environment Configuration

### Backend Environment Variables

**File:** `apps/backend/.env` (don't commit!)

```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/todomanager"

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"

# JWT Secret (random string, different per environment)
JWT_SECRET="your-secret-key-here"

# Server Port
PORT=3001

# Environment
NODE_ENV=development
```

### Frontend Environment Variables

**File:** `apps/frontend/.env.local` (don't commit!)

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Production Environment Variables

**Backend:**
```env
DATABASE_URL="postgresql://user:pass@production-db.example.com/todomanager"
FRONTEND_URL="https://app.example.com"
JWT_SECRET="<random-long-string>"
PORT=3001
NODE_ENV=production
```

**Frontend:**
```env
NEXT_PUBLIC_API_URL=https://api.example.com/api
```

---

## Database Migrations in Production

### Before Deploying

```bash
# Test migrations on staging
npx prisma migrate deploy --preview-feature

# If successful, proceed to production
```

### During Deployment

```bash
# Apply pending migrations
npx prisma migrate deploy

# Verify schema matches
npx prisma db pull  # Compare actual DB with schema.prisma
```

---

## Docker Deployment

### Build Docker Images

**Backend:**
```dockerfile
# apps/backend/Dockerfile (example)
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

COPY . .

RUN pnpm build

EXPOSE 3001

CMD ["pnpm", "start:prod"]
```

**Frontend:**
```dockerfile
# apps/frontend/Dockerfile (example)
FROM node:18-alpine AS builder

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

COPY . .

RUN pnpm build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/.next ./.next
COPY --from=builder /app/package.json ./

RUN npm install -g pnpm
RUN pnpm install --prod

EXPOSE 3000

CMD ["pnpm", "start"]
```

### Build and Run

```bash
# Build image
docker build -t todomanager-backend apps/backend/

# Run container
docker run -p 3001:3001 -e DATABASE_URL="..." todomanager-backend
```

---

## Production Deployment Checklist

```
Pre-Deployment
□ All tests passing
□ All code reviewed
□ Security review complete
□ Performance baseline established
□ Backup database before migration

Deployment
□ Apply database migrations
□ Deploy backend to production
□ Deploy frontend to production
□ Verify SSL certificates
□ Enable monitoring and logging
□ Configure rate limiting
□ Test production environment

Post-Deployment
□ Monitor error logs
□ Check performance metrics
□ Test critical user flows
□ Verify WebSocket connections
□ Confirm email notifications working
□ Have rollback procedure ready
```

---

## Rollback Procedure

### If Deployment Fails

```bash
# 1. Stop new deployment
docker stop <new-container>

# 2. Restart previous version
docker start <previous-container>

# 3. Verify working
curl https://api.example.com/api/health

# 4. Check logs
docker logs <container-id>

# 5. Investigate issue
# Fix, test, deploy again
```

### Database Rollback

```bash
# If migration failed

# 1. Identify problematic migration
npx prisma migrate status

# 2. Resolve (rollback)
npx prisma migrate resolve --rolled-back "20240115000001_add_field"

# 3. Fix migration file
# Edit migration SQL

# 4. Try again
npx prisma migrate deploy
```

---

## Performance Optimization

### Frontend Build Size

```bash
# Analyze bundle size
pnpm build:analyze

# Recommendations:
# - Remove unused dependencies
# - Code splitting for routes
# - Image optimization
```

### Backend Performance

```bash
# Check response times
curl -i http://localhost:3001/api/tasks

# Benchmark search
curl "http://localhost:3001/api/search/tasks?q=design"

# Should return <300ms
```

---

## Monitoring & Logging

### Backend Logs

```bash
# Check container logs
docker logs -f backend-container

# Look for:
# - ERROR (critical issues)
# - WARN (potential problems)
# - INFO (normal operation)
```

### Database Monitoring

```bash
# Connect to PostgreSQL
psql postgresql://user:pass@localhost:5432/todomanager

# Check query performance
EXPLAIN ANALYZE SELECT * FROM "Task" WHERE "userId" = 'user-123';

# Check indices
\d "Task"
```

---

## Deployment Stages

### Stage 1: Local Development
- Feature developed
- Tests written and passing
- Code committed

### Stage 2: Staging Environment
- Deploy to staging
- Run full test suite
- Manual testing
- Performance verification

### Stage 3: Production
- Deploy to production
- Monitor logs and metrics
- Gradual user rollout (if possible)
- Collect user feedback

---

## CI/CD Pipeline (Future)

**Recommended automation:**

```yaml
# .github/workflows/deploy.yml
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: pnpm install
      - run: pnpm build
      - run: pnpm test
      - run: pnpm test:e2e
  
  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - run: pnpm install
      - run: pnpm build
      - run: deploy-to-production.sh
```

---

## Common Deployment Issues

### Issue 1: Connection Refused

**Cause:** Backend/database not running

```bash
# Check services
docker ps

# If not running:
docker-compose up -d
```

### Issue 2: CORS Error

**Cause:** FRONTEND_URL not configured

```
Access to XMLHttpRequest at 'http://localhost:3001/api/tasks'
from origin 'http://localhost:3000' has been blocked by CORS policy
```

**Fix:**
```env
FRONTEND_URL=http://localhost:3000
```

### Issue 3: WebSocket Connection Failed

**Cause:** WebSocket endpoint not accessible

```bash
# Verify Socket.IO running
curl http://localhost:3001/socket.io/

# Should return Socket.IO response
```

### Issue 4: Database Migration Stuck

**Cause:** Migration partially applied

```bash
# Check migration status
npx prisma migrate status

# Resolve manually
npx prisma db execute --stdin < fix.sql
```

---

## Next Steps

- **10_DEBUGGING_GUIDE.md** — Troubleshoot issues
- **11_FAQ.md** — Common questions
