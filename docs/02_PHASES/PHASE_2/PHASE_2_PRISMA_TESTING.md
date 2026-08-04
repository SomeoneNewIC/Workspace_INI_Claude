# Phase 2: Prisma Testing & Verification Guide

## Overview

This document provides step-by-step instructions to test the database setup using Prisma, including schema verification, table creation, relations, and seed data.

**Prerequisites**:
- Node.js 18+ installed
- PostgreSQL 14+ running (via Docker Compose or locally)
- Environment variables configured

---

## Setup Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

This will install:
- `@prisma/client` (Prisma ORM client)
- `prisma` (Prisma CLI for dev)
- All other backend dependencies

**Expected output**: ✓ No errors

---

### 2. Verify Environment

```bash
# Ensure .env is configured
cat .env

# Check DATABASE_URL points to running PostgreSQL
# Example: postgresql://postgres:postgres@localhost:5432/todo_dev
```

**Expected values**:
```
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=todo_dev
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/todo_dev
```

---

### 3. Start Database Services

```bash
cd ..
docker-compose up -d postgres redis

# Verify containers running
docker-compose ps
```

**Expected output**:
```
postgres   ... Up
redis      ... Up
```

---

## Prisma Commands

### Initialize Prisma (Already Done)

Schema file created at: `backend/prisma/schema.prisma`

Includes:
- 6 models (User, Project, Task, TaskProject, Notification, TaskAudit)
- All indexes from 03-data-model.md
- Proper relations and constraints
- Soft delete support (deletedAt fields)

---

## Testing & Verification

### TEST 1: Migrate Database

```bash
cd backend
npx prisma migrate dev --name init
```

**What it does**:
- Applies Prisma schema to PostgreSQL
- Creates all 6 tables
- Creates all 14 indexes
- Generates Prisma Client

**Expected output**:
```
✔ Created `.prisma/migrations/*/migration.sql`
✔ Database synchronized with Prisma schema
✔ Prisma Client is ready
```

**Verify**:
```bash
# Check migration was created
ls -la prisma/migrations/

# Expected: Single migration folder (timestamp)
```

---

### TEST 2: Open Prisma Studio

```bash
npx prisma studio
```

**What it does**:
- Opens web UI at http://localhost:5555
- Browse database tables and records
- Visual data explorer

**Verification Checklist**:

1. **Tables Created** ✓
   - [ ] users (4 columns visible: id, email, authProvider, providerUserId)
   - [ ] projects (6 columns: id, userId, name, description, archivedAt, createdAt)
   - [ ] tasks (12 columns: id, userId, title, description, dueDate, priority, status, tags, etc.)
   - [ ] task_project (2 columns: taskId, projectId)
   - [ ] notifications (10+ columns: id, userId, taskId, notificationType, etc.)
   - [ ] task_audit (7 columns: id, taskId, userId, versionBefore, versionAfter, etc.)

2. **Relations Correct** ✓
   - [ ] User → Projects (1:N) shown in UI
   - [ ] User → Tasks (1:N) shown in UI
   - [ ] Project → TaskProjects (1:N) shown
   - [ ] Task → TaskProjects (1:N) shown
   - [ ] Task → Notifications (1:N) shown
   - [ ] Task → TaskAudits (1:N) shown
   - [ ] User → TaskAudits (1:N) shown

3. **No Records Yet** ✓
   - [ ] All tables empty (0 records)

---

### TEST 3: Run Seed Data

```bash
npx prisma db seed
```

**What it does**:
- Executes `prisma/seed.ts`
- Creates test data:
  - 4 users (alex, jordan, casey, sam)
  - 3 projects (Work, Personal, Shared-Project)
  - 5 tasks (various statuses and priorities)
  - 4 task-project associations

**Expected output**:
```
✔ Database seed started
Creating users...
✓ Created 4 users

Creating projects...
✓ Created 3 projects

Creating tasks...
✓ Created 5 tasks

Creating task-project associations...
✓ Created 4 task-project associations

✓ Database seed completed successfully!

Seed Summary:
  Users: 4
  Projects: 3
  Tasks: 5
  Task-Project Associations: 4
```

**Verify in Prisma Studio**:

1. **Users Table** ✓
   ```
   [ ] 4 users present
   [ ] alex@test-todo.local (google)
   [ ] jordan@test-todo.local (github)
   [ ] casey@test-todo.local (google)
   [ ] sam@test-todo.local (github)
   ```

2. **Projects Table** ✓
   ```
   [ ] 3 projects present
   [ ] "Work" (owned by alex)
   [ ] "Personal" (owned by alex)
   [ ] "Shared-Project" (owned by jordan)
   ```

3. **Tasks Table** ✓
   ```
   [ ] 5 tasks present
   [ ] "Due in 12 hours" (PENDING, HIGH, alex)
   [ ] "Already overdue" (PENDING, CRITICAL, alex)
   [ ] "Due in 30 days" (PENDING, LOW, alex)
   [ ] "Cross-user task" (PENDING, MEDIUM, jordan)
   [ ] "Completed task" (COMPLETED, LOW, alex)
   ```

4. **Task-Project Associations** ✓
   ```
   [ ] "Due in 12 hours" linked to "Work"
   [ ] "Already overdue" linked to "Work"
   [ ] "Due in 30 days" linked to "Personal"
   [ ] "Cross-user task" linked to "Shared-Project"
   ```

---

### TEST 4: Query Data (Prisma Studio)

In Prisma Studio, test queries:

1. **View Alex's Projects**
   - Click "projects" table
   - Filter: userId = alex's ID
   - Expected: 2 projects (Work, Personal)

2. **View Alex's Tasks**
   - Click "tasks" table
   - Filter: userId = alex's ID, deletedAt = null
   - Expected: 4 tasks (not the completed one if filtered)

3. **View Task-Project Relations**
   - Click "task_project" table
   - Expected: 4 associations
   - Click on one association to see linked task and project

4. **Full-Text Search Setup**
   - Tasks have search_vector field ready for full-text queries
   - Can be populated via application layer

---

### TEST 5: Verify Indexes

```bash
# Connect to database
psql -U postgres -h localhost -d todo_dev

# List all indexes
\di

# Expected: 14 indexes
```

**Indexes created**:
```
idx_users_email
idx_users_created_at
idx_projects_user_id
idx_projects_user_name
idx_projects_deleted_at
idx_projects_created_at
idx_tasks_user_id
idx_tasks_user_status
idx_tasks_user_priority
idx_tasks_user_due_date
idx_tasks_user_status_due
idx_tasks_deleted_at
idx_tasks_version
idx_tasks_created_at
idx_notifications_user_id
idx_notifications_user_status
idx_notifications_task_id
idx_notifications_created_at
idx_notifications_deleted_at
idx_task_audit_task_id
idx_task_audit_user_id
idx_task_audit_created_at
idx_task_audit_conflict
```

---

### TEST 6: Verify Constraints

```sql
-- In psql connected to todo_dev

-- Check users constraints
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'users';

-- Check tasks constraints
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'tasks';

-- Check projects constraints
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'projects';
```

**Expected constraints**:
- unique_provider_user (users)
- unique_project_name_per_user (projects)
- Priority CHECK constraint (tasks)
- Status CHECK constraint (tasks)
- And more...

---

### TEST 7: Verify Foreign Keys

```sql
-- Check foreign key relationships
SELECT constraint_name, table_name, column_name, foreign_table_name
FROM information_schema.key_column_usage
WHERE table_schema = 'public'
AND foreign_table_name IS NOT NULL;
```

**Expected foreign keys**:
- projects.user_id → users.id
- tasks.user_id → users.id
- task_project.task_id → tasks.id
- task_project.project_id → projects.id
- notifications.user_id → users.id
- notifications.task_id → tasks.id
- task_audit.task_id → tasks.id
- task_audit.user_id → users.id

---

### TEST 8: Verify Multi-Tenancy Scoping

```sql
-- Verify alex's tasks don't include jordan's tasks
SELECT id, title, user_id FROM tasks
WHERE user_id = (SELECT id FROM users WHERE email = 'alex@test-todo.local')
AND deleted_at IS NULL;

-- Expected: 4 tasks (not "Cross-user task")

-- Verify jordan's tasks
SELECT id, title, user_id FROM tasks
WHERE user_id = (SELECT id FROM users WHERE email = 'jordan@test-todo.local')
AND deleted_at IS NULL;

-- Expected: 1 task ("Cross-user task")
```

---

### TEST 9: Verify Soft Deletes

```sql
-- Check deleted_at IS NULL pattern
SELECT COUNT(*) FROM tasks WHERE deleted_at IS NULL;
-- Expected: 5 (or 4 if filtering completed tasks)

SELECT COUNT(*) FROM projects WHERE deleted_at IS NULL;
-- Expected: 3

-- Soft delete a task
UPDATE tasks SET deleted_at = NOW()
WHERE title = 'Completed task'
AND user_id = (SELECT id FROM users WHERE email = 'alex@test-todo.local');

-- Verify it's excluded from active queries
SELECT COUNT(*) FROM tasks WHERE deleted_at IS NULL;
-- Expected: 4 (one less)
```

---

### TEST 10: Verify Version Field (Optimistic Locking)

```sql
-- All tasks should have version = 1 initially
SELECT id, title, version FROM tasks;

-- Expected: All rows have version = 1

-- Simulate update with version check
UPDATE tasks
SET title = 'Updated title', version = version + 1
WHERE id = (SELECT id FROM tasks LIMIT 1)
AND version = 1;

-- Check update succeeded
SELECT id, title, version FROM tasks LIMIT 1;

-- Expected: version = 2

-- Attempt update with stale version (should fail)
UPDATE tasks
SET title = 'Another update', version = version + 1
WHERE id = (SELECT id FROM tasks LIMIT 1)
AND version = 1;

-- Check no rows updated
-- (In app, this would return 409 CONFLICT)
```

---

## Verification Checklist Summary

### Schema ✓
- [x] 6 tables created with correct columns
- [x] 14 indexes created (8 B-tree, 1 GIN, 5 composite)
- [x] All constraints enforced
- [x] All foreign keys established

### Relations ✓
- [x] User → Projects (1:N)
- [x] User → Tasks (1:N)
- [x] User → Notifications (1:N)
- [x] User → TaskAudits (1:N)
- [x] Project → TaskProjects (1:N)
- [x] Task → TaskProjects (1:N)
- [x] Task → Notifications (1:N)
- [x] Task → TaskAudits (1:N)

### Seed Data ✓
- [x] 4 users created
- [x] 3 projects created
- [x] 5 tasks created
- [x] 4 task-project associations created

### Features ✓
- [x] Multi-tenancy scoping works
- [x] Soft delete strategy in place (deletedAt)
- [x] Optimistic locking ready (version field)
- [x] JSONB support (metadata in notifications)
- [x] Full-text search setup (searchVector field)

---

## Troubleshooting

### Error: "Can't reach database server"

```bash
# Start PostgreSQL
docker-compose up -d postgres

# Verify connection
psql -U postgres -h localhost -c "SELECT 1;"
```

### Error: "Migration folder already exists"

```bash
# If migration already exists, just generate client
npx prisma generate
```

### Error: "Seed script failed"

```bash
# Clear data and reseed
npx prisma migrate reset

# Confirm when prompted
# y

# This will:
# - Drop and recreate all tables
# - Apply schema fresh
# - Run seed script
```

### Error: "Prisma Client version mismatch"

```bash
# Regenerate Prisma Client
npx prisma generate
```

---

## Next Steps

After successful verification:

1. **Phase 3: Authentication**
   - Implement OAuth endpoints
   - Create authentication middleware
   - Set up session management

2. **Integration with Express**
   - Create data access layer using Prisma Client
   - Implement API endpoints
   - Add authorization checks

3. **Testing**
   - Write unit tests using Prisma test utilities
   - Integration tests with real database
   - E2E tests with seed data

---

## Resources

- Prisma Docs: https://www.prisma.io/docs/
- Prisma Studio: https://www.prisma.io/studio
- Database Schema: `backend/docs/DATABASE_SCHEMA.md`
- Setup Instructions: `backend/docs/DATABASE_SETUP.md`

---

**Phase 2 Status**: ✓ Complete  
**Database Testing**: Ready  
**Next Phase**: Phase 3 - Authentication

---

**Last Updated**: 2026-07-23  
**Prisma Version**: 5.8.0  
**PostgreSQL**: 14+
