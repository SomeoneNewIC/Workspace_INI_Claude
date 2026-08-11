# 10. Debugging Guide — Troubleshoot Issues

**For:** Solving problems when things break  
**Time to Read:** 10 minutes

---

## General Debugging Process

1. **Identify the problem** — What's not working?
2. **Reproduce consistently** — Can you do it again?
3. **Check logs** — What does the error say?
4. **Narrow scope** — Frontend, backend, database, or network?
5. **Test hypothesis** — Fix and verify

---

## Frontend Debugging

### Issue: "Cannot POST /api/tasks 401 Unauthorized"

**Cause:** JWT token missing or invalid

**Debug:**
```javascript
// In browser console
localStorage.getItem('jwt')  // Check if token exists
// Should output: "eyJhbGciOiJ..."

// If missing:
localStorage.setItem('jwt', 'test-token')  // Dev mode only

// Refresh page and try again
```

### Issue: Task form not submitting

**Cause:** Validation error or network issue

**Debug:**
```javascript
// Check browser console (DevTools → Console tab)
// Look for red error messages

// Check Network tab
// POST /api/tasks should show 200 or error code
// Click on request, view Response to see server error

// Example error response:
{
  "statusCode": 409,
  "message": "Project not found or not yours"
}
```

### Issue: WebSocket notifications not appearing

**Cause:** Socket.IO connection not established

**Debug:**
```javascript
// In browser console
// WebSocket tab in DevTools
// Should see connection to ws://localhost:3001/socket.io

// If missing:
// 1. Check backend is running
// 2. Check CORS configured correctly
// 3. Check browser console for errors
```

### Issue: Styling broken (elements not styled)

**Cause:** TailwindCSS not compiled

```bash
# Check build output
pnpm build

# If errors, check tailwind.config.js
# Ensure all template files scanned:
# - src/**/*.{tsx,ts}
# - src/pages/**/*.{tsx,ts}

# Rebuild
pnpm dev  # Hot reload
```

---

## Backend Debugging

### Issue: "Cannot find module '@prisma/client'"

**Cause:** Prisma not generated

```bash
# Generate Prisma client
cd apps/backend
npx prisma generate

# Or with database creation:
npx prisma migrate dev
```

### Issue: "Connection refused localhost:5432"

**Cause:** PostgreSQL not running

```bash
# Check running containers
docker ps

# Should show postgres container

# If not running:
docker-compose up -d

# Verify connection
psql $DATABASE_URL -c "SELECT 1"
```

### Issue: "Cannot read property 'id' of undefined"

**Cause:** JWT not being extracted

**Debug:**
```typescript
// In controller
@Get()
@UseGuards(JwtGuard)
async listTasks(@Req() req) {
  console.log('req.user:', req.user);  // Should show { id: 'user-123' }
  console.log('req.headers:', req.headers);  // Check Authorization header
  
  if (!req.user) {
    throw new UnauthorizedException('No user');
  }
  
  return this.taskService.listTasks(req.user.id);
}
```

### Issue: Test fails with "Timeout"

**Cause:** Async operation not completing

```typescript
// WRONG: Forgot to await
it('should create task', async () => {
  const result = service.createTask(userId, dto);  // Missing await
  expect(result).toBeDefined();
});

// RIGHT
it('should create task', async () => {
  const result = await service.createTask(userId, dto);
  expect(result).toBeDefined();
});
```

### Issue: Status transition invalid but shouldn't be

**Debug:**
```typescript
// Check isValidStatusTransition method
private isValidStatusTransition(from: string, to: string): boolean {
  const validTransitions: Record<string, string[]> = {
    'PENDING': ['IN_PROGRESS'],
    'IN_PROGRESS': ['COMPLETED', 'PENDING'],
    'COMPLETED': ['IN_PROGRESS']
  };
  
  console.log(`Transition from ${from} to ${to}:`, validTransitions[from]?.includes(to));
  
  return validTransitions[from]?.includes(to) ?? false;
}
```

---

## Database Debugging

### Issue: Database query slow

**Cause:** Missing index

```bash
# Connect to database
psql $DATABASE_URL

# Check indices
\d "Task"  # Lists table and indices

# Should see:
# "idx_Task_userId" btree (userId)
# "idx_Task_userId_status" btree (userId, status)

# If missing, create:
CREATE INDEX "idx_Task_userId" ON "Task" ("userId");
```

### Issue: Migration fails

**Cause:** Invalid migration SQL

```bash
# Check migration status
npx prisma migrate status

# Shows which migrations pending or failed

# Resolve manually:
npx prisma migrate resolve --rolled-back "20240115000001_add_field"

# Then fix schema.prisma and try again
npx prisma migrate dev
```

### Issue: Data appears deleted but still in database

**Cause:** Soft delete—data marked as deleted, not removed

```sql
-- Check if deletedAt is set
SELECT * FROM "Task" WHERE id = 'task-1';
-- Shows deletedAt: '2024-01-15T10:30:00Z'

-- To restore:
UPDATE "Task" SET "deletedAt" = NULL WHERE id = 'task-1';
```

---

## Network Debugging

### Issue: CORS error

```
Access to XMLHttpRequest at 'http://localhost:3001/api/tasks'
from origin 'http://localhost:3000' blocked by CORS policy
```

**Cause:** CORS not configured

**Debug:**
```bash
# Check .env
echo $FRONTEND_URL

# Should match frontend origin

# Restart backend
npm stop backend
npm start backend
```

### Issue: Connection timeout

**Cause:** Backend not accessible

```bash
# Check backend running
curl http://localhost:3001/api/health

# Should return 200 with response

# If fails:
docker ps  # Check if container running
docker logs backend  # Check logs

# Restart
docker restart backend
```

### Issue: WebSocket disconnects repeatedly

**Cause:** Network instability or reconnection logic

```typescript
// In frontend
const socket = io('http://localhost:3001', {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});

socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
```

---

## Monorepo Debugging

### Issue: "Cannot find module 'shared-types'"

**Cause:** Monorepo paths not configured

```bash
# Verify pnpm-workspace.yaml includes packages
cat pnpm-workspace.yaml

# Should list:
# - apps/*
# - packages/*

# Rebuild workspace
pnpm install

# Clear caches
rm -rf node_modules/.pnpm
pnpm install
```

### Issue: TypeScript error "Cannot find module"

**Cause:** tsconfig paths not set

```json
// apps/backend/tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@ini-todomanager/shared": ["../../packages/shared/src"]
    }
  }
}
```

---

## Debugging Tools

### Backend Debugging

```bash
# Run with verbose logging
NODE_DEBUG=* pnpm start

# Attach debugger
node --inspect apps/backend/dist/main.js

# Then open chrome://inspect in Chrome
```

### Frontend Debugging

**Chrome DevTools:**
- Console (errors and logs)
- Network (HTTP requests)
- Application (localStorage, cookies)
- Performance (slow operations)
- Elements (DOM inspection)

**Playwright Debugging:**
```bash
# Debug E2E test step-by-step
npx playwright codegen http://localhost:3000
# Records your actions

# Run with inspector
npx playwright test --debug
```

---

## Common Error Messages

| Error | Cause | Fix |
|-------|-------|-----|
| 401 Unauthorized | Invalid/missing JWT | Check localStorage, add Authorization header |
| 403 Forbidden | Task not owned by user | Verify userId matches |
| 404 Not Found | Resource doesn't exist | Check ID is correct |
| 409 Conflict | Invalid status transition | Check allowed transitions |
| 500 Internal Server Error | Backend crashed | Check logs: `docker logs backend` |
| ECONNREFUSED | Service not running | `docker-compose up -d` |
| CORS blocked | CORS not configured | Check FRONTEND_URL environment |

---

## Log Analysis

### Backend Logs

```bash
# Follow logs in real-time
docker logs -f backend --tail=100

# Look for patterns:
# - ERROR: Critical issues
# - WARN: Potential problems
# - INFO: Normal operation

# Example:
# [NestFactory] Starting NestApplication
# [InstanceLoader] ProjectModule dependencies initialized
# [RoutesResolver] ProjectController {/api/projects}: true
# [Cluster] Server listening on port 3001
```

### Database Logs

```bash
# PostgreSQL logs
docker logs postgres

# Look for query performance warnings
# "duration: 100.123 ms  statement: SELECT ..."

# Slow queries (>100ms) indicate missing indices
```

---

## Performance Debugging

### Slow API Response

```bash
# Measure response time
time curl http://localhost:3001/api/tasks

# real	0m0.250s  ← Should be <300ms

# If slow:
# 1. Check database indices
# 2. Check pagination (limit 50)
# 3. Profile with DevTools
```

### Memory Leak

```bash
# Check process memory
ps aux | grep node

# If grows over time, possible leak

# Use debugger:
node --inspect apps/backend/dist/main.js

# Open chrome://inspect
# Take heap snapshots
# Compare over time
```

---

## Debugging Checklist

When something breaks:

```
□ Restart containers (docker-compose restart)
□ Check logs (docker logs, console)
□ Verify environment variables
□ Check network connectivity
□ Rebuild application (pnpm build)
□ Clear caches (rm -rf dist, .next, node_modules)
□ Check database connection
□ Verify JWT present and valid
□ Run tests (pnpm test)
□ Try in incognito mode (browser cache)
```

---

## Getting Help

### Ask These Questions

1. **What's the error message?** (exact text)
2. **What were you doing?** (steps to reproduce)
3. **What did you expect?** (intended behavior)
4. **What actually happened?** (actual behavior)
5. **What have you tried?** (debugging steps taken)

### Where to Look

- **Browser console** (DevTools → Console)
- **Network tab** (DevTools → Network)
- **Backend logs** (`docker logs backend`)
- **Database logs** (`docker logs postgres`)
- **Application logs** (check for .log files)

---

## Next Steps

- **11_FAQ.md** — Frequently asked questions
