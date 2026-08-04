# Database Setup Instructions

## Phase 2: Database Setup

This guide covers setting up the PostgreSQL database for the Personal To-Do Manager MVP.

---

## Prerequisites

- PostgreSQL 14+ (local or Docker)
- Node.js 18+
- npm 9+

---

## Option 1: Docker Compose (Recommended)

### Start Database Services

```bash
cd INI_ToDoManager
docker-compose up -d postgres redis
```

**Verify PostgreSQL is running:**
```bash
docker-compose ps

# Expected output: postgres and redis containers running
```

**Test connection:**
```bash
docker-compose exec postgres psql -U postgres -c "SELECT version();"

# Expected: PostgreSQL version string
```

---

## Option 2: Local PostgreSQL

### Install PostgreSQL

**macOS:**
```bash
brew install postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt-get install postgresql postgresql-contrib
```

**Windows:**
- Download installer from https://www.postgresql.org/download/windows/
- Run installer and follow prompts

### Start PostgreSQL

**macOS:**
```bash
brew services start postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo systemctl start postgresql
```

**Windows:**
- PostgreSQL usually starts as a service automatically

### Create Database

```bash
# Connect as default user
psql -U postgres

# Inside psql:
CREATE DATABASE todo_dev;
CREATE DATABASE todo_test;

# Exit
\q
```

---

## Run Migrations

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env

# Edit .env and ensure:
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=todo_dev
```

### 3. Run Migrations

```bash
npm run db:migrate up
```

**Expected output:**
```
Starting database migrations...
✓ Migrated: 001-create-users-table.sql
✓ Migrated: 002-create-projects-table.sql
✓ Migrated: 003-create-tasks-table.sql
✓ Migrated: 004-create-task-project-table.sql
✓ Migrated: 005-create-notifications-table.sql
✓ Migrated: 006-create-task-audit-table.sql
✓ All migrations completed successfully.
```

### 4. Check Migration Status

```bash
npm run db:migrate status
```

**Expected output:**
```
Migration Status:
================

✓ 001-create-users-table.sql
✓ 002-create-projects-table.sql
✓ 003-create-tasks-table.sql
✓ 004-create-task-project-table.sql
✓ 005-create-notifications-table.sql
✓ 006-create-task-audit-table.sql

Executed: 6 / Total: 6
Pending: 0
```

---

## Seed Test Data

### 1. Run Seed Script

```bash
npm run db:seed
```

**Expected output:**
```
Starting database seeding...
Seeding users...
✓ Seeded 4 users

Seeding projects...
✓ Seeded 3 projects

Seeding tasks...
✓ Seeded 5 tasks

Seeding task-project associations...
✓ Seeded 4 task-project associations

✓ Database seeding completed successfully.
```

### 2. Verify Seed Data

```bash
# List users
psql -U postgres -d todo_dev -c "SELECT id, email, auth_provider FROM users;"

# Expected: 4 test users (alex, jordan, casey, sam)
```

---

## Test Database Queries

### Connect to Database

```bash
# Docker
docker-compose exec postgres psql -U postgres -d todo_dev

# Local
psql -U postgres -d todo_dev
```

### Query Examples

**List all users:**
```sql
SELECT id, email, auth_provider FROM users;
```

**List user's tasks:**
```sql
SELECT id, title, priority, status, due_date FROM tasks
WHERE user_id = 'user-001' AND deleted_at IS NULL;
```

**Search tasks:**
```sql
SELECT id, title FROM tasks
WHERE user_id = 'user-001' AND search_vector @@ plainto_tsquery('review')
AND deleted_at IS NULL;
```

**Check indexes:**
```sql
SELECT indexname FROM pg_indexes WHERE tablename = 'tasks';
```

**Show table structure:**
```sql
\d tasks
```

**Check constraints:**
```sql
SELECT constraint_name, constraint_type
FROM information_schema.table_constraints
WHERE table_name = 'tasks';
```

---

## Clear Seed Data

### Remove Test Data

```bash
npm run db:seed:clear
```

**Expected output:**
```
Clearing seed data...
Deleting task-project associations...
✓ Deleted task-project associations

Deleting notifications...
✓ Deleted notifications

Deleting task audits...
✓ Deleted task audits

Deleting tasks...
✓ Deleted tasks

Deleting projects...
✓ Deleted projects

Deleting users...
✓ Deleted users

✓ Seed data cleared successfully.
```

**Reseed:**
```bash
npm run db:seed
```

---

## Rollback Migrations

### Rollback Last Migration

```bash
npm run db:migrate down
```

**Note**: Rollback only works if a `.rollback.sql` file exists for the migration. Phase 2 does not create rollback files (manual rollback required).

### Manual Rollback (if needed)

```sql
-- Connect to database
psql -U postgres -d todo_dev

-- Drop migrations table
DROP TABLE migrations;

-- Drop all tables (if needed)
DROP TABLE IF EXISTS task_audit CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS task_project CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS users CASCADE;
```

---

## Health Check

### Backend Health Endpoint

```bash
# Start backend (from another terminal)
cd backend
npm run dev

# In another terminal, test health check
curl http://localhost:3000/health/db
```

**Expected output:**
```json
{ "status": "ok", "timestamp": "2026-07-23T14:30:00.000Z" }
```

---

## Performance Verification

### Test Query Performance

```bash
# Connect to database
psql -U postgres -d todo_dev

-- Enable timing
\timing

-- List user's tasks (should be < 50ms)
SELECT * FROM tasks WHERE user_id = 'user-001' AND deleted_at IS NULL LIMIT 100;

-- Full-text search (should be < 100ms)
SELECT * FROM tasks WHERE search_vector @@ plainto_tsquery('task') LIMIT 100;

-- Filter by status and due date (should be < 75ms)
SELECT * FROM tasks 
WHERE user_id = 'user-001' AND status = 'PENDING' AND due_date > NOW()
AND deleted_at IS NULL;
```

### Check Index Usage

```sql
-- Show slow queries
SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;

-- Check index effectiveness
SELECT schemaname, tablename, indexname, idx_scan, idx_tup_read
FROM pg_stat_user_indexes
ORDER BY idx_scan DESC;
```

---

## Troubleshooting

### Connection Refused

**Error:** `psql: error: could not translate host name "postgres" to address`

**Solution**: Ensure PostgreSQL container is running or local PostgreSQL is started.

```bash
# Docker check
docker-compose ps

# Docker restart
docker-compose restart postgres

# Local check
psql -U postgres -c "SELECT 1;"
```

### Permission Denied

**Error:** `FATAL: Ident authentication failed for user "postgres"`

**Solution**: Check `.env` DATABASE_PASSWORD matches PostgreSQL password.

```bash
# For Docker (default password is usually empty or "postgres")
psql -U postgres -h localhost

# For local, may need to reset password
sudo -u postgres psql
\password postgres
```

### Database Does Not Exist

**Error:** `FATAL: database "todo_dev" does not exist`

**Solution**: Create database first.

```bash
psql -U postgres -c "CREATE DATABASE todo_dev;"
```

### Migrations Failed

**Error:** Migration fails with SQL syntax error

**Solutions**:
1. Check PostgreSQL version is 14+
2. Check for typos in migration files
3. Check file encoding is UTF-8
4. Try rolling back and re-running

```bash
npm run db:migrate status
npm run db:migrate down
npm run db:migrate up
```

### Seed Data Failed

**Error**: Seed data fails with constraint violations

**Solutions**:
1. Clear existing data first
2. Check for duplicate test data

```bash
npm run db:seed:clear
npm run db:seed
```

---

## Next Steps

- Phase 3: Authentication (OAuth setup)
- Phase 4: Project endpoints
- Phase 5: Task endpoints
- Phase 6: Search and filters

---

**Phase 2 Status**: ✓ Complete  
**Last Updated**: 2026-07-23  
**Next Phase**: Phase 3 - Authentication
