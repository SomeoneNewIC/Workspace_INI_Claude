# Database Schema Documentation

## Overview

PostgreSQL relational database schema for the Personal To-Do Manager MVP. Designed for multi-tenancy, full-text search, optimistic locking, and soft deletes.

**Database Version**: PostgreSQL 14+  
**Character Set**: UTF-8  
**Time Zone**: UTC  
**Total Tables**: 6  
**Total Indexes**: 14

---

## Entity Relationship Diagram

```
┌─────────────────────┐
│      users          │
├─────────────────────┤
│ id (PK, UUID)       │
│ email               │
│ auth_provider       │
│ provider_user_id    │
│ created_at          │
│ updated_at          │
└─────────────────────┘
        │
        │ (1:N)
        ├──────────────────┐
        │                  │
        ▼                  ▼
┌──────────────────┐  ┌──────────────────┐
│   projects       │  │      tasks       │
├──────────────────┤  ├──────────────────┤
│ id (PK)          │  │ id (PK)          │
│ user_id (FK)     │  │ user_id (FK)     │
│ name             │  │ title            │
│ description      │  │ description      │
│ archived_at      │  │ due_date         │
│ created_at       │  │ priority         │
│ updated_at       │  │ status           │
│ deleted_at       │  │ tags             │
└──────────────────┘  │ search_vector    │
        │             │ version          │
        │             │ created_at       │
        │             │ updated_at       │
        │             │ deleted_at       │
        │             └──────────────────┘
        │                    │
        │  (N:M via          │
        │  task_project)     │
        └────────────────────┤
                             │
                             ├──────────────────┐
                             │                  │
                             ▼                  ▼
        ┌────────────────────────────┐  ┌─────────────────┐
        │ task_project (junction)    │  │ notifications   │
        ├────────────────────────────┤  ├─────────────────┤
        │ task_id (PK, FK)           │  │ id (PK)         │
        │ project_id (PK, FK)        │  │ user_id (FK)    │
        │ created_at                 │  │ task_id (FK)    │
        └────────────────────────────┘  │ notification_type
                                         │ title           │
                                         │ message         │
                                         │ status          │
                                         │ metadata (JSONB)│
                                         │ delivery_methods│
                                         │ created_at      │
                                         │ read_at         │
                                         │ dismissed_at    │
                                         │ deleted_at      │
                                         └─────────────────┘
                                                │
                                                │
                                         ┌──────▼──────────┐
                                         │  task_audit     │
                                         ├─────────────────┤
                                         │ id (PK)         │
                                         │ task_id (FK)    │
                                         │ user_id (FK)    │
                                         │ version_before  │
                                         │ version_after   │
                                         │ changes (JSONB) │
                                         │ conflict_detected
                                         │ created_at      │
                                         └─────────────────┘
```

---

## Table Specifications

### 1. users

**Purpose**: OAuth-authenticated users with multi-provider support (Google, GitHub).

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | UUID | PK, DEFAULT gen_random_uuid() | Unique user identifier |
| email | VARCHAR(255) | NOT NULL, regex check | User email from OAuth provider |
| auth_provider | VARCHAR(50) | NOT NULL, CHECK IN ('google', 'github') | OAuth provider |
| provider_user_id | VARCHAR(500) | NOT NULL | Provider-specific user ID |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Account creation time |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update time |

**Constraints**:
- PK: `id`
- UNIQUE: `(auth_provider, provider_user_id)` - Prevents duplicate OAuth accounts
- CHECK: `auth_provider IN ('google', 'github')`
- CHECK: `email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$'` - Email format validation

**Indexes**:
- `idx_users_email` - Quick lookup by email
- `idx_users_provider_user_id` - OAuth provider identification
- `idx_users_created_at` - Time-based queries

**Multi-Tenancy**: Every query filters by `user_id` to isolate data per user.

---

### 2. projects

**Purpose**: User projects for organizing tasks.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | UUID | PK, DEFAULT gen_random_uuid() | Unique project ID |
| user_id | UUID | NOT NULL, FK → users(id) | Owner user (multi-tenancy) |
| name | VARCHAR(100) | NOT NULL, CHECK length | Project name (1-100 chars) |
| description | TEXT | nullable | Optional description |
| archived_at | TIMESTAMP | nullable | Archive timestamp (NULL if active) |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update time |
| deleted_at | TIMESTAMP | nullable | Soft delete timestamp (NULL if active) |

**Constraints**:
- PK: `id`
- FK: `user_id` → `users(id)` ON DELETE CASCADE
- UNIQUE: `(user_id, name) WHERE deleted_at IS NULL` - Project names unique per user (soft-delete aware)
- CHECK: `length(name) > 0 AND length(name) <= 100`

**Indexes**:
- `idx_projects_user_id` - List user's projects
- `idx_projects_user_name` - Check for duplicate names
- `idx_projects_deleted_at` - Soft delete queries
- `idx_projects_created_at` - Time-based queries

**Soft Delete**: Projects with `deleted_at IS NOT NULL` are excluded from queries.

---

### 3. tasks

**Purpose**: User tasks with full-text search, optimistic locking, and soft deletes.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | UUID | PK, DEFAULT gen_random_uuid() | Unique task ID |
| user_id | UUID | NOT NULL, FK → users(id) | Owner user (multi-tenancy) |
| title | VARCHAR(255) | NOT NULL, CHECK | Task title (1-255 chars) |
| description | TEXT | nullable | Optional description |
| due_date | TIMESTAMP | nullable | Due date (can be in past) |
| priority | VARCHAR(20) | NOT NULL, DEFAULT 'MEDIUM' | LOW, MEDIUM, HIGH, CRITICAL |
| status | VARCHAR(50) | NOT NULL, DEFAULT 'PENDING' | PENDING or COMPLETED |
| tags | TEXT[] | nullable | Array of tag strings |
| search_vector | TSVECTOR | nullable | Full-text search vector (title + description) |
| version | INTEGER | NOT NULL, DEFAULT 1, CHECK > 0 | Optimistic locking version |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation time |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last update time |
| deleted_at | TIMESTAMP | nullable | Soft delete timestamp |

**Constraints**:
- PK: `id`
- FK: `user_id` → `users(id)` ON DELETE CASCADE
- CHECK: `priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')`
- CHECK: `status IN ('PENDING', 'COMPLETED')`
- CHECK: `length(title) > 0 AND length(title) <= 255`
- CHECK: `version > 0`

**Indexes** (14 total, see 03-data-model.md):
- `idx_tasks_user_id` - List user's tasks
- `idx_tasks_user_status` - Filter by status
- `idx_tasks_user_priority` - Filter by priority
- `idx_tasks_user_due_date` - Filter by due date
- `idx_tasks_user_status_due` - Composite filter (status + due date)
- `idx_tasks_search_vector` - GIN index for full-text search
- `idx_tasks_deleted_at` - Soft delete queries
- `idx_tasks_version` - Optimistic locking
- `idx_tasks_created_at` - Time-based queries

**Full-Text Search**: `search_vector` is a TSVECTOR generated from title + description for fast full-text queries.

**Optimistic Locking**: `version` field incremented on each update. Clients send expected version; 409 CONFLICT if mismatch.

**Performance**: Composite indexes support fast multi-column queries (common in filters).

---

### 4. task_project

**Purpose**: Many-to-many junction table linking tasks to projects.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| task_id | UUID | PK, FK → tasks(id) | Task reference |
| project_id | UUID | PK, FK → projects(id) | Project reference |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Association creation time |

**Constraints**:
- PK: `(task_id, project_id)` - Composite primary key
- FK: `task_id` → `tasks(id)` ON DELETE CASCADE
- FK: `project_id` → `projects(id)` ON DELETE CASCADE

**Indexes**:
- `idx_task_project_task_id` - Find projects for a task
- `idx_task_project_project_id` - Find tasks in a project

**Relationships**: A task can belong to 0 or more projects; a project can contain 0 or more tasks.

---

### 5. notifications

**Purpose**: In-app notifications for task events (due soon, overdue, completed, created).

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | UUID | PK, DEFAULT gen_random_uuid() | Unique notification ID |
| user_id | UUID | NOT NULL, FK → users(id) | Recipient user |
| task_id | UUID | nullable, FK → tasks(id) | Associated task (if any) |
| notification_type | VARCHAR(50) | NOT NULL, CHECK | Type: DUE_SOON, OVERDUE, COMPLETED, CREATED |
| title | VARCHAR(255) | NOT NULL, CHECK > 0 | Notification title |
| message | TEXT | nullable | Notification message |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'UNREAD' | UNREAD, READ, DISMISSED |
| metadata | JSONB | nullable | Flexible data (times_notified, etc.) |
| delivery_methods | TEXT[] | nullable | [in_app, email, etc.] |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Creation time |
| read_at | TIMESTAMP | nullable | When user read it |
| dismissed_at | TIMESTAMP | nullable | When user dismissed it |
| deleted_at | TIMESTAMP | nullable | Soft delete timestamp |

**Constraints**:
- PK: `id`
- FK: `user_id` → `users(id)` ON DELETE CASCADE
- FK: `task_id` → `tasks(id)` ON DELETE SET NULL (allows non-task notifications)
- CHECK: `notification_type IN ('DUE_SOON', 'OVERDUE', 'COMPLETED', 'CREATED')`
- CHECK: `status IN ('UNREAD', 'READ', 'DISMISSED')`
- CHECK: `length(title) > 0`

**Indexes**:
- `idx_notifications_user_id` - Get user's notifications
- `idx_notifications_user_status` - Filter by read/unread status
- `idx_notifications_task_id` - Find notifications for a task
- `idx_notifications_created_at` - Time-based queries
- `idx_notifications_deleted_at` - Soft delete queries

**Metadata (JSONB)**: Extensible field for notification-specific data:
```json
{
  "times_notified": 2,
  "days_overdue": 1.5,
  "hours_until_due": 12.3,
  "tags": ["urgent", "review"]
}
```

---

### 6. task_audit

**Purpose**: Audit trail for task updates; conflict detection and version history.

| Column | Type | Constraints | Description |
|--------|------|-----------|-------------|
| id | UUID | PK, DEFAULT gen_random_uuid() | Unique audit record ID |
| task_id | UUID | NOT NULL, FK → tasks(id) | Audited task |
| user_id | UUID | NOT NULL, FK → users(id) | User who made change |
| version_before | INTEGER | NOT NULL, CHECK > 0 | Task version before update |
| version_after | INTEGER | NOT NULL, CHECK > 0 | Task version after update |
| changes | JSONB | NOT NULL | Field changes (old and new values) |
| conflict_detected | BOOLEAN | NOT NULL, DEFAULT FALSE | TRUE if optimistic lock conflict |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Change timestamp |

**Constraints**:
- PK: `id`
- FK: `task_id` → `tasks(id)` ON DELETE CASCADE
- FK: `user_id` → `users(id)` ON DELETE CASCADE
- CHECK: `version_before > 0`
- CHECK: `version_after > 0`
- CHECK: `version_after > version_before`

**Indexes**:
- `idx_task_audit_task_id` - Get task's audit history
- `idx_task_audit_user_id` - Get user's changes
- `idx_task_audit_created_at` - Time-based queries
- `idx_task_audit_conflict` - Find conflicts (WHERE conflict_detected = TRUE)

**Changes (JSONB)**: Contains field changes:
```json
{
  "title": { "old": "Old title", "new": "New title" },
  "priority": { "old": "HIGH", "new": "CRITICAL" },
  "version": { "old": 1, "new": 2 }
}
```

---

## Query Patterns

### List User's Tasks (Primary Query)
```sql
SELECT * FROM tasks
WHERE user_id = $1 AND deleted_at IS NULL AND status != 'COMPLETED'
ORDER BY due_date ASC
LIMIT 100;
```
**Index Used**: `idx_tasks_user_id`  
**Expected Time**: < 50ms (with 1000 rows)

### Search Tasks (Full-Text)
```sql
SELECT * FROM tasks
WHERE user_id = $1 
  AND deleted_at IS NULL
  AND search_vector @@ plainto_tsquery($2)
ORDER BY ts_rank(search_vector, plainto_tsquery($2)) DESC
LIMIT 100;
```
**Index Used**: `idx_tasks_search_vector` (GIN)  
**Expected Time**: < 100ms (with 1000 rows)

### Filter Tasks (Multi-Column)
```sql
SELECT * FROM tasks
WHERE user_id = $1 
  AND status = $2 
  AND due_date BETWEEN $3 AND $4
  AND deleted_at IS NULL
ORDER BY due_date ASC;
```
**Index Used**: `idx_tasks_user_status_due`  
**Expected Time**: < 75ms (with 1000 rows)

### Optimistic Locking Update
```sql
UPDATE tasks 
SET title = $2, version = version + 1, updated_at = NOW()
WHERE id = $1 AND user_id = $3 AND version = $4
RETURNING *;
```
**Conflict Detection**: If rows affected = 0, version mismatch (409 CONFLICT).

### Check Duplicate Project Name
```sql
SELECT id FROM projects
WHERE user_id = $1 AND name = $2 AND deleted_at IS NULL;
```
**Index Used**: `idx_projects_user_name`  
**Expected Time**: < 10ms

---

## Performance Tuning

### Indexes Summary
- **B-tree indexes** (8 total): Standard indexes for equality and range queries
- **GIN index** (1 total): Full-text search (TSVECTOR)
- **Composite indexes** (5 total): Multi-column queries (user_id + status, user_id + due_date, etc.)

### Soft Delete Strategy
All queries include `WHERE deleted_at IS NULL` to exclude soft-deleted records. The `idx_tasks_deleted_at` index supports fast filtering.

### Query Optimization Tips
1. Always filter by `user_id` first (multi-tenancy, uses index)
2. Use composite indexes for multi-column filters
3. Use GIN index for full-text search (not LIKE)
4. Use `LIMIT 100` for pagination (avoid fetching entire result sets)
5. Monitor slow queries with `pg_stat_statements`

---

## Maintenance

### Vacuum and Analyze
```sql
-- Regular maintenance (weekly)
VACUUM ANALYZE;

-- Or per table
VACUUM ANALYZE tasks;
```

### Check Index Usage
```sql
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read, idx_tup_fetch
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

### Find Unused Indexes
```sql
SELECT indexrelname FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY indexrelname;
```

---

## Migrations

All schema changes use migrations (in `backend/migrations/`):

1. **001-create-users-table.sql** - Users table with OAuth support
2. **002-create-projects-table.sql** - Projects table with soft delete
3. **003-create-tasks-table.sql** - Tasks table with full-text search and optimistic locking
4. **004-create-task-project-table.sql** - Many-to-many junction table
5. **005-create-notifications-table.sql** - Notifications table with JSONB metadata
6. **006-create-task-audit-table.sql** - Audit trail for version history

**Run migrations**: `npm run db:migrate up`

---

**Last Updated**: 2026-07-23  
**Schema Version**: 1.0  
**PostgreSQL Version**: 14+
