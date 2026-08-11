# 11. FAQ — Frequently Asked Questions

**For:** Quick answers to common questions  
**Time to Read:** 10 minutes

---

## Getting Started

### Q: How do I get the project running locally?

**A:**
```bash
# 1. Install dependencies
pnpm install

# 2. Start Docker containers
docker-compose up -d

# 3. Run migrations
cd apps/backend && npx prisma migrate dev && cd ../..

# 4. Start development servers
pnpm dev

# 5. Open http://localhost:3000
```

### Q: What's the password for the database?

**A:** Check `docker-compose.yml`:
```yaml
postgres:
  environment:
    POSTGRES_PASSWORD: postgres  # Default password
```

Then use: `postgresql://postgres:postgres@localhost:5432/todomanager`

### Q: Why am I getting "Cannot find module"?

**A:** Run: `pnpm install`

If still fails:
```bash
rm -rf node_modules
pnpm install
```

---

## Architecture Questions

### Q: Why are there two `package.json` files?

**A:** Monorepo structure:
- Root `package.json`: Shared dependencies
- `apps/backend/package.json`: Backend-specific
- `apps/frontend/package.json`: Frontend-specific
- `packages/shared/package.json`: Shared types

Each package is independent but shares root modules.

### Q: What's the difference between backend and frontend?

**A:**
| Aspect | Backend | Frontend |
|--------|---------|----------|
| **Language** | NestJS + TypeScript | React + Next.js |
| **Port** | 3001 | 3000 |
| **Runs** | Node.js server | Browser (JavaScript) |
| **Communicates with** | Database | Backend API |
| **Purpose** | Business logic, database | User interface |

### Q: Why use a separate shared package?

**A:** Shared types ensure frontend and backend agree on data structure:
```typescript
// Backend and frontend import same types
import { Task, Project } from '@ini-todomanager/shared';

// Prevents:
// - Frontend sends wrong data format
// - Backend expects different fields
// - API contract mismatches
```

### Q: What does multi-tenancy mean?

**A:** One application serves multiple users with data isolation:
```typescript
// User A can only see User A's tasks
// User B can only see User B's tasks
// Enforced at database query level (userId filter)
```

---

## Database Questions

### Q: How do I add a new database column?

**A:**
```bash
# 1. Edit apps/backend/prisma/schema.prisma
# Add new field to model

# 2. Generate migration
cd apps/backend
npx prisma migrate dev --name add_new_field

# 3. Migration auto-applied
# Schema and database updated
```

### Q: Can I modify data directly in database?

**A:** Technically yes, but avoid:
```bash
# Direct SQL (risky!)
psql postgresql://localhost:5432/todomanager
UPDATE "Task" SET title = 'New title' WHERE id = 'task-1';

# Better: Use API or service
```

### Q: What's "soft delete" and why use it?

**A:** Don't remove data, just mark as deleted:
```typescript
// Soft delete:
await prisma.task.update({
  where: { id },
  data: { deletedAt: new Date() }
});

// Benefits:
// ✅ Recovery (restore by clearing deletedAt)
// ✅ Audit trail (know when deleted)
// ✅ No data loss
// ✅ No foreign key violations
```

### Q: How do I recover deleted data?

**A:**
```typescript
// Delete:
UPDATE "Task" SET "deletedAt" = now() WHERE id = 'task-1';

// Restore:
UPDATE "Task" SET "deletedAt" = NULL WHERE id = 'task-1';
```

---

## Authentication Questions

### Q: How does JWT authentication work?

**A:** Simple three-step process:

1. **Login**: User sends credentials → Backend issues JWT token
2. **Request**: User sends token with every request (Authorization header)
3. **Verify**: Backend verifies token signature → Grants access

Token proves user is who they claim to be.

### Q: Why not use OAuth like Google/GitHub?

**A:** OAuth is documented but not implemented yet.
- Current: JWT (simple, stateless)
- Future: OAuth 2.0 support (planned Phase 12+)

### Q: How long does JWT token last?

**A:** 24 hours from issue time.
- Expires automatically
- Session never times out (limitation to fix Phase 12)

### Q: I'm getting 401 errors. What's wrong?

**A:** Common causes:

```typescript
// 1. No token sent
const response = await fetch('/api/tasks');
// Wrong!

// 2. Token expired
localStorage.getItem('jwt')  // Check if exists

// 3. Wrong format
headers: { 'Authorization': 'eyJ...' }  // Wrong
headers: { 'Authorization': 'Bearer eyJ...' }  // Right

// 4. Token invalid (tampered with)
// Re-login to get new token
```

---

## API Questions

### Q: What's the API response format?

**A:** Standard REST:
```json
// Success
200 OK
{
  "id": "task-123",
  "title": "Design API",
  "status": "PENDING"
}

// Error
400 Bad Request
{
  "statusCode": 400,
  "message": "Title is required"
}
```

### Q: How do I create a task?

**A:**
```typescript
const response = await fetch('http://localhost:3001/api/tasks', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    title: 'New task',
    projectId: 'proj-123',
    priority: 'HIGH'
  })
});
```

### Q: Can I update only the title, not priority?

**A:** Yes, PATCH endpoints accept partial updates:
```typescript
// Only update title
await fetch(`/api/tasks/${id}`, {
  method: 'PATCH',
  body: JSON.stringify({ title: 'Updated title' })
});
```

### Q: What's the difference between PUT and PATCH?

**A:**
- **PUT**: Replace entire resource (must provide all fields)
- **PATCH**: Update partial resource (only changed fields)

Our API uses PATCH.

---

## Frontend Questions

### Q: How do I trigger an API call?

**A:** Use React Query hook:
```typescript
const { mutate: createTask } = useMutation(
  (data) => apiCall('/tasks', { method: 'POST', body: JSON.stringify(data) })
);

// Call it
createTask({ title: 'New task', projectId: 'proj-1' });
```

### Q: How do WebSocket notifications work?

**A:** Real-time sync:
```typescript
const socket = io('http://localhost:3001');

// Connect and authenticate
socket.emit('authenticate', userId);

// Listen for notifications
socket.on('notification', (notification) => {
  console.log('New notification:', notification);
});
```

### Q: How do I style components?

**A:** Use TailwindCSS utility classes:
```typescript
<div className="p-4 bg-white border rounded shadow hover:shadow-lg">
  <h3 className="text-lg font-bold">Title</h3>
</div>
```

No custom CSS needed.

### Q: How do I prevent form submission errors?

**A:** Use React Query's error handling:
```typescript
const { mutate, isError, error } = useMutation(...);

if (isError) {
  return <div className="text-red-500">{error.message}</div>;
}
```

---

## Testing Questions

### Q: How do I run tests?

**A:**
```bash
# All tests
pnpm test

# Watch mode
pnpm test --watch

# Coverage
pnpm test --coverage

# E2E
pnpm test:e2e
```

### Q: How do I write a test?

**A:** Follow AAA pattern (Arrange, Act, Assert):
```typescript
it('should create task', async () => {
  // ARRANGE
  const userId = 'user-123';
  const dto = { title: 'Test', projectId: 'proj-1' };

  // ACT
  const result = await service.createTask(userId, dto);

  // ASSERT
  expect(result.id).toBeDefined();
  expect(result.status).toBe('PENDING');
});
```

### Q: Do I need to test every function?

**A:** No, test:
- ✅ Public methods (what users call)
- ✅ Business logic (validation, transitions)
- ✅ Error cases (permissions, invalid data)

Don't test:
- ❌ Prisma directly (Prisma team tests it)
- ❌ Library code (use as-is)

---

## Deployment Questions

### Q: How do I build for production?

**A:**
```bash
pnpm build

# Creates optimized, minified output
# Ready to deploy
```

### Q: Where do I deploy?

**A:** Options:
- **Heroku**: `git push heroku main`
- **AWS EC2**: SSH and run application
- **Docker Hub**: Push image to registry
- **GitHub Pages**: Frontend only (static)

### Q: What environment variables do I need?

**A:** Backend:
```env
DATABASE_URL=postgresql://...
FRONTEND_URL=https://app.example.com
JWT_SECRET=<random-long-string>
NODE_ENV=production
```

Frontend:
```env
NEXT_PUBLIC_API_URL=https://api.example.com/api
```

### Q: How do I rollback if deployment fails?

**A:**
```bash
# Stop new version
docker stop new-backend

# Restart previous
docker start previous-backend

# Verify working
curl https://api.example.com/health
```

---

## Performance Questions

### Q: Why are tasks loading slowly?

**A:** Possible causes:
1. Database indices missing → Add indices
2. Pagination not working → Check limit
3. N+1 queries → Use include/select
4. Network latency → Use CDN

**Check:**
```bash
# Response time
time curl http://localhost:3001/api/tasks
# Should be <300ms
```

### Q: How can I speed up the application?

**A:** Optimizations:
1. Add database indices
2. Implement caching (Redis)
3. Lazy load frontend routes
4. Compress responses (gzip)
5. Use CDN for static assets

---

## Troubleshooting Questions

### Q: My changes aren't showing up. What's wrong?

**A:** Try these:
```bash
# 1. Clear cache
rm -rf .next dist node_modules

# 2. Reinstall
pnpm install

# 3. Rebuild
pnpm build

# 4. Restart dev server
pnpm dev

# 5. Clear browser cache
# DevTools → Application → Clear storage
```

### Q: I see "Cannot find module" errors

**A:** Step through:
```bash
# 1. Verify file exists
ls apps/backend/src/auth/jwt.guard.ts

# 2. Check tsconfig paths
cat apps/backend/tsconfig.json | grep -A5 paths

# 3. Rebuild TypeScript
pnpm build

# 4. Clear cache
rm -rf dist .next node_modules/.vite
```

### Q: WebSocket notifications not working

**A:** Debug:
```bash
# 1. Check backend running
curl http://localhost:3001

# 2. Check browser connects
# DevTools → Network → WS filter
# Should see connection to socket.io

# 3. Check Authentication
# Browser console: localStorage.getItem('jwt')

# 4. Check emissions
# Backend logs should show user authenticated
```

---

## Feature Questions

### Q: How do I add a new API endpoint?

**A:**
```typescript
// 1. Add to controller
@Post('endpoint')
@UseGuards(JwtGuard)
async newEndpoint(@Req() req, @Body() dto) {
  return this.service.newMethod(req.user.id, dto);
}

// 2. Add to service
async newMethod(userId: string, dto) {
  // Business logic
}

// 3. Add test
it('should call new endpoint', async () => {
  // Test
});
```

### Q: How do I modify the database schema?

**A:**
```bash
# 1. Edit schema.prisma
# Add/modify model

# 2. Generate migration
npx prisma migrate dev --name describe_change

# 3. Migration auto-applied

# 4. Restart app
pnpm dev
```

### Q: How do I add authentication for Google/GitHub?

**A:** Planned for Phase 12+. Currently not implemented.

---

## When All Else Fails

### Restart Everything

```bash
# Stop everything
docker-compose down
pkill node

# Remove caches
rm -rf node_modules dist .next

# Fresh start
pnpm install
docker-compose up -d
cd apps/backend && npx prisma migrate dev && cd ../..
pnpm dev
```

### Check Prerequisites

- ✅ Node.js 18+ installed
- ✅ Docker installed and running
- ✅ Port 3000, 3001, 5432 available
- ✅ `.env` file configured
- ✅ `pnpm` installed globally

### Read Documentation

- 01_PROJECT_OVERVIEW.md
- 05_BACKEND_WALKTHROUGH.md
- 06_FRONTEND_WALKTHROUGH.md
- 07_DATABASE_GUIDE.md
- 10_DEBUGGING_GUIDE.md

---

## Getting Help

### Ask on Team Channel

Include:
1. Error message (exact text)
2. Steps to reproduce
3. What you've tried
4. Screenshot/logs if possible

### Check Documentation

Search for your issue in:
- This FAQ
- Debugging Guide
- Relevant walkthrough doc

### File an Issue

If it's a bug:
```markdown
**Description**: What's broken
**Reproduction**: Steps to reproduce
**Expected**: What should happen
**Actual**: What actually happens
**Environment**: OS, Node version, etc.
```

---

## Final Checklist for New Developer

- [ ] Project running locally (`pnpm dev`)
- [ ] Can view app at http://localhost:3000
- [ ] Can create a task
- [ ] Can update task status
- [ ] Can see real-time notification
- [ ] Tests passing (`pnpm test`)
- [ ] Build succeeds (`pnpm build`)
- [ ] Read 01_PROJECT_OVERVIEW.md
- [ ] Read 05_BACKEND_WALKTHROUGH.md
- [ ] Read 06_FRONTEND_WALKTHROUGH.md

---

**Welcome to the team! 🚀**
