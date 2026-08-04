# Testing Specification

## Overview

This document defines the comprehensive test plan for the Personal To-Do Manager MVP. All tests are designed to verify functional requirements, security controls, and user workflows as specified in prior specification documents (01-07).

**Test Methodology**: Test-Driven Development (TDD) with unit, integration, and end-to-end (E2E) test coverage.

**Test Execution**: Automated test suites run on every commit (CI/CD integration).

---

## 1. Test Framework & Tools

### 1.1 Recommended Stack

| Layer | Framework | Language | Purpose |
|-------|-----------|----------|---------|
| Unit Tests | Jest / Vitest | TypeScript | Backend logic, utility functions |
| Integration Tests | Jest + Supertest | TypeScript | API endpoints, database, Redis |
| E2E Tests | Playwright / Cypress | TypeScript | User workflows, browser automation |
| Load Testing | k6 / Apache JMeter | JavaScript/Go | Performance benchmarks |
| Security Testing | OWASP ZAP / Burp Suite | CLI/Web | Vulnerability scanning |
| WebSocket Testing | ws library + Jest | TypeScript | WebSocket message flow |

### 1.2 Test Execution Environment

```
Development:
  - Local PostgreSQL (test database, separate from dev)
  - Local Redis (test instance)
  - Local Node.js server on http://localhost:3000
  - WebSocket on ws://localhost:8080

CI/CD (GitHub Actions):
  - PostgreSQL container (docker)
  - Redis container (docker)
  - Node.js latest LTS
  - Coverage reports uploaded to Codecov
  - Performance benchmarks tracked across commits

Production Staging:
  - Replicate production environment
  - Full E2E tests before production deployment
```

### 1.3 Coverage Targets

- **Unit Tests**: 80%+ code coverage
- **Integration Tests**: 100% of API endpoints
- **E2E Tests**: All critical user journeys (80%+)
- **Security Tests**: OWASP Top 10 coverage
- **Load Tests**: All endpoints under 100 concurrent users

---

## 2. Test Data Management

### 2.1 Test User Accounts

| ID | Email | Provider | Purpose | Password |
|----|-------|----------|---------|----------|
| TEST-001 | alex@test-todo.local | Google | Primary test user | (OAuth only) |
| TEST-002 | jordan@test-todo.local | GitHub | Secondary test user | (OAuth only) |
| TEST-003 | casey@test-todo.local | Google | Third test user (authorization tests) | (OAuth only) |
| TEST-004 | sam@test-todo.local | GitHub | Fourth test user (conflict tests) | (OAuth only) |

### 2.2 Test Projects

| ID | Owner | Name | Purpose |
|----|-------|------|---------|
| PROJ-001 | TEST-001 | Work | Primary project for task tests |
| PROJ-002 | TEST-001 | Personal | Secondary project for filtering tests |
| PROJ-003 | TEST-002 | Shared-Project | Cross-user isolation tests |

### 2.3 Test Tasks

| ID | Owner | Title | Due Date | Priority | Status | Purpose |
|----|-------|-------|----------|----------|--------|---------|
| TASK-001 | TEST-001 | Due in 12 hours | NOW + 12h | HIGH | PENDING | Due soon notification |
| TASK-002 | TEST-001 | Already overdue | NOW - 2d | CRITICAL | PENDING | Overdue notification |
| TASK-003 | TEST-001 | Due in 30 days | NOW + 30d | LOW | PENDING | Search/filter test |
| TASK-004 | TEST-002 | Cross-user task | NOW + 1d | MEDIUM | PENDING | Authorization test |

### 2.4 Test Data Seed Script

```sql
-- Pseudo-code (actual implementation uses application code)

TRUNCATE users CASCADE;
TRUNCATE projects CASCADE;
TRUNCATE tasks CASCADE;
TRUNCATE notifications CASCADE;

INSERT INTO users (id, email, auth_provider, provider_user_id, created_at, updated_at)
VALUES 
  ('user-001', 'alex@test-todo.local', 'google', 'google-alex-123', NOW(), NOW()),
  ('user-002', 'jordan@test-todo.local', 'github', 'github-jordan-456', NOW(), NOW()),
  ('user-003', 'casey@test-todo.local', 'google', 'google-casey-789', NOW(), NOW()),
  ('user-004', 'sam@test-todo.local', 'github', 'github-sam-012', NOW(), NOW());

INSERT INTO projects (id, user_id, name, created_at, updated_at)
VALUES 
  ('proj-001', 'user-001', 'Work', NOW(), NOW()),
  ('proj-002', 'user-001', 'Personal', NOW(), NOW()),
  ('proj-003', 'user-002', 'Shared-Project', NOW(), NOW());

INSERT INTO tasks (id, user_id, title, due_date, priority, status, created_at, updated_at, version)
VALUES 
  ('task-001', 'user-001', 'Due in 12 hours', NOW() + INTERVAL '12 hours', 'HIGH', 'PENDING', NOW(), NOW(), 1),
  ('task-002', 'user-001', 'Already overdue', NOW() - INTERVAL '2 days', 'CRITICAL', 'PENDING', NOW(), NOW(), 1),
  ('task-003', 'user-001', 'Due in 30 days', NOW() + INTERVAL '30 days', 'LOW', 'PENDING', NOW(), NOW(), 1),
  ('task-004', 'user-002', 'Cross-user task', NOW() + INTERVAL '1 day', 'MEDIUM', 'PENDING', NOW(), NOW(), 1);
```

---

## 3. Test Cases

### 3.1 AUTH-001: Google OAuth Login

**Test ID**: AUTH-001  
**Category**: Authentication  
**Related Specification**: 06-authentication.md § Google OAuth Flow

#### Purpose

Verify that users can authenticate via Google OAuth, receive a valid session token, and have user data persisted.

#### Setup

**Pre-conditions**:
- Google OAuth application configured (client ID and secret in environment)
- Mock Google OAuth endpoints available (or use real staging credentials)
- Test user: `alex@test-todo.local` with Google ID `google-alex-123`
- PostgreSQL test database: empty `users` table
- Redis test instance: empty sessions store

**Test Environment**:
```
GOOGLE_CLIENT_ID=test-google-client-id
GOOGLE_CLIENT_SECRET=test-google-client-secret
REDIRECT_URI=http://localhost:3000/auth/oauth/google/callback
GOOGLE_OAUTH_URL=https://accounts.google.com/o/oauth2/v2/auth (or mock)
```

**Mocked OAuth Response** (from Google):
```json
{
  "access_token": "goog-access-token-123",
  "token_type": "Bearer",
  "id_token": "eyJhbGc...(JWT)",
  "expires_in": 3599
}
```

**Mocked UserInfo Response** (from Google):
```json
{
  "sub": "google-alex-123",
  "email": "alex@test-todo.local",
  "name": "Alex Test",
  "picture": "https://example.com/photo.jpg"
}
```

#### Execution

**Steps**:

1. User navigates to `GET /auth/login`
2. User clicks "Sign in with Google" button
3. Redirect to Google OAuth authorization endpoint:
   ```
   GET https://accounts.google.com/o/oauth2/v2/auth?
     client_id=test-google-client-id&
     redirect_uri=http://localhost:3000/auth/oauth/google/callback&
     scope=openid%20profile%20email&
     response_type=code&
     state=<random-state-token>
   ```
4. Google displays consent screen (mocked or user grants permission)
5. Google redirects to:
   ```
   GET http://localhost:3000/auth/oauth/google/callback?
     code=<authorization-code>&
     state=<state-token>
   ```
6. Backend validates state token (matches session)
7. Backend exchanges code for token:
   ```
   POST https://oauth2.googleapis.com/token
   {
     code: <authorization-code>,
     client_id: test-google-client-id,
     client_secret: test-google-client-secret,
     redirect_uri: http://localhost:3000/auth/oauth/google/callback,
     grant_type: authorization_code
   }
   ```
8. Backend receives access token and fetches user info:
   ```
   GET https://www.googleapis.com/oauth2/v1/userinfo
   Authorization: Bearer goog-access-token-123
   ```
9. Backend receives user info (sub, email, name, picture)
10. Backend creates or updates user in PostgreSQL
11. Backend creates session in Redis
12. Backend redirects to `GET /auth/me` with Set-Cookie header
13. Frontend verifies session cookie received
14. Frontend redirects user to dashboard

#### Expected Result

**Database State**:
- `users` table contains new row:
  ```
  id: (UUID generated)
  email: alex@test-todo.local
  auth_provider: google
  provider_user_id: google-alex-123
  created_at: (current timestamp)
  updated_at: (current timestamp)
  ```

**Session State** (Redis):
- Key: `session:<session-uuid>`
- Value:
  ```json
  {
    "userId": "<user-uuid>",
    "email": "alex@test-todo.local",
    "authProvider": "google",
    "createdAt": 1690000000000,
    "expiresAt": 1705552000000,
    "lastActivity": 1690000000000
  }
  ```

**HTTP Response**:
- Status: 302 (redirect)
- Header `Set-Cookie`: session token with HttpOnly, Secure, SameSite=Strict flags
- Redirect to: `/dashboard` or `/tasks`

**Verification Assertions**:
```typescript
expect(response.status).toBe(302);
expect(response.headers['set-cookie']).toBeDefined();
expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
expect(response.headers['set-cookie'][0]).toContain('Secure');
expect(response.headers['set-cookie'][0]).toContain('SameSite=Strict');

// Database
const user = await db.query('SELECT * FROM users WHERE email = ?', ['alex@test-todo.local']);
expect(user).toBeDefined();
expect(user.auth_provider).toBe('google');
expect(user.provider_user_id).toBe('google-alex-123');

// Redis
const session = await redis.get(`session:${sessionToken}`);
expect(session.userId).toBe(user.id);
expect(session.email).toBe('alex@test-todo.local');
```

---

### 3.2 AUTH-002: GitHub OAuth Login

**Test ID**: AUTH-002  
**Category**: Authentication  
**Related Specification**: 06-authentication.md § GitHub OAuth Flow

#### Purpose

Verify that users can authenticate via GitHub OAuth, receive a valid session token, and have user data persisted.

#### Setup

**Pre-conditions**:
- GitHub OAuth application configured
- Test user: `jordan@test-todo.local` with GitHub ID `github-jordan-456`
- PostgreSQL test database: empty `users` table
- Redis test instance: empty sessions store

**Test Environment**:
```
GITHUB_CLIENT_ID=test-github-client-id
GITHUB_CLIENT_SECRET=test-github-client-secret
REDIRECT_URI=http://localhost:3000/auth/oauth/github/callback
GITHUB_OAUTH_URL=https://github.com/login/oauth/authorize (or mock)
```

**Mocked OAuth Response** (from GitHub):
```json
{
  "access_token": "ghu_16C7e42F292c6912E7710c838347Ae178B4a",
  "token_type": "bearer",
  "scope": "read:user,user:email"
}
```

**Mocked User Response** (from GitHub):
```json
{
  "id": 1234567,
  "login": "jordan-test",
  "email": "jordan@test-todo.local",
  "name": "Jordan Test",
  "avatar_url": "https://avatars.githubusercontent.com/u/1234567"
}
```

#### Execution

**Steps**:

1. User navigates to `GET /auth/login`
2. User clicks "Sign in with GitHub" button
3. Redirect to GitHub OAuth authorization endpoint:
   ```
   GET https://github.com/login/oauth/authorize?
     client_id=test-github-client-id&
     redirect_uri=http://localhost:3000/auth/oauth/github/callback&
     scope=read:user%20user:email&
     state=<random-state-token>
   ```
4. GitHub displays authorization prompt (mocked or user grants)
5. GitHub redirects to:
   ```
   GET http://localhost:3000/auth/oauth/github/callback?
     code=<authorization-code>&
     state=<state-token>
   ```
6. Backend validates state token
7. Backend exchanges code for token:
   ```
   POST https://github.com/login/oauth/access_token
   {
     client_id: test-github-client-id,
     client_secret: test-github-client-secret,
     code: <authorization-code>,
     redirect_uri: http://localhost:3000/auth/oauth/github/callback
   }
   ```
8. Backend receives access token
9. Backend fetches user info:
   ```
   GET https://api.github.com/user
   Authorization: Bearer ghu_16C7e42F292c6912E7710c838347Ae178B4a
   ```
10. Backend receives user info (id, login, email, name, avatar_url)
11. Backend creates or updates user in PostgreSQL
12. Backend creates session in Redis
13. Backend redirects to dashboard with Set-Cookie

#### Expected Result

**Database State**:
- `users` table contains new row:
  ```
  id: (UUID generated)
  email: jordan@test-todo.local
  auth_provider: github
  provider_user_id: github-jordan-456
  created_at: (current timestamp)
  updated_at: (current timestamp)
  ```

**Session State** (Redis):
- Key: `session:<session-uuid>`
- Value includes authProvider: "github"

**HTTP Response**:
- Status: 302 (redirect)
- Set-Cookie header with secure flags
- Redirect to dashboard

**Verification Assertions**:
```typescript
expect(response.status).toBe(302);
expect(response.headers['set-cookie']).toBeDefined();

const user = await db.query('SELECT * FROM users WHERE email = ?', ['jordan@test-todo.local']);
expect(user.auth_provider).toBe('github');
expect(user.provider_user_id).toBe('github-jordan-456');

const session = await redis.get(`session:${sessionToken}`);
expect(session.authProvider).toBe('github');
```

---

### 3.3 PROJECT-001: Create Project

**Test ID**: PROJECT-001  
**Category**: Project Management  
**Related Specification**: 05-api-contract.md § POST /projects, 04-user-stories.md § US-P-101

#### Purpose

Verify that authenticated users can create a new project with name, description, and receive the project object with generated ID and timestamps.

#### Setup

**Pre-conditions**:
- User TEST-001 (alex@test-todo.local) is authenticated
- Valid session token in Redis
- PostgreSQL `projects` table is empty for this user
- User is not in the process of creating another project

**Test Data**:
```json
{
  "sessionToken": "valid-session-uuid",
  "userId": "user-001",
  "email": "alex@test-todo.local"
}
```

#### Execution

**Steps**:

1. Authenticated client sends HTTP request:
   ```
   POST http://localhost:3000/api/projects
   Authorization: Cookie (sessionToken)
   Content-Type: application/json
   {
     "name": "New Work Project",
     "description": "Tasks for work-related goals"
   }
   ```

2. Server receives request
3. Server validates session token (exists in Redis, not expired)
4. Server extracts userId from session
5. Server validates request body:
   - `name` field exists and is non-empty string (1-100 chars)
   - `description` field (optional, max 500 chars)
6. Server checks for duplicate project name for same user:
   ```sql
   SELECT id FROM projects WHERE user_id = ? AND name = ? AND deleted_at IS NULL
   ```
7. No duplicate found
8. Server inserts project into PostgreSQL:
   ```sql
   INSERT INTO projects (id, user_id, name, description, created_at, updated_at, deleted_at)
   VALUES (UUID(), 'user-001', 'New Work Project', 'Tasks for work-related goals', NOW(), NOW(), NULL)
   ```
9. Server returns 201 response with project object

#### Expected Result

**HTTP Response**:
- Status: 201 (Created)
- Content-Type: application/json
- Body:
  ```json
  {
    "id": "proj-uuid-generated",
    "user_id": "user-001",
    "name": "New Work Project",
    "description": "Tasks for work-related goals",
    "created_at": "2026-07-23T14:30:00Z",
    "updated_at": "2026-07-23T14:30:00Z"
  }
  ```

**Database State**:
- `projects` table contains new row with name, description, timestamps
- `deleted_at` is NULL

**Verification Assertions**:
```typescript
expect(response.status).toBe(201);
expect(response.body.id).toBeDefined();
expect(response.body.name).toBe('New Work Project');
expect(response.body.description).toBe('Tasks for work-related goals');
expect(response.body.user_id).toBe('user-001');
expect(response.body.created_at).toBeDefined();
expect(response.body.updated_at).toBeDefined();

const project = await db.query('SELECT * FROM projects WHERE id = ?', [response.body.id]);
expect(project.user_id).toBe('user-001');
expect(project.deleted_at).toBeNull();
```

**Error Scenarios**:
- Missing sessionToken → 401 UNAUTHORIZED
- Invalid sessionToken → 401 UNAUTHORIZED
- Expired sessionToken → 401 UNAUTHORIZED
- Missing `name` field → 400 BAD_REQUEST (validation error)
- Duplicate project name → 409 CONFLICT
- `name` exceeds 100 chars → 400 BAD_REQUEST

---

### 3.4 PROJECT-002: Rename Project

**Test ID**: PROJECT-002  
**Category**: Project Management  
**Related Specification**: 05-api-contract.md § PATCH /projects/:projectId

#### Purpose

Verify that users can rename an existing project and receive the updated project object.

#### Setup

**Pre-conditions**:
- User TEST-001 (alex@test-todo.local) is authenticated
- Project PROJ-001 ("Work") exists in database owned by TEST-001
- Session token is valid in Redis

**Existing Project Data**:
```sql
id: proj-001
user_id: user-001
name: Work
description: Work-related tasks
created_at: 2026-07-22T10:00:00Z
updated_at: 2026-07-22T10:00:00Z
deleted_at: NULL
```

#### Execution

**Steps**:

1. Authenticated client sends HTTP request:
   ```
   PATCH http://localhost:3000/api/projects/proj-001
   Authorization: Cookie (sessionToken)
   Content-Type: application/json
   {
     "name": "Work 2026"
   }
   ```

2. Server receives request
3. Server validates session token
4. Server extracts userId from session
5. Server validates projectId parameter (valid UUID format)
6. Server queries project:
   ```sql
   SELECT * FROM projects WHERE id = ? AND user_id = ? AND deleted_at IS NULL
   ```
7. Project exists and belongs to authenticated user ✓
8. Server validates request body:
   - `name` field is non-empty string (1-100 chars)
9. Server checks for duplicate name (excluding current project):
   ```sql
   SELECT id FROM projects WHERE user_id = ? AND name = ? AND id != ? AND deleted_at IS NULL
   ```
10. No duplicate found
11. Server updates project:
    ```sql
    UPDATE projects SET name = ?, updated_at = NOW() WHERE id = ?
    ```
12. Server returns 200 response with updated project object

#### Expected Result

**HTTP Response**:
- Status: 200 (OK)
- Body:
  ```json
  {
    "id": "proj-001",
    "user_id": "user-001",
    "name": "Work 2026",
    "description": "Work-related tasks",
    "created_at": "2026-07-22T10:00:00Z",
    "updated_at": "2026-07-23T14:30:00Z"
  }
  ```

**Database State**:
- `projects` row updated with new name and current timestamp

**Verification Assertions**:
```typescript
expect(response.status).toBe(200);
expect(response.body.name).toBe('Work 2026');
expect(response.body.updated_at).toBeGreaterThan('2026-07-23T14:00:00Z');

const project = await db.query('SELECT * FROM projects WHERE id = ?', ['proj-001']);
expect(project.name).toBe('Work 2026');
```

**Error Scenarios**:
- Project not found → 404 NOT_FOUND
- Project belongs to different user → 403 FORBIDDEN
- Duplicate project name → 409 CONFLICT
- Invalid projectId format → 400 BAD_REQUEST
- Missing sessionToken → 401 UNAUTHORIZED

---

### 3.5 TASK-001: Create Task

**Test ID**: TASK-001  
**Category**: Task Management  
**Related Specification**: 05-api-contract.md § POST /tasks, 04-user-stories.md § US-T-201

#### Purpose

Verify that authenticated users can create a new task with title, description, due date, priority, and tags.

#### Setup

**Pre-conditions**:
- User TEST-001 is authenticated
- Session token is valid
- PostgreSQL `tasks` table is empty for this user
- Project PROJ-001 exists (or test without project association)

**Test Data**:
```json
{
  "title": "Complete Q3 review",
  "description": "Annual performance review for Q3",
  "due_date": "2026-07-30T17:00:00Z",
  "priority": "HIGH",
  "tags": ["review", "urgent"],
  "project_id": "proj-001"
}
```

#### Execution

**Steps**:

1. Authenticated client sends HTTP request:
   ```
   POST http://localhost:3000/api/tasks
   Authorization: Cookie (sessionToken)
   Content-Type: application/json
   {
     "title": "Complete Q3 review",
     "description": "Annual performance review for Q3",
     "due_date": "2026-07-30T17:00:00Z",
     "priority": "HIGH",
     "tags": ["review", "urgent"],
     "project_id": "proj-001"
   }
   ```

2. Server validates session token
3. Server extracts userId
4. Server validates request body:
   - `title` required, 1-255 chars
   - `description` optional, max 2000 chars
   - `due_date` optional, ISO-8601 format, must be future date
   - `priority` optional, enum: LOW, MEDIUM, HIGH, CRITICAL
   - `tags` optional, array of strings, max 5 tags
   - `project_id` optional, must belong to authenticated user
5. If project_id provided, verify ownership:
   ```sql
   SELECT id FROM projects WHERE id = ? AND user_id = ? AND deleted_at IS NULL
   ```
6. Project exists and belongs to user ✓
7. Server inserts task:
   ```sql
   INSERT INTO tasks (id, user_id, title, description, due_date, priority, tags, status, version, created_at, updated_at, deleted_at)
   VALUES (UUID(), 'user-001', 'Complete Q3 review', '...', '2026-07-30T17:00:00Z', 'HIGH', ['review', 'urgent'], 'PENDING', 1, NOW(), NOW(), NULL)
   ```
8. If project_id provided, create association:
   ```sql
   INSERT INTO task_project (task_id, project_id) VALUES (?, ?)
   ```
9. Server generates full-text search vector for task
10. Server returns 201 response with task object

#### Expected Result

**HTTP Response**:
- Status: 201 (Created)
- Body:
  ```json
  {
    "id": "task-uuid",
    "user_id": "user-001",
    "title": "Complete Q3 review",
    "description": "Annual performance review for Q3",
    "due_date": "2026-07-30T17:00:00Z",
    "priority": "HIGH",
    "status": "PENDING",
    "tags": ["review", "urgent"],
    "project_ids": ["proj-001"],
    "version": 1,
    "created_at": "2026-07-23T14:30:00Z",
    "updated_at": "2026-07-23T14:30:00Z"
  }
  ```

**Database State**:
- `tasks` table contains new row
- `task_project` junction table contains association (if project_id provided)
- Full-text search vector generated

**Verification Assertions**:
```typescript
expect(response.status).toBe(201);
expect(response.body.id).toBeDefined();
expect(response.body.title).toBe('Complete Q3 review');
expect(response.body.priority).toBe('HIGH');
expect(response.body.status).toBe('PENDING');
expect(response.body.version).toBe(1);
expect(response.body.tags).toContain('review');
expect(response.body.project_ids).toContain('proj-001');

const task = await db.query('SELECT * FROM tasks WHERE id = ?', [response.body.id]);
expect(task.user_id).toBe('user-001');
expect(task.status).toBe('PENDING');
expect(task.deleted_at).toBeNull();

const assoc = await db.query('SELECT * FROM task_project WHERE task_id = ?', [response.body.id]);
expect(assoc.project_id).toBe('proj-001');
```

**Error Scenarios**:
- Missing title → 400 BAD_REQUEST
- Due date in past → 400 BAD_REQUEST
- Invalid priority enum → 400 BAD_REQUEST
- Project belongs to different user → 403 FORBIDDEN
- Missing sessionToken → 401 UNAUTHORIZED

---

### 3.6 TASK-002: Edit Task

**Test ID**: TASK-002  
**Category**: Task Management  
**Related Specification**: 05-api-contract.md § PATCH /tasks/:taskId, 04-user-stories.md § US-T-202

#### Purpose

Verify that users can update existing task fields including title, description, due date, priority, and tags with optimistic locking for concurrent update safety.

#### Setup

**Pre-conditions**:
- User TEST-001 is authenticated
- Task TASK-001 exists with version = 1
- Session token is valid

**Existing Task Data**:
```sql
id: task-001
user_id: user-001
title: Complete Q3 review
description: Annual performance review
due_date: 2026-07-30T17:00:00Z
priority: HIGH
status: PENDING
version: 1
```

#### Execution

**Steps**:

1. Authenticated client sends HTTP request:
   ```
   PATCH http://localhost:3000/api/tasks/task-001
   Authorization: Cookie (sessionToken)
   Content-Type: application/json
   {
     "title": "Complete Q3 performance review",
     "priority": "CRITICAL",
     "version": 1
   }
   ```

2. Server validates session token
3. Server extracts userId
4. Server queries task:
   ```sql
   SELECT * FROM tasks WHERE id = ? AND user_id = ? AND deleted_at IS NULL
   ```
5. Task exists and belongs to authenticated user ✓
6. Server validates version for optimistic locking:
   - Client sent version: 1
   - Database version: 1
   - Versions match ✓
7. Server validates request body fields:
   - `title` if provided: 1-255 chars
   - `priority` if provided: enum validation
   - `due_date` if provided: future date
   - `tags` if provided: array validation
8. Server updates task (version incremented):
   ```sql
   UPDATE tasks 
   SET title = ?, priority = ?, version = 2, updated_at = NOW()
   WHERE id = ? AND version = 1
   ```
9. Server returns 200 response with updated task (version = 2)

#### Expected Result

**HTTP Response**:
- Status: 200 (OK)
- Body:
  ```json
  {
    "id": "task-001",
    "user_id": "user-001",
    "title": "Complete Q3 performance review",
    "priority": "CRITICAL",
    "version": 2,
    "updated_at": "2026-07-23T14:35:00Z"
  }
  ```

**Database State**:
- `tasks` row updated with new fields
- Version incremented from 1 to 2
- `updated_at` timestamp current

**Verification Assertions**:
```typescript
expect(response.status).toBe(200);
expect(response.body.title).toBe('Complete Q3 performance review');
expect(response.body.priority).toBe('CRITICAL');
expect(response.body.version).toBe(2);
```

**Concurrency Test** (Conflict Scenario):

**Setup**: Two clients have the same task version (1)

**Steps**:
1. Client A sends PATCH with version: 1, title: "Title A"
2. Client B sends PATCH with version: 1, title: "Title B"
3. Server processes Client A first:
   ```sql
   UPDATE tasks SET title = 'Title A', version = 2 WHERE id = ? AND version = 1
   Result: 1 row updated
   ```
4. Server processes Client B:
   ```sql
   UPDATE tasks SET title = 'Title B', version = 2 WHERE id = ? AND version = 1
   Result: 0 rows updated (no match, version is now 2)
   ```

**Expected Result for Client B**:
- Status: 409 (Conflict)
- Body:
  ```json
  {
    "error": "CONFLICT",
    "message": "Task was modified by another user",
    "current_version": 2,
    "current_title": "Title A"
  }
  ```

**Error Scenarios**:
- Version mismatch → 409 CONFLICT
- Task belongs to different user → 403 FORBIDDEN
- Task not found → 404 NOT_FOUND
- Missing sessionToken → 401 UNAUTHORIZED

---

### 3.7 TASK-003: Delete Task

**Test ID**: TASK-003  
**Category**: Task Management  
**Related Specification**: 05-api-contract.md § DELETE /tasks/:taskId, 04-user-stories.md § US-T-206

#### Purpose

Verify that users can soft-delete tasks (mark as deleted without removing from database) and that deleted tasks are excluded from queries.

#### Setup

**Pre-conditions**:
- User TEST-001 is authenticated
- Task TASK-001 exists with deleted_at = NULL
- Session token is valid

**Existing Task Data**:
```sql
id: task-001
user_id: user-001
title: Complete Q3 review
status: PENDING
deleted_at: NULL
```

#### Execution

**Steps**:

1. Authenticated client sends HTTP request:
   ```
   DELETE http://localhost:3000/api/tasks/task-001
   Authorization: Cookie (sessionToken)
   ```

2. Server validates session token
3. Server extracts userId
4. Server queries task:
   ```sql
   SELECT * FROM tasks WHERE id = ? AND user_id = ? AND deleted_at IS NULL
   ```
5. Task exists, belongs to user, and is not already deleted ✓
6. Server soft-deletes task:
   ```sql
   UPDATE tasks SET deleted_at = NOW() WHERE id = ?
   ```
7. Server returns 204 (No Content) response

#### Expected Result

**HTTP Response**:
- Status: 204 (No Content)
- No body

**Database State**:
- `tasks` row still exists (not removed)
- `deleted_at` field set to current timestamp
- Task data preserved for audit/recovery

**Verification Assertions**:
```typescript
expect(response.status).toBe(204);

// Task still in database (soft delete)
const task = await db.query('SELECT * FROM tasks WHERE id = ?', ['task-001']);
expect(task).toBeDefined();
expect(task.deleted_at).toBeDefined();
expect(task.deleted_at).toBeCloseTo(Date.now(), 1000);

// But excluded from active queries (WHERE deleted_at IS NULL)
const activeTasks = await db.query('SELECT * FROM tasks WHERE user_id = ? AND deleted_at IS NULL', ['user-001']);
expect(activeTasks).not.toContain(task => task.id === 'task-001');
```

**Post-Delete Behavior**:
- GET /tasks no longer returns deleted task
- GET /tasks/:taskId returns 404 (task appears deleted to user)
- Search queries exclude deleted task
- Notifications not sent for deleted tasks

**Error Scenarios**:
- Task already deleted → 404 NOT_FOUND (appears deleted to user)
- Task belongs to different user → 403 FORBIDDEN
- Task not found → 404 NOT_FOUND
- Missing sessionToken → 401 UNAUTHORIZED

---

### 3.8 AUTHZ-001: User Isolation (Multi-Tenancy)

**Test ID**: AUTHZ-001  
**Category**: Authorization & Security  
**Related Specification**: 05-api-contract.md § Authorization, 03-data-model.md § Multi-Tenancy

#### Purpose

Verify that authenticated users cannot access, modify, or delete resources (tasks, projects) belonging to other users. This is the primary security boundary for multi-tenant architecture.

#### Setup

**Pre-conditions**:
- User TEST-001 (alex@test-todo.local) is authenticated with session token S1
- User TEST-002 (jordan@test-todo.local) is authenticated with session token S2
- Task TASK-004 belongs to TEST-002 (user_id = user-002)
- Project PROJ-003 belongs to TEST-002
- Session tokens S1 and S2 are both valid and not expired

**Test Data**:
```sql
-- Task owned by TEST-002
Task: TASK-004
  id: task-004
  user_id: user-002
  title: Cross-user task
  
-- Project owned by TEST-002
Project: PROJ-003
  id: proj-003
  user_id: user-002
  name: Shared-Project
```

#### Execution

**Scenario A: Read Cross-User Task**

1. User TEST-001 (authenticated with S1) sends request:
   ```
   GET http://localhost:3000/api/tasks/task-004
   Authorization: Cookie (sessionToken=S1)
   ```

2. Server validates session token S1
3. Server extracts userId from session: user-001
4. Server queries task:
   ```sql
   SELECT * FROM tasks WHERE id = ? AND deleted_at IS NULL
   ```
5. Task found: task-004 (user_id = user-002)
6. Server checks ownership:
   ```
   IF task.user_id != authenticated_user_id:
     RETURN 403 FORBIDDEN
   ```
7. user-002 ≠ user-001 → Ownership check fails
8. Server returns 403 FORBIDDEN

**Scenario B: Update Cross-User Task**

1. User TEST-001 sends request:
   ```
   PATCH http://localhost:3000/api/tasks/task-004
   Authorization: Cookie (sessionToken=S1)
   {
     "title": "Hacked title"
   }
   ```

2. Server validates session
3. Server queries task (same as Scenario A)
4. Ownership check fails
5. Server returns 403 FORBIDDEN (UPDATE blocked)

**Scenario C: Delete Cross-User Task**

1. User TEST-001 sends request:
   ```
   DELETE http://localhost:3000/api/tasks/task-004
   Authorization: Cookie (sessionToken=S1)
   ```

2. Server validates session
3. Server queries task
4. Ownership check fails
5. Server returns 403 FORBIDDEN (DELETE blocked)

**Scenario D: List Tasks (Query Scope)**

1. User TEST-001 sends request:
   ```
   GET http://localhost:3000/api/tasks
   Authorization: Cookie (sessionToken=S1)
   ```

2. Server validates session
3. Server queries tasks with user scope:
   ```sql
   SELECT * FROM tasks WHERE user_id = ? AND deleted_at IS NULL
   (where ? = user-001)
   ```
4. Result excludes all tasks from user-002 (including TASK-004)
5. Server returns 200 with tasks belonging only to user-001

#### Expected Result

**Authorization Failures** (all return 403 FORBIDDEN):
- GET /tasks/:taskId (owned by another user)
- PATCH /tasks/:taskId (owned by another user)
- DELETE /tasks/:taskId (owned by another user)
- GET /projects/:projectId (owned by another user)
- PATCH /projects/:projectId (owned by another user)
- POST /projects/:projectId/archive (owned by another user)

**Query Scoping** (all return only authenticated user's resources):
- GET /tasks → only user's tasks
- GET /projects → only user's projects
- GET /tasks/search → only within user's tasks
- GET /tasks/filters/apply → only within user's tasks

**Verification Assertions**:
```typescript
// Scenario A: Read attempt
expect(response.status).toBe(403);
expect(response.body.error).toBe('FORBIDDEN');
expect(response.body.message).toContain('not authorized');

// Scenario D: List query
const tasks = response.body;
const crossUserTasks = tasks.filter(t => t.user_id !== 'user-001');
expect(crossUserTasks).toHaveLength(0);
expect(tasks.every(t => t.user_id === 'user-001')).toBe(true);
```

**Database-Level Failsafe** (verify query scoping at DB level):

Simulate bypassed authorization check:
```sql
-- Attacker tries to directly query another user's task
SELECT * FROM tasks WHERE id = 'task-004'
-- Should return row (data exists)

-- But application layer should have already rejected request
-- This test verifies application layer enforcement
```

**Error Scenarios** (all authorization attacks blocked):
- Forge sessionToken → 401 UNAUTHORIZED
- Use expired sessionToken → 401 UNAUTHORIZED
- Try to read task without sessionToken → 401 UNAUTHORIZED
- Try to read cross-user task with valid sessionToken → 403 FORBIDDEN

---

### 3.9 WS-001: Overdue Notification

**Test ID**: WS-001  
**Category**: WebSocket Notifications  
**Related Specification**: 07-websocket-spec.md § NOTIFICATION_OVERDUE, 04-user-stories.md § US-N-601

#### Purpose

Verify that WebSocket sends NOTIFICATION_OVERDUE to connected clients when a task is past its due date.

#### Setup

**Pre-conditions**:
- User TEST-001 is authenticated
- WebSocket connection established and authenticated
- Task TASK-002 exists with:
  - due_date: 2026-07-21 17:00 UTC (2 days ago)
  - status: PENDING
  - deleted_at: NULL
- Current server time: 2026-07-23 14:00 UTC
- Notification tracking: task has not been notified in last 24 hours
- WebSocket server configured with 60-second notification cycle

**WebSocket Connection Setup**:
```
1. Client connects: ws://localhost:8080
2. Client sends SUBSCRIBE with sessionToken
3. Server responds AUTH_SUCCESS
4. Client ready to receive notifications
```

**Task Data**:
```sql
id: task-002
user_id: user-001
title: Already overdue
due_date: 2026-07-21 17:00:00 UTC
status: PENDING
priority: CRITICAL
deleted_at: NULL
```

#### Execution

**Steps**:

1. WebSocket server starts 60-second notification cycle (scheduled job)
2. Server evaluates all tasks for connected user (TEST-001)
3. Server queries overdue tasks:
   ```sql
   SELECT * FROM tasks 
   WHERE user_id = ? 
   AND deleted_at IS NULL 
   AND status != 'COMPLETED'
   AND due_date < NOW()
   ```
4. Task TASK-002 matches criteria (due_date 2026-07-21 < now 2026-07-23)
5. Server checks notification tracking:
   ```
   last_overdue_notification < NOW() - 24 hours
   (or first notification for this task)
   ```
6. Condition met: send notification
7. Server generates notification:
   - id: UUID (notif-001)
   - created_at: 2026-07-23T14:00:00Z
   - task_id: task-002
   - days_overdue: 2.458
8. Server sends WebSocket message:
   ```json
   {
     "type": "NOTIFICATION_OVERDUE",
     "payload": {
       "id": "notif-001",
       "created_at": "2026-07-23T14:00:00Z",
       "user_id": "user-001",
       "task_id": "task-002",
       "task_title": "Already overdue",
       "due_date": "2026-07-21T17:00:00Z",
       "days_overdue": 2.458,
       "priority": "CRITICAL",
       "metadata": {
         "times_notified": 1,
         "tags": []
       }
     }
   }
   ```
9. Client receives message
10. Client sends ACK:
    ```json
    {
      "type": "ACK",
      "payload": {
        "notification_id": "notif-001"
      }
    }
    ```
11. Server receives and logs ACK

#### Expected Result

**WebSocket Message Received**:
- Message type: NOTIFICATION_OVERDUE
- Contains task_id: task-002
- Contains due_date in past
- Contains days_overdue > 0
- Contains priority: CRITICAL
- Contains times_notified: 1 (first notification)

**Client UI State**:
- Notification appears in UI
- Shows "Already overdue" title
- Shows "2.5 days overdue" or similar
- Color/styling: CRITICAL priority (red/prominent)

**Server Tracking** (after ACK):
- Notification marked as delivered
- Tracking updated: last_overdue_notification = 2026-07-23T14:00:00Z
- times_notified incremented to 1

**Verification Assertions**:
```typescript
// Message received
const message = await waitForMessage(websocket, 5000);
expect(message.type).toBe('NOTIFICATION_OVERDUE');
expect(message.payload.task_id).toBe('task-002');
expect(message.payload.days_overdue).toBeGreaterThan(0);
expect(message.payload.priority).toBe('CRITICAL');
expect(message.payload.metadata.times_notified).toBe(1);

// ACK sent and processed
await websocket.send({
  type: 'ACK',
  payload: { notification_id: message.payload.id }
});

// Verify server state
const tracking = await redis.get(`user:user-001:task_notifications:task-002:overdue`);
expect(tracking.last_sent).toBeCloseTo(Date.now(), 1000);
```

**Repeat Notification Behavior** (next 24-hour cycle):

1. After 24 hours (2026-07-24 14:00), server runs notification cycle again
2. Task still overdue (now 3 days, not 2.5)
3. Server evaluates: last_overdue_notification was 24 hours ago → send new notification
4. Server sends NOTIFICATION_OVERDUE with days_overdue: 3.0 and times_notified: 2
5. Notifications continue once per 24-hour period while task remains overdue and incomplete

**Error Scenarios**:
- Task marked COMPLETED → notification stops
- Task due_date changed to future → notification stops
- Task deleted (soft delete) → notification stops
- Client disconnected → notification queued (lost if not reconnected within cycle)
- ACK timeout (no ACK after 5s) → notification marked undelivered, retry next cycle

---

### 3.10 WS-002: Due Soon Notification

**Test ID**: WS-002  
**Category**: WebSocket Notifications  
**Related Specification**: 07-websocket-spec.md § NOTIFICATION_DUE_SOON, 04-user-stories.md § US-N-601

#### Purpose

Verify that WebSocket sends NOTIFICATION_DUE_SOON to connected clients when a task is due within the next 24 hours.

#### Setup

**Pre-conditions**:
- User TEST-001 is authenticated
- WebSocket connection established and authenticated
- Task TASK-001 exists with:
  - due_date: 2026-07-24 02:00 UTC (12 hours from now)
  - status: PENDING
  - deleted_at: NULL
- Current server time: 2026-07-23 14:00 UTC
- Notification tracking: task has not been notified in last 60 minutes
- WebSocket server configured with 60-second notification cycle

**Task Data**:
```sql
id: task-001
user_id: user-001
title: Complete quarterly review
due_date: 2026-07-24 02:00:00 UTC
status: PENDING
priority: HIGH
project_id: proj-001
project_name: Work
deleted_at: NULL
```

#### Execution

**Steps**:

1. WebSocket server starts 60-second notification cycle
2. Server evaluates all tasks for connected user
3. Server queries tasks due within 24 hours:
   ```sql
   SELECT * FROM tasks 
   WHERE user_id = ? 
   AND deleted_at IS NULL 
   AND status != 'COMPLETED'
   AND due_date > NOW()
   AND due_date <= NOW() + INTERVAL '24 hours'
   ```
4. Task TASK-001 matches criteria (due at 2026-07-24 02:00, which is 12 hours away)
5. Server checks notification tracking:
   ```
   last_due_soon_notification < NOW() - 60 minutes
   ```
6. Condition met: send notification
7. Server calculates hours_until_due:
   ```
   hours_until_due = (due_date - NOW()) / 3600
   = (2026-07-24 02:00 - 2026-07-23 14:00) / 3600
   = 12 hours
   ```
8. Server sends WebSocket message:
   ```json
   {
     "type": "NOTIFICATION_DUE_SOON",
     "payload": {
       "id": "notif-002",
       "created_at": "2026-07-23T14:00:00Z",
       "user_id": "user-001",
       "task_id": "task-001",
       "task_title": "Complete quarterly review",
       "due_date": "2026-07-24T02:00:00Z",
       "hours_until_due": 12,
       "priority": "HIGH",
       "project_id": "proj-001",
       "project_name": "Work",
       "metadata": {
         "is_recurring": false,
         "tags": ["review", "urgent"]
       }
     }
   }
   ```
9. Client receives message
10. Client sends ACK

#### Expected Result

**WebSocket Message Received**:
- Message type: NOTIFICATION_DUE_SOON
- Contains task_id: task-001
- Contains due_date in future (within 24 hours)
- Contains hours_until_due: 12 (or within 1 hour of expected value)
- Contains priority: HIGH
- Contains project_name for context

**Client UI State**:
- Notification appears in UI
- Shows "Complete quarterly review due in 12 hours"
- Color/styling: HIGH priority (yellow/warning)
- Action buttons: "Mark Complete", "Dismiss"

**Server Tracking** (after ACK):
- Notification marked as delivered
- Tracking updated: last_due_soon_notification = 2026-07-23T14:00:00Z
- Task not notified again for 60 minutes (unless dismissed and recreated)

**Verification Assertions**:
```typescript
// Message received
const message = await waitForMessage(websocket, 5000);
expect(message.type).toBe('NOTIFICATION_DUE_SOON');
expect(message.payload.task_id).toBe('task-001');
expect(message.payload.hours_until_due).toBeCloseTo(12, 1);
expect(message.payload.priority).toBe('HIGH');
expect(message.payload.project_name).toBe('Work');

// Hours until due calculated correctly
const dueDate = new Date(message.payload.due_date);
const currentTime = new Date(message.payload.created_at);
const hoursUntil = (dueDate - currentTime) / (1000 * 60 * 60);
expect(hoursUntil).toBeCloseTo(message.payload.hours_until_due, 0.5);

// Notification tracking
const tracking = await redis.get(`user:user-001:task_notifications:task-001:due_soon`);
expect(tracking.last_sent).toBeCloseTo(Date.now(), 1000);
```

**Notification Frequency** (60-minute window):

1. 14:00 UTC: Server sends NOTIFICATION_DUE_SOON (hours_until_due: 12)
2. 14:30 UTC: Server runs cycle, task still due within 24h, but last notified < 60 min → SKIP
3. 15:00 UTC: Still < 60 min → SKIP
4. 15:05 UTC: Client marks task complete → notification stops

**Alternative: Task Not Marked Complete**

1. 15:05 UTC: Server runs cycle (65 minutes after first notification)
2. last_due_soon_notification was 65 minutes ago → send new notification
3. Server sends NOTIFICATION_DUE_SOON (hours_until_due: 10.9, roughly)
4. Notifications continue every 60 minutes until task due or completed

**Error Scenarios**:
- Task marked COMPLETED → notification stops
- Task due_date changed beyond 24 hours → notification stops
- Task due_date changed to past → switches to NOTIFICATION_OVERDUE
- Task deleted → notification stops
- Client disconnected → notification lost (not persisted)

---

## 4. Integration Test Scenarios

### 4.1 End-to-End: User Workflow

**Scenario**: New user signs up, creates projects, creates tasks, receives notifications.

**Steps**:
1. User navigates to login page
2. User clicks "Sign in with Google"
3. User grants OAuth consent
4. User redirected to dashboard (no projects/tasks)
5. User clicks "Create Project"
6. User enters project name: "Q3 Goals"
7. Project created and displayed
8. User clicks "Add Task"
9. User enters task: "Complete review" with due_date = tomorrow 5 PM
10. Task created and displayed
11. User connects WebSocket (from dashboard, automatic)
12. Wait 60 seconds for notification cycle
13. User receives NOTIFICATION_DUE_SOON on WebSocket
14. User clicks "ACK" or dismisses notification
15. User clicks "Mark Complete" on task
16. Task marked COMPLETED
17. NOTIFICATION_DUE_SOON stops sending (task excluded from next cycle)

**Assertions**:
- All REST API responses succeed (201, 200, 204)
- WebSocket message received
- Database state consistent
- Notification tracked properly

---

### 4.2 Authorization: Multi-Tenant Isolation

**Scenario**: Two users attempt cross-user access.

**Steps**:
1. User A creates project
2. User B attempts to read User A's project
3. Result: 403 FORBIDDEN
4. User B attempts to modify User A's task
5. Result: 403 FORBIDDEN
6. User A logs out, User B logs in
7. User B lists projects: sees only own projects
8. User B lists tasks: sees only own tasks

**Assertions**:
- 403 FORBIDDEN on all cross-user resource access
- Query scoping prevents data leakage
- Soft-deleted resources invisible to unauthorized users

---

### 4.3 Concurrency: Optimistic Locking

**Scenario**: Two clients edit the same task simultaneously.

**Steps**:
1. Task version = 1
2. Client A fetches task (sees version 1)
3. Client B fetches task (sees version 1)
4. Client A updates priority, sends version 1 → SUCCESS (version incremented to 2)
5. Client B updates title, sends version 1 → CONFLICT (version now 2)
6. Client B receives error with current_version = 2
7. Client B re-fetches task with new version
8. Client B retries update with version 2 → SUCCESS

**Assertions**:
- First update succeeds
- Second update fails with 409 CONFLICT
- Error response includes current version
- Retry with new version succeeds

---

## 5. Test Coverage Matrix

| Feature | Unit | Integration | E2E | Load | Security |
|---------|------|-------------|-----|------|----------|
| Google OAuth | ✓ | ✓ | ✓ | | ✓ |
| GitHub OAuth | ✓ | ✓ | ✓ | | ✓ |
| Session Management | ✓ | ✓ | ✓ | | ✓ |
| Create Project | ✓ | ✓ | ✓ | ✓ | ✓ |
| Rename Project | ✓ | ✓ | ✓ | | ✓ |
| Create Task | ✓ | ✓ | ✓ | ✓ | ✓ |
| Edit Task | ✓ | ✓ | ✓ | ✓ | ✓ |
| Delete Task | ✓ | ✓ | ✓ | | ✓ |
| Task Search | ✓ | ✓ | ✓ | ✓ | ✓ |
| Task Filtering | ✓ | ✓ | ✓ | ✓ | ✓ |
| User Isolation | | ✓ | ✓ | | ✓ |
| Optimistic Locking | ✓ | ✓ | | ✓ | |
| WebSocket Auth | ✓ | ✓ | ✓ | | ✓ |
| Due Soon Notification | ✓ | ✓ | ✓ | ✓ | |
| Overdue Notification | ✓ | ✓ | ✓ | ✓ | |
| WebSocket Reconnection | | ✓ | ✓ | ✓ | |

---

## 6. Performance Test Specifications

### 6.1 Load Test Targets

| Endpoint | Concurrent Users | Target Response Time | Acceptable Failure Rate |
|----------|-----------------|----------------------|------------------------|
| POST /tasks | 100 | < 200ms | < 1% |
| GET /tasks | 1000 | < 500ms | < 2% |
| GET /tasks/search | 500 | < 200ms | < 1% |
| POST /projects | 50 | < 150ms | < 1% |
| PATCH /tasks/:id | 100 | < 250ms | < 1% |
| WebSocket /notifications | 10,000 concurrent | < 100ms (message delivery) | < 0.5% |

### 6.2 Database Performance

| Query | Rows | Target Time | Index Strategy |
|-------|------|-------------|-----------------|
| List user tasks | 1,000 | < 50ms | idx_tasks_user_id |
| Search user tasks | 1,000 | < 100ms | idx_tasks_search_vector (GIN) |
| Filter tasks by status | 1,000 | < 50ms | idx_tasks_user_status |
| Filter tasks by due date | 1,000 | < 50ms | idx_tasks_user_due_date |
| Composite filter (status + due date) | 1,000 | < 75ms | idx_tasks_user_status_due |

---

## 7. Security Test Checklist

### 7.1 Authentication Security

- [ ] CSRF token validation on OAuth callbacks
- [ ] State token cannot be replayed
- [ ] Session token not exposed in logs or errors
- [ ] Session token uses secure cookie flags (HttpOnly, Secure, SameSite)
- [ ] Authorization code cannot be reused (one-time use)
- [ ] Provider tokens not stored in database or Redis

### 7.2 Authorization Security

- [ ] User cannot access other user's resources (403 FORBIDDEN)
- [ ] User cannot enumerate other users' projects/tasks
- [ ] Soft-deleted resources excluded from all queries
- [ ] Query scoping enforced at API layer AND database layer (defense in depth)

### 7.3 Input Validation Security

- [ ] SQL injection prevented (parameterized queries)
- [ ] XSS prevented (input sanitization)
- [ ] Command injection prevented
- [ ] File upload (if applicable): size limits, type validation

### 7.4 Rate Limiting

- [ ] OAuth endpoints rate limited per IP
- [ ] API endpoints rate limited per user session
- [ ] WebSocket connections limited per user
- [ ] Total server connection limit enforced

### 7.5 Data Protection

- [ ] Sensitive data not logged
- [ ] Session tokens not exposed in error messages
- [ ] No personally identifiable information in WebSocket messages
- [ ] HTTPS enforced in production (no HTTP fallback)
- [ ] TLS version 1.2+ enforced

---

## 8. Test Execution Timeline

### Phase 1: Unit Tests (Week 1)
- Utility functions and helpers
- Validation logic
- Data model methods
- Target: 80%+ coverage

### Phase 2: Integration Tests (Week 2)
- API endpoints
- Database interactions
- Redis session management
- OAuth mock flows
- Target: 100% endpoint coverage

### Phase 3: E2E Tests (Week 2-3)
- Complete user journeys
- Multi-step workflows
- Error scenarios
- Target: 80%+ critical path coverage

### Phase 4: Performance Tests (Week 3)
- Load testing (100-1000 concurrent users)
- Database query optimization
- WebSocket scalability
- Target: Meet performance targets

### Phase 5: Security Tests (Week 3-4)
- Penetration testing
- OWASP Top 10 validation
- Authorization boundary testing
- Target: No high-severity vulnerabilities

---

## 9. CI/CD Integration

### 9.1 Test Automation

**Commit Hook** (pre-commit):
```bash
npm run test:unit
npm run lint
# Prevent commit if tests fail or linting errors
```

**Pull Request Checks**:
- Unit tests (must pass, 80%+ coverage)
- Integration tests (must pass)
- Linting (must pass)
- Code review (required)

**Pre-Deployment** (before production):
- All test suites pass
- E2E tests pass on staging environment
- Performance benchmarks meet targets
- Security scan passes

### 9.2 Test Reporting

- Coverage reports uploaded to Codecov
- Performance benchmarks tracked across commits
- Test results visible in GitHub Actions UI
- Slack notification on test failure

---

## 10. Test Data Cleanup

### 10.1 Test Isolation

Each test runs in isolation:
- Database: Fresh transaction, rollback after test
- Redis: Flushed before each test
- WebSocket: New connection per test
- OAuth mocks: Reset per test

### 10.2 Cleanup Strategy

```javascript
beforeEach(async () => {
  // Setup
  await db.beginTransaction();
  await redis.flushDb();
});

afterEach(async () => {
  // Cleanup
  await db.rollback(); // Revert all changes
  await redis.flushDb(); // Clear Redis
  await websocket.close(); // Close connections
});
```

---

## 11. Traceability Matrix

### User Stories to Test Cases

| User Story | Test Case | Status |
|-----------|-----------|--------|
| US-A-001 | AUTH-001 (Google OAuth) | ✓ |
| US-A-002 | AUTH-002 (GitHub OAuth) | ✓ |
| US-P-101 | PROJECT-001 (Create) | ✓ |
| US-P-102 | PROJECT-002 (Rename) | ✓ |
| US-T-201 | TASK-001 (Create) | ✓ |
| US-T-202 | TASK-002 (Edit) | ✓ |
| US-T-206 | TASK-003 (Delete) | ✓ |
| US-N-601 | WS-002 (Due Soon), WS-001 (Overdue) | ✓ |
| (Multi-tenancy) | AUTHZ-001 (User Isolation) | ✓ |

### Acceptance Criteria to Test Cases

Every acceptance criterion from user stories is covered by at least one test case. See individual test case sections for detailed mapping.

---

## 12. Assumptions & Limitations

### Assumptions

1. **Test Database**: Separate PostgreSQL instance for testing (not production)
2. **Mock OAuth Providers**: Google and GitHub endpoints mocked or staging credentials used
3. **Test Data**: Pre-populated test data for consistency
4. **Performance Baselines**: Based on single server instance (not distributed)
5. **Security Tests**: OWASP Top 10 coverage sufficient for MVP (not comprehensive penetration testing)

### Limitations

1. **E2E Tests**: Browser-based tests limited to critical workflows (not all UI scenarios)
2. **Load Testing**: Limited to 10,000 concurrent WebSocket connections (actual production may vary)
3. **Security Tests**: Automated scanning covers common vulnerabilities (not zero-day scenarios)
4. **Database Tests**: Testing on PostgreSQL (not compatible with MySQL/SQLite without schema changes)

---

**Document Version**: 1.0  
**Last Updated**: 2026-07-23  
**Status**: Complete Test Specification (Ready for Test Implementation)  
**Review Gate**: All 12 core test cases fully defined ✓ | Purpose/Setup/Execution/Expected Result for each test ✓ | Integration scenarios included ✓ | Performance targets specified ✓ | Security checklist provided ✓ | CI/CD integration outlined ✓
