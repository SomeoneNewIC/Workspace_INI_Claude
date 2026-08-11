# 1. Project Overview — INI ToDoManager V2

**For:** New engineers onboarding to the project  
**Prerequisites:** TypeScript, Node.js, React basics  
**Time to Read:** 15 minutes

---

## What Is INI ToDoManager V2?

A full-stack task management application that lets users organize projects and tasks in real-time across devices.

**Real-world use case:**
- Alice creates a project called "Product Launch"
- She adds 10 tasks: design mockups, implement backend, test features, etc.
- She marks a task as "in progress" on her laptop
- The same task instantly updates on her phone (WebSocket, <100ms)
- She can search "design" and find tasks matching that keyword
- When a task is due soon, she gets a real-time notification

**Why real-time matters:**
- Competitors use polling (refresh every 30 seconds)
- We use WebSockets (sync <100ms)
- User sees updates instantly, feels responsive

---

## Core Features (What Users Do)

### 1. Authentication
- User logs in with JWT (session token)
- Token sent with every request
- Backend verifies token, extracts userId
- All data filtered by userId (see only your own data)

### 2. Project Management
- Create a project (e.g., "Q4 Roadmap")
- View all your projects
- Edit project name, description, color
- Delete project (soft delete—recoverable)

### 3. Task Management
- Create task in a project (e.g., "Design dashboard")
- Task has: title, description, priority (HIGH/MEDIUM/LOW), status (PENDING/IN_PROGRESS/COMPLETED), due date
- Update task (change title, priority, status, due date)
- Delete task (soft delete—recoverable)
- Status workflow enforced: PENDING → IN_PROGRESS → COMPLETED (can't skip steps)

### 4. Search & Filtering
- Search by task title or description (full-text search)
- Filter by status (show pending tasks only)
- Filter by priority (show high priority only)
- Combine filters (pending + high priority)

### 5. Real-Time Notifications
- When a task becomes overdue, get WebSocket notification
- When a task is due soon, get notification
- Notification appears instantly (<100ms)
- Notification is only for you (other users don't see it)

---

## Technology Stack at a Glance

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | Next.js 15 + React 19 | SSR + component framework |
| **Frontend Styling** | TailwindCSS | Rapid styling without custom CSS |
| **Frontend State** | React Query | Server state caching, synchronization |
| **Frontend Real-Time** | Socket.IO Client | WebSocket communication |
| **Backend** | NestJS | MVC framework, dependency injection |
| **Backend Language** | TypeScript | Type safety, compile-time error checking |
| **Database** | PostgreSQL 16 | Relational data, powerful queries |
| **ORM** | Prisma | Type-safe database access |
| **Real-Time** | Socket.IO Server | WebSocket server, per-user rooms |
| **Pub/Sub** | Redis | Message broadcasting for multi-instance |
| **Dev Environment** | Docker | Consistent dev/prod environment |
| **Package Manager** | pnpm | Fast, monorepo-friendly |

---

## Project Structure (High-Level)

```
INI_ToDoManager_V2/
├── .git/                           # Git repository (root only)
├── pnpm-workspace.yaml             # Monorepo configuration
├── package.json                    # Root package file
│
├── apps/
│   ├── backend/                    # NestJS backend (port 3001)
│   │   ├── src/
│   │   │   ├── auth/               # JWT authentication
│   │   │   ├── project/            # Project CRUD
│   │   │   ├── task/               # Task CRUD + workflow
│   │   │   ├── notification/       # WebSocket notifications
│   │   │   ├── search/             # Search/filtering
│   │   │   ├── main.ts             # Entry point
│   │   │   └── app.module.ts       # Root module
│   │   ├── prisma/
│   │   │   ├── schema.prisma       # Database schema
│   │   │   └── migrations/         # Schema versions
│   │   └── package.json
│   │
│   └── frontend/                   # Next.js frontend (port 3000)
│       ├── src/
│       │   ├── components/         # React components
│       │   ├── pages/              # Next.js routes
│       │   ├── hooks/              # React hooks
│       │   ├── services/           # API client
│       │   └── app.tsx             # Root component
│       └── package.json
│
├── packages/
│   └── shared/                     # Shared TypeScript types
│       ├── src/
│       │   ├── types.ts            # Shared interfaces
│       │   └── constants.ts        # Shared constants
│       └── package.json
│
├── docs/
│   ├── HANDOVER/                   # This folder (onboarding docs)
│   ├── REVIEW_PACKAGE/             # External audit package
│   └── PHASES/                     # Phase documentation
│
└── docker-compose.yml              # Docker containers (PostgreSQL, Redis)
```

---

## Development Workflow

### Starting Development

```bash
# 1. Install dependencies
pnpm install

# 2. Start Docker containers (PostgreSQL, Redis)
docker-compose up -d

# 3. Run database migrations
cd apps/backend && npx prisma migrate dev

# 4. Start both backend and frontend
pnpm dev              # Runs both simultaneously in dev mode
```

Backend runs on `http://localhost:3001`  
Frontend runs on `http://localhost:3000`

### Making Changes

```bash
# Edit code in apps/backend or apps/frontend

# Build everything
pnpm build

# Run tests
pnpm test

# Format code
pnpm format
```

---

## Key Architectural Patterns

### Pattern 1: Multi-Tenancy via UserId
Every database query filters by `userId`. This ensures users only see their own data.

```typescript
// Example: Get user's tasks
const tasks = await prisma.task.findMany({
  where: {
    userId: authenticatedUserId,  // MANDATORY filter
    deletedAt: null               // Exclude soft-deleted
  }
});
```

### Pattern 2: Service Layer
Controllers handle HTTP, Services handle business logic.

```
HTTP Request
    ↓
Controller (receives request, extracts userId)
    ↓
Service (validates ownership, business logic, database)
    ↓
Prisma (executes SQL)
    ↓
Response back up
```

### Pattern 3: Soft Deletes
Deleted resources are marked with `deletedAt` timestamp, not actually removed.

```typescript
// Delete a task
await prisma.task.update({
  where: { id: taskId },
  data: { deletedAt: new Date() }
});

// Task still exists in database, but queries exclude it
// Can recover by clearing deletedAt: null
```

### Pattern 4: Status Workflow Validation
Task status transitions are validated before allowing update.

```typescript
// Valid transitions:
PENDING → IN_PROGRESS ✓
IN_PROGRESS → COMPLETED ✓
IN_PROGRESS → PENDING ✓
COMPLETED → IN_PROGRESS ✓

// Invalid transitions:
PENDING → COMPLETED ✗ (must go through IN_PROGRESS first)
COMPLETED → PENDING ✗ (must go through IN_PROGRESS)
```

### Pattern 5: Real-Time via WebSocket
Socket.IO maintains per-user connections and broadcasts notifications only to authenticated user's sockets.

```typescript
// User connects: Socket.IO adds their socket to userSockets Map
// Notification created: Gateway emits only to that user's sockets
// Zero cross-user data leakage
```

---

## Important Concepts

### JWT Authentication
- Token: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
- Contains: userId (subject), issued time, expiration
- Sent with requests: `Authorization: Bearer <token>`
- Verified by JwtGuard before controller runs

### Multi-Tenancy
- Each user is isolated (userId enforced on all queries)
- User A's tasks never visible to User B
- Enforcement: Database queries + userId validation

### Soft Delete
- Deleted records kept in database
- Marked with `deletedAt` timestamp
- Queries exclude by `deletedAt: null` filter
- Recoverable (clear timestamp to restore)

### Task Status Workflow
- Three states: PENDING (todo), IN_PROGRESS (doing), COMPLETED (done)
- Enforced transitions: PENDING→IN_PROGRESS, IN_PROGRESS→COMPLETED, etc.
- Invalid transitions rejected: PENDING cannot jump to COMPLETED

### WebSocket Notifications
- Real-time delivery: <100ms
- Per-user isolation: User A only receives User A's notifications
- Automatic reconnection: Socket.IO handles network interruptions

---

## File Navigation Quick Reference

| Need to understand? | Start here |
|-------------------|-----------|
| How JWT works | `apps/backend/src/auth/jwt.guard.ts` |
| How tasks are created | `apps/backend/src/task/task.service.ts` |
| How status workflow enforced | `apps/backend/src/task/task.service.ts` (isValidStatusTransition) |
| Database schema | `apps/backend/prisma/schema.prisma` |
| How notifications sent | `apps/backend/src/notification/notification.gateway.ts` |
| Frontend dashboard | `apps/frontend/src/pages/dashboard.tsx` |
| API types (shared) | `packages/shared/src/types.ts` |
| Environment setup | `docker-compose.yml` + `.env.example` |

---

## Common Mistakes (Avoid These)

❌ **Mistake 1: Forgetting userId filter**
```typescript
// WRONG: Gets all tasks (multi-user leak!)
const tasks = await prisma.task.findMany();

// RIGHT: Only authenticated user's tasks
const tasks = await prisma.task.findMany({
  where: { userId: req.user.id }
});
```

❌ **Mistake 2: Allowing invalid status transitions**
```typescript
// WRONG: Allows PENDING → COMPLETED
task.status = "COMPLETED";  // No validation!

// RIGHT: Validates transition first
if (!isValidStatusTransition(task.status, newStatus)) {
  throw new ConflictException("Invalid transition");
}
```

❌ **Mistake 3: Hard delete instead of soft delete**
```typescript
// WRONG: Data lost forever
await prisma.task.delete({ where: { id } });

// RIGHT: Soft delete (recoverable)
await prisma.task.update({
  where: { id },
  data: { deletedAt: new Date() }
});
```

❌ **Mistake 4: Creating nested Git repositories**
```bash
# WRONG: Never do this
cd apps/backend && git init

# This breaks monorepo, CI/CD, and version control
```

❌ **Mistake 5: Forgetting to filter soft-deleted records**
```typescript
// WRONG: Returns deleted tasks too
const tasks = await prisma.task.findMany({ where: { userId } });

// RIGHT: Explicitly exclude deleted
const tasks = await prisma.task.findMany({
  where: { userId, deletedAt: null }
});
```

---

## What's NOT in This Project

- ❌ OAuth 2.0 (documented but not implemented)
- ❌ Email notifications (WebSocket only)
- ❌ Rate limiting (vulnerability to note)
- ❌ Session timeout (sessions never expire)
- ❌ Audit logging (no action history)
- ❌ Team collaboration (single-user only)
- ❌ Mobile app (web only)

---

## Next Reading

After this overview, read these in order:

1. **02_REPOSITORY_MAP.md** — Where every file is and why
2. **03_DATA_FLOW.md** — How data moves through the system
3. **04_AUTHENTICATION_FLOW.md** — Step-by-step: user login to protected endpoint
4. **05_BACKEND_WALKTHROUGH.md** — Backend code organization and patterns

---

## Quick Start: Running Your First Change

```bash
# 1. Start development
pnpm dev

# 2. Open http://localhost:3000 in browser

# 3. Create a new task in UI

# 4. Backend receives POST /api/tasks
#    → TaskService.createTask() validates
#    → Prisma inserts into database
#    → Response sent to frontend
#    → Frontend updates UI

# 5. WebSocket notifies other user sessions (if any)

# 6. Task appears in real-time
```

---

## Questions?

- **"Why TypeScript everywhere?"** → Compile-time safety, prevents entire classes of bugs
- **"Why NestJS?"** → Dependency injection makes testing easy, structured modules
- **"Why soft deletes?"** → Audit trail, recovery, historical data
- **"Why WebSocket?"** → <100ms latency instead of 30-second polling
- **"Why monorepo?"** → Shared types, single build, synchronized releases

See **11_FAQ.md** for more.
