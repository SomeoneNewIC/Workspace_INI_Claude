# 7. Database Guide — Schema, Migrations, Queries

**For:** Understanding database structure and data persistence  
**Prerequisites:** 01_PROJECT_OVERVIEW.md, 05_BACKEND_WALKTHROUGH.md  
**Time to Read:** 12 minutes

---

## What: Database Architecture

**Database:** PostgreSQL 16  
**ORM:** Prisma (type-safe queries)  
**Schema Location:** `apps/backend/prisma/schema.prisma`

**Why PostgreSQL + Prisma?**
- ✅ PostgreSQL is robust (ACID, transactions, reliable)
- ✅ Prisma auto-generates types (TypeScript safety)
- ✅ Prisma generates migrations (version control for schema)
- ✅ Prisma prevents SQL injection (parameterized queries)

---

## Schema Overview

**File:** `apps/backend/prisma/schema.prisma`

```prisma
// Database configuration
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Code generation
generator client {
  provider = "prisma-client-js"
}

// ==================== TABLES ====================

// User (Authentication)
model User {
  id    String @id @default(cuid())
  email String @unique
  name  String?
  
  // Relations
  projects     Project[]
  tasks        Task[]
  notifications Notification[]
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Project (Organizational)
model Project {
  id          String @id @default(cuid())
  userId      String @index              // ← Index for multi-tenancy
  name        String
  description String?
  color       String?                    // Hex color like #FF5733
  status      String @default("ACTIVE")  // ACTIVE or ARCHIVED
  archivedAt  DateTime?                  // Soft delete timestamp
  
  // Relations
  user        User @relation(fields: [userId], references: [id])
  tasks       Task[]
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Task (Core entity)
model Task {
  id          String @id @default(cuid())
  userId      String @index              // ← Index for multi-tenancy
  projectId   String
  title       String
  description String?
  status      String @default("PENDING") // PENDING, IN_PROGRESS, COMPLETED
  priority    String @default("MEDIUM")  // LOW, MEDIUM, HIGH
  dueDate     DateTime?
  completedAt DateTime?
  deletedAt   DateTime?                  // Soft delete timestamp
  
  // Relations
  user        User @relation(fields: [userId], references: [id])
  project     Project @relation(fields: [projectId], references: [id])
  notifications Notification[]
  
  // Composite indices for common queries
  @@index([userId, status])              // Find user's tasks by status
  @@index([userId, dueDate])             // Find user's tasks by due date
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Notification (Real-time)
model Notification {
  id        String @id @default(cuid())
  userId    String @index               // ← Index for multi-tenancy
  taskId    String
  type      String                      // TASK_OVERDUE, TASK_DUE_SOON
  status    String @default("UNREAD")   // UNREAD, READ
  readAt    DateTime?
  
  // Relations
  user      User @relation(fields: [userId], references: [id])
  task      Task @relation(fields: [taskId], references: [id])
  
  createdAt DateTime @default(now())
}
```

---

## Tables Explained

### Table 1: User

**Purpose:** Store user accounts

**Fields:**
- `id` (Primary key): Unique identifier (CUID)
- `email` (Unique): Login email
- `name` (Optional): Display name
- `createdAt`, `updatedAt`: Timestamps

**Relationships:**
- One user has many projects
- One user has many tasks
- One user has many notifications

**Example:**
```sql
INSERT INTO "User" (id, email, name) VALUES
('clnt1', 'alice@example.com', 'Alice Smith');
```

---

### Table 2: Project

**Purpose:** Group tasks into projects

**Fields:**
- `id` (Primary key)
- `userId` (Foreign key + Index): Links to user
- `name`: Project title (e.g., "Q4 Roadmap")
- `description` (Optional)
- `color` (Optional): Hex color for UI
- `status`: ACTIVE or ARCHIVED
- `archivedAt`: When archived (soft delete)

**Multi-tenancy:**
- Every query filters by userId
- User A cannot see User B's projects

**Example:**
```sql
INSERT INTO "Project" (id, userId, name, color) VALUES
('proj1', 'clnt1', 'Q4 Roadmap', '#FF5733');
```

**Query (service code):**
```typescript
// Get user's projects
await prisma.project.findMany({
  where: { userId: 'clnt1', archivedAt: null }
});
```

---

### Table 3: Task

**Purpose:** Store tasks (core entity)

**Fields:**
- `id` (Primary key)
- `userId` (Foreign key + Index): Links to user
- `projectId` (Foreign key): Links to project
- `title`: Task title
- `description` (Optional): Details
- `status`: PENDING, IN_PROGRESS, or COMPLETED
- `priority`: LOW, MEDIUM, or HIGH
- `dueDate` (Optional): When task is due
- `completedAt` (Optional): When task completed
- `deletedAt` (Optional): Soft delete timestamp

**Indices:**
```prisma
@@index([userId, status])     // Find user's pending tasks
@@index([userId, dueDate])    // Find user's overdue tasks
```

**Why indices?**
- Queries faster (O(log n) instead of O(n))
- Example: Check for overdue tasks every 60 seconds
  - Without index: Scan entire Task table (slow)
  - With index: Jump directly to user's overdue tasks (fast)

**Example:**
```sql
-- Create task
INSERT INTO "Task" (id, userId, projectId, title, status, priority)
VALUES ('task1', 'clnt1', 'proj1', 'Design API', 'PENDING', 'HIGH');

-- Update status
UPDATE "Task" SET status = 'IN_PROGRESS' WHERE id = 'task1';

-- Mark completed
UPDATE "Task" SET status = 'COMPLETED', completedAt = now() WHERE id = 'task1';

-- Soft delete
UPDATE "Task" SET deletedAt = now() WHERE id = 'task1';
```

**Query (service code):**
```typescript
// Find user's overdue tasks
await prisma.task.findMany({
  where: {
    userId: 'clnt1',
    dueDate: { lte: new Date() },
    status: { in: ['PENDING', 'IN_PROGRESS'] },
    deletedAt: null
  }
});
```

---

### Table 4: Notification

**Purpose:** Store notifications (mostly for persistence)

**Fields:**
- `id` (Primary key)
- `userId` (Foreign key + Index): Who receives notification
- `taskId` (Foreign key): Which task triggered it
- `type`: TASK_OVERDUE or TASK_DUE_SOON
- `status`: UNREAD or READ
- `readAt` (Optional): When user marked as read

**Usage:**
- Created when task overdue
- Sent to user via WebSocket
- User marks as read (WebSocket + API)

**Example:**
```sql
INSERT INTO "Notification" (id, userId, taskId, type) VALUES
('notif1', 'clnt1', 'task1', 'TASK_OVERDUE');

UPDATE "Notification" SET status = 'READ', readAt = now()
WHERE id = 'notif1';
```

---

## Migrations (Schema Versioning)

**Location:** `apps/backend/prisma/migrations/`

**What:** Each migration is a schema change (add table, add field, create index, etc.)

**Why:** Version control for database schema

**Example folder structure:**
```
migrations/
├── migration_lock.toml
├── 20240101000000_init/
│   └── migration.sql          # Initial schema
├── 20240102000000_add_projects/
│   └── migration.sql          # Add Project table
├── 20240103000000_add_tasks/
│   └── migration.sql          # Add Task table
└── 20240104000000_add_indices/
    └── migration.sql          # Add indices for performance
```

---

## Working with Migrations

### Creating Migration

**When you change schema.prisma:**

```bash
cd apps/backend

# Generate migration (Prisma figures out changes)
npx prisma migrate dev --name add_project_color

# Result: New folder created in migrations/
# migration.sql automatically generated
```

**What gets generated:**
```sql
-- AlterTable
ALTER TABLE "Project" ADD COLUMN "color" TEXT;

-- CreateIndex
CREATE INDEX "Project_userId_idx" ON "Project"("userId");
```

### Running Migrations

```bash
# Apply pending migrations to database
npx prisma migrate deploy

# Reset database (DELETE ALL DATA!)
npx prisma migrate reset
```

### Viewing Database

```bash
# Open Prisma Studio (web UI to browse data)
npx prisma studio
# Opens http://localhost:5555
```

---

## Soft Deletes (Important Pattern)

**What:** Mark deleted instead of removing

**Why:**
- ✅ Recovery (restore deleted data)
- ✅ Audit trail (know when deleted)
- ✅ No data loss
- ✅ Foreign key integrity (can't delete, so no constraint violations)

**Implementation:**

```prisma
model Task {
  ...
  deletedAt DateTime?  // null = active, timestamp = deleted
}
```

**Service code (delete):**
```typescript
async deleteTask(userId: string, taskId: string) {
  return this.prisma.task.update({
    where: { id: taskId },
    data: { deletedAt: new Date() }  // Mark as deleted, don't remove
  });
}
```

**Service code (list):**
```typescript
async listTasks(userId: string) {
  return this.prisma.task.findMany({
    where: {
      userId,
      deletedAt: null  // ← CRITICAL: Exclude soft-deleted
    }
  });
}
```

**Service code (restore):**
```typescript
async restoreTask(userId: string, taskId: string) {
  return this.prisma.task.update({
    where: { id: taskId },
    data: { deletedAt: null }  // Clear timestamp to restore
  });
}
```

---

## Common Queries

### Query 1: Get User's Tasks (Filtered)

```typescript
await prisma.task.findMany({
  where: {
    userId: 'user-123',       // ← Multi-tenancy
    status: 'PENDING',        // ← Filter
    deletedAt: null           // ← Exclude deleted
  },
  orderBy: { createdAt: 'desc' },
  take: 50                    // ← Pagination
});
```

**SQL generated:**
```sql
SELECT * FROM "Task"
WHERE "userId" = 'user-123'
  AND "status" = 'PENDING'
  AND "deletedAt" IS NULL
ORDER BY "createdAt" DESC
LIMIT 50;
```

### Query 2: Find Overdue Tasks

```typescript
const now = new Date();

await prisma.task.findMany({
  where: {
    userId: 'user-123',
    status: { in: ['PENDING', 'IN_PROGRESS'] },  // Not completed
    dueDate: { lte: now },                        // Due date passed
    deletedAt: null
  }
});
```

**SQL generated:**
```sql
SELECT * FROM "Task"
WHERE "userId" = 'user-123'
  AND "status" IN ('PENDING', 'IN_PROGRESS')
  AND "dueDate" <= now()
  AND "deletedAt" IS NULL;
```

### Query 3: Full-Text Search

```typescript
const searchQuery = 'design';

await prisma.task.findMany({
  where: {
    userId: 'user-123',
    deletedAt: null,
    OR: [
      { title: { contains: searchQuery, mode: 'insensitive' } },
      { description: { contains: searchQuery, mode: 'insensitive' } }
    ]
  },
  take: 50
});
```

**SQL generated:**
```sql
SELECT * FROM "Task"
WHERE "userId" = 'user-123'
  AND "deletedAt" IS NULL
  AND (
    LOWER("title") LIKE LOWER('%design%')
    OR LOWER("description") LIKE LOWER('%design%')
  )
LIMIT 50;
```

### Query 4: Get Project with Tasks

```typescript
await prisma.project.findUnique({
  where: { id: 'proj-123' },
  include: {
    tasks: {                         // Include related tasks
      where: { deletedAt: null },    // Only active tasks
      orderBy: { createdAt: 'desc' }
    }
  }
});
```

**Returns:**
```json
{
  "id": "proj-123",
  "name": "Q4 Roadmap",
  "tasks": [
    { "id": "task-1", "title": "Design", ... },
    { "id": "task-2", "title": "Implement", ... }
  ]
}
```

---

## Indices (Performance)

**What:** Sorted copy of table for fast lookups

**Index in schema:**
```prisma
model Task {
  ...
  @@index([userId, status])  // Composite index
  @@index([userId, dueDate])
}
```

**Why indices help:**
```
Without index: Search entire table (100,000 rows = slow)
With index: Jump to matching rows (10 rows = fast)

Example: Find overdue tasks for user
- 100,000 total tasks
- Without index: Check all 100,000
- With index (userId, dueDate): Check ~10 quickly
```

**Common indices in this project:**
- `userId` on all tables (for multi-tenancy)
- `(userId, status)` on Task (filter by status)
- `(userId, dueDate)` on Task (find overdue)

---

## Critical Files

| File | Purpose |
|------|---------|
| `apps/backend/prisma/schema.prisma` | Schema definition |
| `apps/backend/prisma/migrations/` | Migration history |
| `apps/backend/.env` | DATABASE_URL (connection string) |
| `docker-compose.yml` | PostgreSQL container setup |

---

## Common Mistakes

### Mistake 1: Forgetting userId filter
```typescript
// WRONG: Returns all tasks (data leak!)
const tasks = await prisma.task.findMany({
  where: { status: 'PENDING' }
});

// RIGHT: Filter by user
const tasks = await prisma.task.findMany({
  where: { userId: 'user-123', status: 'PENDING' }
});
```

### Mistake 2: Not excluding soft-deleted
```typescript
// WRONG: Returns deleted tasks
const tasks = await prisma.task.findMany({
  where: { userId: 'user-123' }
});

// RIGHT: Exclude deleted
const tasks = await prisma.task.findMany({
  where: { userId: 'user-123', deletedAt: null }
});
```

### Mistake 3: Modifying schema without migration
```typescript
// WRONG: Directly edit database
ALTER TABLE "Task" ADD COLUMN newField TEXT;

// RIGHT: Modify schema.prisma, generate migration
# Edit schema.prisma
npx prisma migrate dev --name add_new_field
```

### Mistake 4: Hard delete instead of soft delete
```typescript
// WRONG: Data lost forever
await prisma.task.delete({ where: { id: taskId } });

// RIGHT: Soft delete (recoverable)
await prisma.task.update({
  where: { id: taskId },
  data: { deletedAt: new Date() }
});
```

---

## Environment Variables

**File:** `apps/backend/.env` (local development)

```env
# PostgreSQL connection
DATABASE_URL="postgresql://user:password@localhost:5432/todomanager"

# Example with Docker:
DATABASE_URL="postgresql://postgres:postgres@postgres:5432/todomanager"
```

**Get connection string:**
```bash
# Check docker-compose.yml for credentials
docker-compose ps  # Verify PostgreSQL is running
```

---

## Next Steps

- **08_TESTING_GUIDE.md** — How to test with Prisma
- **10_DEBUGGING_GUIDE.md** — Debug database issues
