# Implementation Plan

## Overview

This document defines the phased implementation strategy for the Personal To-Do Manager MVP, breaking the project into 9 sequential phases with clear inputs, outputs, success criteria, and validation strategies.

**Methodology**: Test-Driven Development (TDD) with continuous integration.

**Timeline Estimate**: 8-10 weeks (assuming 2 full-time developers).

**Specification References**: All phases map to prior specifications (01-08):
- 01-product-specification.md (product vision, requirements)
- 02-domain-model.md (domain events, aggregates)
- 03-data-model.md (database schema)
- 04-user-stories.md (functional requirements)
- 05-api-contract.md (API endpoints)
- 06-authentication.md (auth flows)
- 07-websocket-spec.md (real-time messaging)
- 08-testing-spec.md (test cases, coverage targets)

---

## Phase 1: Project Setup

**Duration**: 2-3 days  
**Team Size**: 1 developer  
**Prerequisite**: None (starting phase)

### 1.1 Inputs

**Requirements**:
- Development environment setup guide
- CI/CD pipeline configuration
- Dependency and tool decisions

**Decisions Required**:
- Backend framework: Node.js + Express.js or Fastify
- Frontend framework: React 18+
- Database: PostgreSQL 14+
- Caching/Sessions: Redis
- WebSocket library: Socket.IO or ws
- Testing frameworks: Jest + Supertest

### 1.2 Outputs

**Deliverables**:
1. Git repository initialized with .gitignore, README.md
2. Backend project structure:
   ```
   /backend
     /src
       /routes
       /middleware
       /services
       /models
       /utils
       /config
     /tests
     package.json
     tsconfig.json
     .env.example
   ```
3. Frontend project structure:
   ```
   /frontend
     /src
       /components
       /pages
       /hooks
       /services
       /styles
     /tests
     package.json
     tsconfig.json
     .env.example
   ```
4. CI/CD pipeline (GitHub Actions):
   - Lint job (ESLint, Prettier)
   - Unit test job (Jest)
   - Integration test job
   - Build job
5. Docker Compose configuration:
   - PostgreSQL container
   - Redis container
   - Backend service
   - Frontend service (dev server)
6. Environment configuration files (.env.example, .env.test, .env.prod)
7. Development setup documentation

### 1.3 Success Criteria

- [ ] Repository cloned and all dependencies installed
- [ ] `npm run dev` starts backend on http://localhost:3000
- [ ] `npm run dev` starts frontend on http://localhost:3001
- [ ] PostgreSQL and Redis accessible locally
- [ ] `npm run test` runs and passes (smoke test only)
- [ ] `npm run lint` runs without errors
- [ ] CI/CD pipeline runs successfully on first commit
- [ ] Developer can create a branch and run full pipeline

### 1.4 Manual Validation

**Checklist**:
- [ ] Clone repo, run `npm install` in backend/ and frontend/
- [ ] Backend starts: `npm run dev` → "Server running on http://localhost:3000"
- [ ] Frontend starts: `npm run dev` → "Compiled successfully" (React)
- [ ] Verify PostgreSQL container running: `docker ps | grep postgres`
- [ ] Verify Redis container running: `docker ps | grep redis`
- [ ] Connect to PostgreSQL: `psql -U postgres -h localhost` (verify connection)
- [ ] Connect to Redis: `redis-cli ping` (response: "PONG")
- [ ] Stop containers: `docker-compose down` (all stopped cleanly)
- [ ] Restart containers: `docker-compose up -d` (all start without errors)

### 1.5 Automated Validation

**Tests/Checks**:
```bash
# Linting
npm run lint
# Expected: No errors, 0 warnings (or only existing)

# Type checking
npm run type-check
# Expected: No TypeScript errors

# Dependency audit
npm audit
# Expected: 0 high/critical vulnerabilities

# Build
npm run build
# Expected: Build succeeds, artifacts in dist/ folder

# Test
npm run test -- --passWithNoTests
# Expected: No import errors, basic smoke tests pass
```

**CI/CD Checks**:
- Linting passes in GitHub Actions
- Build succeeds
- No dependency conflicts

---

## Phase 2: Database Setup

**Duration**: 3-4 days  
**Team Size**: 1 developer  
**Prerequisite**: Phase 1 (project setup)

### 2.1 Inputs

**Specifications**:
- 03-data-model.md (full database schema, indexes, constraints)

**Decisions**:
- Migration framework: db-migrate, Knex.js, or Prisma migrations
- Seed data approach: SQL seeds or application-level seeding

### 2.2 Outputs

**Deliverables**:

1. **Migration Files** (using chosen framework):
   ```
   /backend/migrations
     001-create-users-table.sql
     002-create-projects-table.sql
     003-create-tasks-table.sql
     004-create-task-project-junction.sql
     005-create-notifications-table.sql
     006-create-task-audit-table.sql
     007-create-indexes.sql
   ```

2. **Database Schema**:
   - Users table (9 columns, 3 constraints, 2 unique indexes)
   - Projects table (9 columns, 2 constraints)
   - Tasks table (11 columns, TSVECTOR column, version field, 8 indexes)
   - Task_Project junction table (many-to-many)
   - Notifications table (13 columns with JSONB)
   - Task_Audit table (audit trail for conflict detection)

3. **Indexes** (14 total):
   - idx_tasks_user_id (B-tree)
   - idx_tasks_user_due_date (composite B-tree)
   - idx_tasks_user_priority (composite B-tree)
   - idx_tasks_user_status (composite B-tree)
   - idx_tasks_user_status_due (composite B-tree)
   - idx_tasks_search_vector (GIN for full-text)
   - idx_tasks_deleted_at (B-tree for soft deletes)
   - idx_tasks_version (B-tree for optimistic locking)
   - idx_projects_user_id
   - idx_projects_user_name
   - idx_notifications_user_id
   - idx_task_project_task_id
   - idx_task_project_project_id
   - idx_task_audit_task_id

4. **Seed Data Script**:
   - 4 test users (alex, jordan, casey, sam)
   - 3 test projects (Work, Personal, Shared)
   - 10 test tasks (various statuses, due dates, priorities)
   - Script file: `/backend/seeds/dev-seed.ts`

5. **Database Connection Module**:
   - Connection pool configuration
   - Connection retry logic
   - Health check endpoint: `GET /health/db`

6. **Documentation**:
   - Schema diagram (ASCII or image)
   - Migration instructions
   - Seed data instructions
   - Rollback procedures

### 2.3 Success Criteria

- [ ] Database schema matches 03-data-model.md specification exactly
- [ ] All 14 indexes created successfully
- [ ] All constraints enforced:
  - User email unique per provider tuple
  - Project name unique per user
  - Task title required
  - Soft delete constraints
- [ ] Migration can be applied: `npm run db:migrate up`
- [ ] Migration can be rolled back: `npm run db:migrate down`
- [ ] Seed data loads: `npm run db:seed`
- [ ] Seed data can be cleared: `npm run db:seed:clear`
- [ ] SELECT queries return expected rows (test queries)
- [ ] Performance targets met (see 08-testing-spec.md):
  - List 1000 tasks: < 50ms
  - Full-text search 1000 tasks: < 100ms
  - Filter by status 1000 tasks: < 50ms
- [ ] Health check endpoint accessible: `GET /health/db` → 200 OK

### 2.4 Manual Validation

**Checklist**:
- [ ] Connect to PostgreSQL: `psql -U postgres -h localhost -d todo_dev`
- [ ] List tables: `\dt` (verify all 6 tables exist)
- [ ] Check users table structure: `\d users` (verify 9 columns)
- [ ] Check indexes: `\di` (verify 14 indexes listed)
- [ ] Query test data: `SELECT COUNT(*) FROM users;` (expect 4 test users)
- [ ] Full-text search works: `SELECT * FROM tasks WHERE search_vector @@ plainto_tsquery('review');`
- [ ] Soft delete works: `SELECT * FROM tasks WHERE deleted_at IS NULL;` (active only)
- [ ] Composite index used: `EXPLAIN SELECT * FROM tasks WHERE user_id = '...' AND status = 'PENDING';` (see index scan)
- [ ] Constraints enforced: Try inserting duplicate email, expect error
- [ ] Foreign keys work: Try orphaning a task, expect error or cascade behavior
- [ ] Version field works: `SELECT version FROM tasks WHERE id = '...';` (expect 1)

**Query Performance Validation**:
```sql
-- Time all queries, verify < target time
\timing

-- List tasks (should use idx_tasks_user_id)
SELECT * FROM tasks WHERE user_id = 'abc123' AND deleted_at IS NULL LIMIT 100;
-- Expected: < 50ms with 1000 rows

-- Full-text search (should use idx_tasks_search_vector)
SELECT * FROM tasks WHERE search_vector @@ plainto_tsquery('complete review') LIMIT 100;
-- Expected: < 100ms with 1000 rows

-- Filter by status and due date (should use idx_tasks_user_status_due)
SELECT * FROM tasks WHERE user_id = 'abc123' AND status = 'PENDING' AND due_date > NOW() AND deleted_at IS NULL;
-- Expected: < 75ms with 1000 rows
```

### 2.5 Automated Validation

**Tests** (integration tests):

```typescript
describe('Database Schema', () => {
  test('users table has required columns', async () => {
    const schema = await db.query(`
      SELECT column_name FROM information_schema.columns 
      WHERE table_name = 'users'
    `);
    expect(schema.rows).toHaveLength(9);
    expect(schema.rows.map(r => r.column_name)).toContain('id');
    expect(schema.rows.map(r => r.column_name)).toContain('email');
  });

  test('all 14 indexes exist', async () => {
    const indexes = await db.query(`
      SELECT indexname FROM pg_indexes WHERE schemaname = 'public'
    `);
    expect(indexes.rows).toHaveLength(14);
  });

  test('full-text search vector works', async () => {
    const result = await db.query(`
      INSERT INTO tasks (user_id, title, description, search_vector)
      VALUES ('test-user', 'Complete review', 'Annual review', 
              to_tsvector('english', 'Complete review Annual review'))
      RETURNING id, search_vector
    `);
    expect(result.rows[0].search_vector).toBeDefined();
  });

  test('soft delete constraint works', async () => {
    const task = await db.query(`
      SELECT * FROM tasks WHERE deleted_at IS NULL LIMIT 1
    `);
    expect(task.rows.length).toBeGreaterThan(0);
    expect(task.rows[0].deleted_at).toBeNull();
  });

  test('version field defaults to 1', async () => {
    const result = await db.query(`
      INSERT INTO tasks (user_id, title) VALUES ('test', 'New task')
      RETURNING version
    `);
    expect(result.rows[0].version).toBe(1);
  });
});

describe('Database Performance', () => {
  test('list tasks with index performs < 50ms', async () => {
    const start = Date.now();
    await db.query(`
      SELECT * FROM tasks WHERE user_id = 'test' AND deleted_at IS NULL LIMIT 100
    `);
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(50);
  });

  test('full-text search performs < 100ms', async () => {
    const start = Date.now();
    await db.query(`
      SELECT * FROM tasks 
      WHERE search_vector @@ plainto_tsquery('test')
      LIMIT 100
    `);
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(100);
  });
});
```

**CI/CD Checks**:
```bash
# Migration validation
npm run db:migrate:validate
# Expected: All migrations check syntax, no errors

# Seed validation
npm run db:seed:validate
# Expected: Seed data passes constraints

# Schema match
npm run db:schema:verify
# Expected: Current schema matches specification
```

---

## Phase 3: Authentication

**Duration**: 4-5 days  
**Team Size**: 1-2 developers  
**Prerequisite**: Phase 1 (project setup), Phase 2 (database)

### 3.1 Inputs

**Specifications**:
- 06-authentication.md (OAuth flows, session management, threat analysis)

**Decisions**:
- OAuth library: passport.js, Auth0, or custom implementation
- Session store: Redis (already selected in Phase 1)
- JWT vs. Session tokens: Session tokens with Redis (per spec)

**External Configuration**:
- Google OAuth credentials (client ID, client secret)
- GitHub OAuth credentials (client ID, client secret)

### 3.2 Outputs

**Deliverables**:

1. **OAuth Endpoints**:
   - `POST /auth/oauth/google/callback` (handles Google authorization code)
   - `POST /auth/oauth/github/callback` (handles GitHub authorization code)
   - `GET /auth/me` (returns authenticated user profile)
   - `POST /auth/logout` (destroys session)

2. **Session Management**:
   - Session creation in Redis with 30-day TTL
   - Session validation middleware
   - Rolling window TTL refresh
   - Session destruction on logout

3. **OAuth Implementation**:
   - Google OAuth flow:
     - Redirect to `https://accounts.google.com/o/oauth2/v2/auth`
     - Token exchange with `https://oauth2.googleapis.com/token`
     - User profile fetch from `https://www.googleapis.com/oauth2/v1/userinfo`
   - GitHub OAuth flow:
     - Redirect to `https://github.com/login/oauth/authorize`
     - Token exchange with `https://github.com/login/oauth/access_token`
     - User profile + emails fetch from `https://api.github.com/user` and `https://api.github.com/user/emails`

4. **User Persistence**:
   - User creation on first OAuth
   - User lookup by (provider, provider_user_id) tuple
   - Idempotency: same OAuth login returns existing user
   - User data fields: id, email, auth_provider, provider_user_id, created_at, updated_at

5. **Security Controls**:
   - State token validation on OAuth callback
   - CSRF protection (SameSite=Strict cookies)
   - Authorization code one-time use (tracked in Redis with 10-min TTL)
   - HttpOnly, Secure, SameSite cookie flags
   - TLS/HTTPS enforcement

6. **Error Handling**:
   - 401 UNAUTHORIZED on invalid/expired session
   - 400 BAD_REQUEST on malformed OAuth callback
   - 409 CONFLICT on duplicate email from different provider
   - Detailed threat analysis per 06-authentication.md

7. **Configuration**:
   - Environment variables: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
   - Session secret: 64-character random string
   - API URLs: configurable for dev/staging/prod

### 3.3 Success Criteria

- [ ] Google OAuth login works end-to-end
  - User redirected to Google consent screen
  - Authorization code exchanged for token
  - User profile retrieved
  - User created in database (first login) or retrieved (subsequent login)
  - Session created in Redis with 30-day TTL
  - Redirect to `/dashboard` with session cookie
- [ ] GitHub OAuth login works end-to-end
  - Same flow as Google, with GitHub endpoints
- [ ] Session validation works
  - Valid session token accepted
  - Expired session token rejected (401)
  - Invalid session token rejected (401)
- [ ] Logout destroys session
  - Session deleted from Redis
  - Set-Cookie with Max-Age=0 sent
  - Subsequent requests with token return 401
- [ ] Multi-provider support
  - Same email, different provider: allowed (two separate users)
  - Duplicate (provider, provider_user_id): same user returned
- [ ] All 9 threats from 06-authentication.md mitigated
  - CSRF: state token validation
  - MITM: HTTPS enforcement
  - Code reuse: one-time use with Redis
  - Session fixation: regeneration on auth
  - Session hijacking: secure flags on cookies
  - Malicious provider: JWT signature validation
  - Provider outage: multiple providers supported
  - Privilege escalation: authorization checks per endpoint
  - Credential stuffing: no passwords (OAuth only)

### 3.4 Manual Validation

**Checklist**:
- [ ] Navigate to `/auth/login` page (frontend, created in Phase 8)
- [ ] Click "Sign in with Google" button
- [ ] Redirected to Google consent screen (or mock)
- [ ] Grant permission
- [ ] Redirected back to application
- [ ] Logged in as authenticated user
- [ ] Check browser cookies: session cookie present, HttpOnly flag set, Secure flag set
- [ ] Check Redis: session key exists with correct TTL
- [ ] Check database: user created with email, provider, provider_user_id
- [ ] Click "Sign out" button
- [ ] Session cookie cleared
- [ ] Redirect to login page
- [ ] Session key removed from Redis
- [ ] Refresh page: redirected to login (not authenticated)
- [ ] Repeat with GitHub OAuth

**Edge Cases**:
- [ ] Attempt to manually forge session token: 401 (invalid token format)
- [ ] Attempt to reuse authorization code: 401 (one-time use enforced)
- [ ] Attempt to modify state token: 400 (validation failed)
- [ ] Attempt cross-site request to OAuth callback: 403 (CSRF protected)

### 3.5 Automated Validation

**Tests** (unit + integration):

```typescript
describe('Authentication - Google OAuth', () => {
  test('AUTH-001: Google OAuth login creates user and session', async () => {
    // Fetch authorization code from Google (mocked)
    const authCode = 'test-auth-code-123';
    
    // Send to callback endpoint
    const response = await request(app)
      .post('/auth/oauth/google/callback')
      .query({ code: authCode, state: 'valid-state-token' })
      .expect(302);

    // Verify redirect
    expect(response.headers.location).toContain('/dashboard');

    // Verify session cookie set
    expect(response.headers['set-cookie']).toBeDefined();
    const sessionCookie = response.headers['set-cookie'][0];
    expect(sessionCookie).toContain('HttpOnly');
    expect(sessionCookie).toContain('Secure');
    expect(sessionCookie).toContain('SameSite=Strict');

    // Verify user created in database
    const user = await db.query(
      'SELECT * FROM users WHERE email = ?',
      ['test@example.com']
    );
    expect(user.rows).toHaveLength(1);
    expect(user.rows[0].auth_provider).toBe('google');

    // Verify session in Redis
    const sessionKey = extractSessionToken(sessionCookie);
    const session = await redis.get(`session:${sessionKey}`);
    expect(session.userId).toBe(user.rows[0].id);
    expect(session.email).toBe('test@example.com');
  });

  test('AUTH-002: GitHub OAuth login works', async () => {
    // Similar structure to Google test, using GitHub endpoints
  });

  test('Session validation rejects expired token', async () => {
    const expiredToken = 'expired-session-token';
    // Mock Redis to return expired session
    await redis.set(
      `session:${expiredToken}`,
      JSON.stringify({ expiresAt: Date.now() - 1000 })
    );

    const response = await request(app)
      .get('/auth/me')
      .set('Cookie', `sessionToken=${expiredToken}`)
      .expect(401);
  });

  test('Logout destroys session', async () => {
    // Create session
    const sessionToken = 'test-session-token';
    await redis.set(
      `session:${sessionToken}`,
      JSON.stringify({ userId: 'test-user', email: 'test@example.com' })
    );

    // Logout
    const response = await request(app)
      .post('/auth/logout')
      .set('Cookie', `sessionToken=${sessionToken}`)
      .expect(302);

    // Verify Set-Cookie with Max-Age=0
    expect(response.headers['set-cookie']).toBeDefined();
    const logoutCookie = response.headers['set-cookie'][0];
    expect(logoutCookie).toContain('Max-Age=0');

    // Verify session removed from Redis
    const session = await redis.get(`session:${sessionToken}`);
    expect(session).toBeNull();
  });

  test('Authorization code cannot be reused', async () => {
    const authCode = 'test-code-123';
    
    // First use: success
    await request(app)
      .post('/auth/oauth/google/callback')
      .query({ code: authCode, state: 'valid-state' })
      .expect(302);

    // Verify code marked as used in Redis (10-min TTL)
    const usedCode = await redis.get(`used_code:${authCode}`);
    expect(usedCode).toBe(true);

    // Second use: failure
    await request(app)
      .post('/auth/oauth/google/callback')
      .query({ code: authCode, state: 'valid-state' })
      .expect(400); // or 401, code already used
  });

  test('CSRF protection: state token validation', async () => {
    const invalidState = 'mismatched-state-token';
    
    const response = await request(app)
      .post('/auth/oauth/google/callback')
      .query({ code: 'auth-code', state: invalidState })
      .expect(400);

    expect(response.body.error).toContain('state');
  });
});

describe('Session Management', () => {
  test('GET /auth/me returns authenticated user', async () => {
    const userId = 'test-user-id';
    const sessionToken = 'test-session-token';

    // Create valid session
    await redis.set(
      `session:${sessionToken}`,
      JSON.stringify({
        userId,
        email: 'test@example.com',
        expiresAt: Date.now() + 1000000
      })
    );

    const response = await request(app)
      .get('/auth/me')
      .set('Cookie', `sessionToken=${sessionToken}`)
      .expect(200);

    expect(response.body.userId).toBe(userId);
    expect(response.body.email).toBe('test@example.com');
  });

  test('Rolling window TTL refresh extends session', async () => {
    const sessionToken = 'test-session-token';
    const expiresAt = Date.now() + 3600000; // 1 hour

    await redis.set(
      `session:${sessionToken}`,
      JSON.stringify({ userId: 'test', expiresAt }),
      'EX',
      3600
    );

    // Make request (triggers TTL refresh)
    await request(app)
      .get('/auth/me')
      .set('Cookie', `sessionToken=${sessionToken}`)
      .expect(200);

    // Check TTL was refreshed (still has ~30 days left)
    const ttl = await redis.ttl(`session:${sessionToken}`);
    expect(ttl).toBeGreaterThan(2500000); // > 29 days in seconds
  });
});
```

**CI/CD Checks**:
```bash
# OAuth endpoints exist
npm run test -- auth.test.ts
# Expected: AUTH-001, AUTH-002 tests pass

# Session validation works
npm run test -- session.test.ts
# Expected: All session tests pass

# Security checks
npm run security:auth
# Expected: No high-severity vulnerabilities
```

---

## Phase 4: Projects

**Duration**: 2-3 days  
**Team Size**: 1 developer  
**Prerequisite**: Phase 3 (authentication)

### 4.1 Inputs

**Specifications**:
- 05-api-contract.md § Project Endpoints (POST, GET, PATCH, POST archive)
- 04-user-stories.md § US-P-101, US-P-102

**Dependencies**:
- Authentication middleware from Phase 3
- Database tables from Phase 2 (projects, projects_users optional)

### 4.2 Outputs

**Deliverables**:

1. **Project CRUD Endpoints**:
   - `POST /api/projects` (create project)
   - `GET /api/projects` (list all projects for user)
   - `GET /api/projects/:projectId` (get single project)
   - `PATCH /api/projects/:projectId` (update project)
   - `POST /api/projects/:projectId/archive` (soft archive)

2. **Project Service Layer**:
   - `createProject(userId, name, description)` → Project
   - `getProjectsByUser(userId)` → Project[]
   - `getProjectById(userId, projectId)` → Project or 404
   - `updateProject(userId, projectId, updates)` → Project or 409 (conflict)
   - `archiveProject(userId, projectId)` → void

3. **Authorization Middleware**:
   - Verify project ownership (user_id match)
   - Return 403 FORBIDDEN if not owner
   - Return 404 NOT_FOUND if project doesn't exist (consistent)

4. **Validation**:
   - Project name: 1-100 characters, required
   - Project description: optional, max 500 characters
   - Duplicate name per user: 409 CONFLICT
   - Project ID format: UUID validation

5. **Response Models**:
   - Project (id, user_id, name, description, created_at, updated_at, archived_at)

### 4.3 Success Criteria

- [ ] PROJECT-001: Create Project test passes
  - POST /projects returns 201 with project object
  - Project persisted in database
  - user_id matches authenticated user
- [ ] PROJECT-002: Rename Project test passes
  - PATCH /projects/:projectId updates name
  - Returns 200 with updated project
  - Duplicate name returns 409 CONFLICT
- [ ] Get projects returns only authenticated user's projects
  - Query scoping enforced (WHERE user_id = ?)
  - No cross-user data visible
- [ ] Authorization checks pass
  - Attempt to access other user's project returns 403
  - Attempt to modify other user's project returns 403
- [ ] All 5 project endpoints fully functional
- [ ] All test cases from 08-testing-spec.md pass

### 4.4 Manual Validation

**Checklist**:
- [ ] Create project via API:
  ```bash
  curl -X POST http://localhost:3000/api/projects \
    -H "Content-Type: application/json" \
    -H "Cookie: sessionToken=<token>" \
    -d '{"name":"Work","description":"Work tasks"}'
  # Expected: 201, project in response
  ```
- [ ] List projects:
  ```bash
  curl http://localhost:3000/api/projects \
    -H "Cookie: sessionToken=<token>"
  # Expected: 200, array with created project
  ```
- [ ] Get single project:
  ```bash
  curl http://localhost:3000/api/projects/<projectId> \
    -H "Cookie: sessionToken=<token>"
  # Expected: 200, project details
  ```
- [ ] Rename project:
  ```bash
  curl -X PATCH http://localhost:3000/api/projects/<projectId> \
    -H "Content-Type: application/json" \
    -H "Cookie: sessionToken=<token>" \
    -d '{"name":"Work 2026"}'
  # Expected: 200, updated name
  ```
- [ ] Try duplicate name:
  ```bash
  # Expected: 409 CONFLICT
  ```
- [ ] Try cross-user access:
  ```bash
  curl http://localhost:3000/api/projects/<otherUserProjectId> \
    -H "Cookie: sessionToken=<token>"
  # Expected: 403 FORBIDDEN
  ```

### 4.5 Automated Validation

**Tests**:
```typescript
describe('Projects', () => {
  test('PROJECT-001: Create project', async () => {
    const response = await request(app)
      .post('/api/projects')
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .send({ name: 'Work', description: 'Work tasks' })
      .expect(201);

    expect(response.body.id).toBeDefined();
    expect(response.body.name).toBe('Work');
    expect(response.body.user_id).toBe(authenticatedUserId);
    expect(response.body.created_at).toBeDefined();

    const project = await db.query('SELECT * FROM projects WHERE id = ?', [response.body.id]);
    expect(project.rows).toHaveLength(1);
  });

  test('PROJECT-002: Rename project', async () => {
    const project = await createTestProject();

    const response = await request(app)
      .patch(`/api/projects/${project.id}`)
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .send({ name: 'Work 2026' })
      .expect(200);

    expect(response.body.name).toBe('Work 2026');
  });

  test('Create project returns 409 on duplicate name', async () => {
    await createTestProject({ name: 'Work' });

    const response = await request(app)
      .post('/api/projects')
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .send({ name: 'Work' })
      .expect(409);
  });

  test('AUTHZ-001: Cannot access other user project', async () => {
    const project = await createTestProject({ userId: otherUserId });

    const response = await request(app)
      .get(`/api/projects/${project.id}`)
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(403);
  });

  test('List projects returns only user projects', async () => {
    const response = await request(app)
      .get('/api/projects')
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);

    expect(response.body.every(p => p.user_id === authenticatedUserId)).toBe(true);
  });
});
```

**CI/CD Checks**:
```bash
npm run test -- projects.test.ts
# Expected: PROJECT-001, PROJECT-002, AUTHZ-001 tests pass

npm run test -- projects.integration.ts
# Expected: All integration tests pass
```

---

## Phase 5: Tasks

**Duration**: 4-5 days  
**Team Size**: 2 developers  
**Prerequisite**: Phase 4 (projects)

### 5.1 Inputs

**Specifications**:
- 05-api-contract.md § Task Endpoints (POST, GET, PATCH, POST complete, POST incomplete, DELETE)
- 04-user-stories.md § US-T-201, US-T-202, US-T-206
- 03-data-model.md § Tasks table, full-text search vector, optimistic locking

### 5.2 Outputs

**Deliverables**:

1. **Task CRUD Endpoints**:
   - `POST /api/tasks` (create task)
   - `GET /api/tasks` (list tasks)
   - `GET /api/tasks/:taskId` (get single task)
   - `PATCH /api/tasks/:taskId` (update task with optimistic locking)
   - `POST /api/tasks/:taskId/complete` (mark complete)
   - `POST /api/tasks/:taskId/incomplete` (revert to pending)
   - `DELETE /api/tasks/:taskId` (soft delete)

2. **Task Service Layer**:
   - `createTask(userId, title, description, dueDate, priority, tags, projectIds)` → Task
   - `getTasksByUser(userId)` → Task[]
   - `getTaskById(userId, taskId)` → Task
   - `updateTask(userId, taskId, updates, version)` → Task or 409
   - `completeTask(userId, taskId)` → Task
   - `incompleteTask(userId, taskId)` → Task
   - `deleteTask(userId, taskId)` → void (soft delete)

3. **Full-Text Search Integration**:
   - On task creation: generate TSVECTOR from title + description
   - On task update: regenerate TSVECTOR
   - Index: idx_tasks_search_vector (GIN)

4. **Optimistic Locking**:
   - Every task has `version` field (default 1)
   - On update: client sends version, server validates version matches
   - If version mismatch: return 409 CONFLICT with current_version + current values
   - Version incremented after successful update

5. **Task-Project Association**:
   - Task can belong to 0 or more projects
   - Many-to-many relationship via task_project table
   - Load project_ids on task retrieval

6. **Validation**:
   - Title: required, 1-255 characters
   - Description: optional, max 2000 characters
   - Due date: optional, must be ISO-8601 format
   - Priority: optional, enum (LOW, MEDIUM, HIGH, CRITICAL)
   - Status: enum (PENDING, COMPLETED)
   - Tags: optional, array, max 5 tags per task

7. **Response Models**:
   - Task (id, user_id, title, description, due_date, priority, status, tags, project_ids, version, created_at, updated_at)

### 5.3 Success Criteria

- [ ] TASK-001: Create Task test passes
  - POST /tasks returns 201
  - Task persisted with all fields
  - TSVECTOR generated for search
  - Task-project associations created
- [ ] TASK-002: Edit Task test passes
  - PATCH /tasks/:taskId returns 200
  - Optimistic locking works (version validated)
  - Version conflict (409) handled correctly
- [ ] TASK-003: Delete Task test passes
  - DELETE /tasks/:taskId returns 204
  - Task marked deleted (soft delete)
  - Task excluded from GET queries
- [ ] All 7 task endpoints fully functional
- [ ] Full-text search vector generated and indexed
- [ ] Optimistic locking prevents concurrent conflicts
- [ ] All test cases from 08-testing-spec.md pass

### 5.4 Manual Validation

**Checklist**:
- [ ] Create task:
  ```bash
  curl -X POST http://localhost:3000/api/tasks \
    -H "Content-Type: application/json" \
    -H "Cookie: sessionToken=<token>" \
    -d '{
      "title":"Complete review",
      "due_date":"2026-07-30T17:00:00Z",
      "priority":"HIGH",
      "tags":["review"],
      "project_ids":["proj-001"]
    }'
  # Expected: 201, task with version: 1
  ```
- [ ] List tasks:
  ```bash
  curl http://localhost:3000/api/tasks \
    -H "Cookie: sessionToken=<token>"
  # Expected: 200, array with created task
  ```
- [ ] Edit task (no conflict):
  ```bash
  curl -X PATCH http://localhost:3000/api/tasks/<taskId> \
    -H "Content-Type: application/json" \
    -H "Cookie: sessionToken=<token>" \
    -d '{
      "title":"Complete Q3 review",
      "version":1
    }'
  # Expected: 200, version: 2
  ```
- [ ] Edit task (with conflict):
  ```bash
  # Version already 2, try to patch with version: 1
  # Expected: 409 CONFLICT, response includes current_version: 2
  ```
- [ ] Mark complete:
  ```bash
  curl -X POST http://localhost:3000/api/tasks/<taskId>/complete \
    -H "Cookie: sessionToken=<token>"
  # Expected: 200, status: COMPLETED
  ```
- [ ] Delete task:
  ```bash
  curl -X DELETE http://localhost:3000/api/tasks/<taskId> \
    -H "Cookie: sessionToken=<token>"
  # Expected: 204, no body
  ```
- [ ] Verify soft delete (list tasks no longer shows it):
  ```bash
  curl http://localhost:3000/api/tasks \
    -H "Cookie: sessionToken=<token>"
  # Expected: deleted task not in response
  ```

### 5.5 Automated Validation

**Tests**:
```typescript
describe('Tasks', () => {
  test('TASK-001: Create task', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .send({
        title: 'Complete review',
        description: 'Annual review',
        due_date: '2026-07-30T17:00:00Z',
        priority: 'HIGH',
        tags: ['review'],
        project_ids: [projectId]
      })
      .expect(201);

    expect(response.body.id).toBeDefined();
    expect(response.body.version).toBe(1);
    expect(response.body.status).toBe('PENDING');
    expect(response.body.tags).toContain('review');
    expect(response.body.project_ids).toContain(projectId);

    const task = await db.query('SELECT * FROM tasks WHERE id = ?', [response.body.id]);
    expect(task.rows[0].search_vector).toBeDefined();
  });

  test('TASK-002: Edit task with optimistic locking', async () => {
    const task = await createTestTask({ version: 1 });

    const response = await request(app)
      .patch(`/api/tasks/${task.id}`)
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .send({ title: 'Updated title', version: 1 })
      .expect(200);

    expect(response.body.version).toBe(2);
    expect(response.body.title).toBe('Updated title');
  });

  test('TASK-002: Edit task fails on version conflict', async () => {
    const task = await createTestTask({ version: 2 });

    const response = await request(app)
      .patch(`/api/tasks/${task.id}`)
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .send({ title: 'Updated title', version: 1 })
      .expect(409);

    expect(response.body.current_version).toBe(2);
  });

  test('TASK-003: Delete task (soft delete)', async () => {
    const task = await createTestTask();

    await request(app)
      .delete(`/api/tasks/${task.id}`)
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(204);

    const dbTask = await db.query('SELECT * FROM tasks WHERE id = ?', [task.id]);
    expect(dbTask.rows[0].deleted_at).not.toBeNull();

    const list = await request(app)
      .get('/api/tasks')
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);

    expect(list.body.find(t => t.id === task.id)).toBeUndefined();
  });

  test('Mark task complete', async () => {
    const task = await createTestTask();

    const response = await request(app)
      .post(`/api/tasks/${task.id}/complete`)
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);

    expect(response.body.status).toBe('COMPLETED');
  });

  test('Full-text search generates TSVECTOR', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .send({ title: 'Complete quarterly review' })
      .expect(201);

    const dbTask = await db.query('SELECT * FROM tasks WHERE id = ?', [response.body.id]);
    expect(dbTask.rows[0].search_vector).toBeDefined();
  });
});
```

**CI/CD Checks**:
```bash
npm run test -- tasks.test.ts
# Expected: TASK-001, TASK-002, TASK-003 tests pass

npm run test:performance -- tasks
# Expected: Performance targets met (< 200ms)
```

---

## Phase 6: Search & Filters

**Duration**: 3-4 days  
**Team Size**: 1 developer  
**Prerequisite**: Phase 5 (tasks)

### 6.1 Inputs

**Specifications**:
- 05-api-contract.md § Search & Filter Endpoints
- 04-user-stories.md § US-S-401 through US-S-406
- 03-data-model.md § Full-text search (TSVECTOR), indexes

### 6.2 Outputs

**Deliverables**:

1. **Search Endpoint**:
   - `GET /api/tasks/search?q=<query>` (full-text search)
   - Search across title + description
   - Uses idx_tasks_search_vector (GIN index)
   - Returns matching tasks, ranked by relevance

2. **Filter Endpoints**:
   - `GET /api/tasks/filters/options` (returns available filter values)
   - `GET /api/tasks/filters/apply` (advanced multi-filter)
   - Filters: status, priority, due_date, tags, project_id, assigned_to (future)

3. **Filter Service Layer**:
   - `searchTasks(userId, query)` → Task[]
   - `getFilterOptions(userId)` → { statuses: [], priorities: [], tags: [], projects: [] }
   - `applyFilters(userId, filters)` → Task[]
   - Combine multiple filters with AND logic

4. **Query Optimization**:
   - Full-text search uses GIN index (idx_tasks_search_vector)
   - Status + due_date filtering uses composite index (idx_tasks_user_status_due)
   - All queries scoped to authenticated user
   - Results paginated (limit 100 default)

5. **Validation**:
   - Search query: max 255 characters
   - Filter values: enum validation (status, priority)
   - Date filters: ISO-8601 format
   - Tag filters: exact match or partial match option

6. **Response Models**:
   - Search results: Task[] with relevance score (optional)
   - Filter options: lists of available values
   - Filtered results: Task[] with applied filters

### 6.3 Success Criteria

- [ ] Full-text search works:
  - `GET /tasks/search?q=review` returns tasks with "review" in title/description
  - Search performance < 200ms for 1000 tasks
  - Relevance ranking works (most relevant first)
- [ ] Filter options endpoint works:
  - Returns all available values for user's tasks
  - Lists: statuses (PENDING, COMPLETED), priorities, tags, projects
- [ ] Multi-filter endpoint works:
  - Combine filters: status=PENDING AND priority=HIGH AND due_date>now
  - Performance < 200ms
  - Filters combine with AND logic (not OR)
- [ ] Query scoping enforced
  - Results limited to authenticated user's tasks
  - No cross-user data leakage
- [ ] All test cases pass

### 6.4 Manual Validation

**Checklist**:
- [ ] Search works:
  ```bash
  curl "http://localhost:3000/api/tasks/search?q=review" \
    -H "Cookie: sessionToken=<token>"
  # Expected: 200, tasks matching "review"
  ```
- [ ] Filter options:
  ```bash
  curl http://localhost:3000/api/tasks/filters/options \
    -H "Cookie: sessionToken=<token>"
  # Expected: 200, object with statuses, priorities, tags, projects arrays
  ```
- [ ] Apply filters:
  ```bash
  curl "http://localhost:3000/api/tasks/filters/apply?status=PENDING&priority=HIGH" \
    -H "Cookie: sessionToken=<token>"
  # Expected: 200, tasks matching all filters
  ```
- [ ] Performance: measure response times
  ```bash
  time curl "http://localhost:3000/api/tasks/search?q=test" \
    -H "Cookie: sessionToken=<token>"
  # Expected: < 200ms
  ```

### 6.5 Automated Validation

**Tests**:
```typescript
describe('Search & Filters', () => {
  test('Full-text search finds tasks', async () => {
    await createTestTask({ title: 'Complete quarterly review' });
    await createTestTask({ title: 'Fix bug in auth' });

    const response = await request(app)
      .get('/api/tasks/search')
      .query({ q: 'review' })
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toContain('review');
  });

  test('Search performance < 200ms', async () => {
    // Create 1000 test tasks
    for (let i = 0; i < 1000; i++) {
      await createTestTask({ title: `Task ${i}` });
    }

    const start = Date.now();
    await request(app)
      .get('/api/tasks/search')
      .query({ q: 'Task' })
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);
    const duration = Date.now() - start;

    expect(duration).toBeLessThan(200);
  });

  test('Filter options returns available values', async () => {
    await createTestTask({ priority: 'HIGH', status: 'PENDING' });
    await createTestTask({ priority: 'LOW', status: 'COMPLETED' });

    const response = await request(app)
      .get('/api/tasks/filters/options')
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);

    expect(response.body.statuses).toContain('PENDING');
    expect(response.body.statuses).toContain('COMPLETED');
    expect(response.body.priorities).toContain('HIGH');
    expect(response.body.priorities).toContain('LOW');
  });

  test('Apply multiple filters (AND logic)', async () => {
    await createTestTask({ priority: 'HIGH', status: 'PENDING' });
    await createTestTask({ priority: 'LOW', status: 'PENDING' });
    await createTestTask({ priority: 'HIGH', status: 'COMPLETED' });

    const response = await request(app)
      .get('/api/tasks/filters/apply')
      .query({ status: 'PENDING', priority: 'HIGH' })
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0].status).toBe('PENDING');
    expect(response.body[0].priority).toBe('HIGH');
  });

  test('Search respects user isolation', async () => {
    const userTask = await createTestTask({ userId: authenticatedUserId });
    const otherUserTask = await createTestTask({ userId: otherUserId, title: 'review' });

    const response = await request(app)
      .get('/api/tasks/search')
      .query({ q: 'review' })
      .set('Cookie', `sessionToken=${validSessionToken}`)
      .expect(200);

    expect(response.body.find(t => t.id === otherUserTask.id)).toBeUndefined();
  });
});
```

**Performance Validation**:
```bash
npm run test:performance -- search
# Expected: All queries < 200ms with 1000 rows
```

---

## Phase 7: WebSockets

**Duration**: 4-5 days  
**Team Size**: 1-2 developers  
**Prerequisite**: Phase 5 (tasks)

### 7.1 Inputs

**Specifications**:
- 07-websocket-spec.md (complete WebSocket protocol)
- 04-user-stories.md § US-N-601 through US-N-604

**Dependencies**:
- Task data from Phase 5
- Session management from Phase 3
- Redis from Phase 1

### 7.2 Outputs

**Deliverables**:

1. **WebSocket Server**:
   - Listens on `ws://localhost:8080` (or wss:// in production)
   - Handles client connections, authentication, message routing

2. **Message Types Implemented**:
   - `SUBSCRIBE` (client → server): authenticate and subscribe to notifications
   - `ACK` (client → server): acknowledge receipt of notification
   - `PING/PONG` (client ↔ server): heartbeat
   - `AUTH_SUCCESS` (server → client): confirm authentication
   - `NOTIFICATION_DUE_SOON` (server → client): task due within 24h
   - `NOTIFICATION_OVERDUE` (server → client): task past due
   - `ERROR` (server → client): error responses

3. **Notification Scheduling**:
   - Scheduled job runs every 60 seconds
   - Evaluates all tasks for all connected users
   - Sends NOTIFICATION_DUE_SOON if:
     - due_date within 24 hours
     - task not completed
     - last notification > 60 minutes ago
   - Sends NOTIFICATION_OVERDUE if:
     - due_date in past
     - task not completed
     - last notification > 24 hours ago

4. **Connection Management**:
   - Connection lifecycle: connect → authenticate → active → receive notifications
   - Session token validation using Redis
   - Multi-device support (multiple connections per session allowed)
   - Automatic cleanup of stale connections (timeout after 90 sec no activity)

5. **Reconnection Logic**:
   - Exponential backoff: 1s → 2s → 4s → 8s → 16s → 30s (capped)
   - Reset on successful connection
   - Missed notifications NOT queued (current state on reconnect)

6. **Error Handling**:
   - Invalid token → 401 UNAUTHORIZED (close code 4001)
   - Auth timeout → 408 REQUEST_TIMEOUT (close code 4008)
   - Protocol error → 400 BAD_REQUEST (close code 4000)
   - Server error → 500 INTERNAL_ERROR (close code 5000)

7. **Testing**:
   - WebSocket client library for testing (ws or similar)
   - Test utilities for connecting, sending/receiving messages

### 7.3 Success Criteria

- [ ] WebSocket connection establishes and authenticates
  - Client connects to ws://localhost:8080
  - Client sends SUBSCRIBE with sessionToken
  - Server responds AUTH_SUCCESS
- [ ] WS-001: Overdue Notification test passes
  - Server sends NOTIFICATION_OVERDUE for past-due tasks
  - Notification contains correct data (task_id, days_overdue, etc.)
  - Client can send ACK
- [ ] WS-002: Due Soon Notification test passes
  - Server sends NOTIFICATION_DUE_SOON for tasks due within 24h
  - Frequency: once per 60-minute window per task
  - Notification contains hours_until_due
- [ ] Notification scheduling runs every 60 seconds
  - Scheduled job executes without errors
  - Tasks evaluated correctly
- [ ] Multi-device support works
  - Same user can have multiple WebSocket connections
  - Notifications delivered to all connections
- [ ] Reconnection logic works
  - Client disconnects and reconnects with backoff
  - Connection resumes receiving notifications
- [ ] Error handling works correctly
  - Invalid token closes connection with 4001
  - Timeout closes with 4008
  - Protocol errors handled gracefully

### 7.4 Manual Validation

**Checklist**:
- [ ] WebSocket server starts:
  ```bash
  npm run dev
  # Expected: "WebSocket server listening on ws://localhost:8080"
  ```
- [ ] Test client connects (use wscat or custom client):
  ```bash
  npm run test:websocket:manual
  # Prompts to send SUBSCRIBE, ACK, etc.
  ```
- [ ] Verify notification sent on schedule:
  - Create task with due_date tomorrow
  - Connect WebSocket and authenticate
  - Wait 60 seconds for notification cycle
  - Receive NOTIFICATION_DUE_SOON
  - Send ACK
  - Verify notification not duplicated in next 60 minutes
- [ ] Verify overdue notification:
  - Create task with due_date yesterday
  - Connect and wait 60 seconds
  - Receive NOTIFICATION_OVERDUE
- [ ] Test reconnection:
  - Connect and authenticate
  - Kill network (or kill client process)
  - Observe exponential backoff retries
  - Reconnect and receive notifications

### 7.5 Automated Validation

**Tests**:
```typescript
describe('WebSocket Notifications', () => {
  let ws: WebSocket;

  beforeEach(async () => {
    ws = new WebSocket('ws://localhost:8080');
    await new Promise(resolve => ws.on('open', resolve));
  });

  test('WS-001: Receive overdue notification', async () => {
    // Create overdue task
    const task = await createTestTask({
      due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    });

    // Subscribe to WebSocket
    ws.send(JSON.stringify({
      type: 'SUBSCRIBE',
      payload: { sessionToken: validSessionToken, clientId: 'test-client' }
    }));

    // Wait for AUTH_SUCCESS
    const authMessage = await waitForMessage(ws, 5000);
    expect(authMessage.type).toBe('AUTH_SUCCESS');

    // Wait for notification (60-second cycle, may need to wait or mock time)
    const notification = await waitForMessage(ws, 65000);
    expect(notification.type).toBe('NOTIFICATION_OVERDUE');
    expect(notification.payload.task_id).toBe(task.id);
    expect(notification.payload.days_overdue).toBeGreaterThan(0);

    // Send ACK
    ws.send(JSON.stringify({
      type: 'ACK',
      payload: { notification_id: notification.payload.id }
    }));
  });

  test('WS-002: Receive due soon notification', async () => {
    // Create task due in 12 hours
    const task = await createTestTask({
      due_date: new Date(Date.now() + 12 * 60 * 60 * 1000)
    });

    // Subscribe
    ws.send(JSON.stringify({
      type: 'SUBSCRIBE',
      payload: { sessionToken: validSessionToken, clientId: 'test-client' }
    }));

    // Wait for AUTH_SUCCESS
    await waitForMessage(ws, 5000);

    // Wait for notification
    const notification = await waitForMessage(ws, 65000);
    expect(notification.type).toBe('NOTIFICATION_DUE_SOON');
    expect(notification.payload.task_id).toBe(task.id);
    expect(notification.payload.hours_until_due).toBeLessThanOrEqual(12);
    expect(notification.payload.hours_until_due).toBeGreaterThan(11);
  });

  test('Invalid token rejected', async () => {
    ws.send(JSON.stringify({
      type: 'SUBSCRIBE',
      payload: { sessionToken: 'invalid-token', clientId: 'test' }
    }));

    const error = await waitForMessage(ws, 5000);
    expect(error.type).toBe('ERROR');
    expect(error.payload.code).toBe('INVALID_TOKEN');

    // Connection should close
    await new Promise(resolve => ws.on('close', resolve));
  });

  test('Auth timeout closes connection', async () => {
    // Don't send SUBSCRIBE, wait for timeout
    await new Promise(resolve => {
      ws.on('close', (code) => {
        expect(code).toBe(4008); // Auth timeout
        resolve(null);
      });
    });
  }, 10000); // 10 second timeout

  test('Heartbeat keeps connection alive', async () => {
    // Subscribe and authenticate
    ws.send(JSON.stringify({
      type: 'SUBSCRIBE',
      payload: { sessionToken: validSessionToken, clientId: 'test' }
    }));
    await waitForMessage(ws, 5000); // AUTH_SUCCESS

    // Wait without activity, expect PING after 30 sec
    const ping = await waitForMessage(ws, 35000);
    expect(ping.type).toBe('PING');

    // Send PONG response
    ws.send(JSON.stringify({
      type: 'PONG',
      payload: { timestamp_ms: ping.payload.timestamp_ms }
    }));

    // Connection should remain active
    expect(ws.readyState).toBe(WebSocket.OPEN);
  });

  test('Reconnection with exponential backoff', async () => {
    let disconnectTime = Date.now();
    
    ws.close(); // Intentional disconnect

    // Simulate reconnection attempts (normally client does this)
    const attempts = [];
    for (let i = 0; i < 3; i++) {
      const backoffDelay = Math.min(1000 * Math.pow(2, i), 30000);
      attempts.push({ attempt: i + 1, backoffMs: backoffDelay });
    }

    // Verify backoff sequence
    expect(attempts[0].backoffMs).toBe(1000);
    expect(attempts[1].backoffMs).toBe(2000);
    expect(attempts[2].backoffMs).toBe(4000);
  });

  test('Multiple connections per user work', async () => {
    const ws2 = new WebSocket('ws://localhost:8080');

    // Connect both
    ws.send(JSON.stringify({
      type: 'SUBSCRIBE',
      payload: { sessionToken: validSessionToken, clientId: 'client-1' }
    }));
    ws2.send(JSON.stringify({
      type: 'SUBSCRIBE',
      payload: { sessionToken: validSessionToken, clientId: 'client-2' }
    }));

    // Both should authenticate
    const auth1 = await waitForMessage(ws, 5000);
    const auth2 = await waitForMessage(ws2, 5000);
    expect(auth1.type).toBe('AUTH_SUCCESS');
    expect(auth2.type).toBe('AUTH_SUCCESS');

    // Create overdue task
    const task = await createTestTask({ due_date: yesterday });

    // Both should receive same notification (only once per task)
    const notif1 = await waitForMessage(ws, 65000);
    const notif2 = await waitForMessage(ws2, 5000); // Already sent in same cycle

    expect(notif1.type).toBe('NOTIFICATION_OVERDUE');
    expect(notif2.type).toBe('NOTIFICATION_OVERDUE');
    expect(notif1.payload.id).toBe(notif2.payload.id); // Same notification instance

    ws2.close();
  });
});
```

**CI/CD Checks**:
```bash
npm run test:websocket
# Expected: WS-001, WS-002 tests pass

npm run test:websocket:performance
# Expected: Message delivery < 100ms
```

---

## Phase 8: Frontend

**Duration**: 5-7 days  
**Team Size**: 1-2 developers  
**Prerequisite**: Phases 1-7 (all backend complete)

### 8.1 Inputs

**Specifications**:
- 01-product-specification.md (product vision, user journeys)
- 04-user-stories.md (all functional requirements)
- 05-api-contract.md (all endpoints)
- 07-websocket-spec.md (WebSocket messages)

**Backend Dependencies**:
- All REST API endpoints (Phases 3-6)
- WebSocket server (Phase 7)
- Authentication system (Phase 3)

### 8.2 Outputs

**Deliverables**:

1. **Authentication Pages**:
   - Login page with Google and GitHub OAuth buttons
   - Profile page (view user info, logout)
   - Protected routes (redirect to login if not authenticated)

2. **Project Pages**:
   - Project list page (all projects for user)
   - Create project modal/form
   - Project details page
   - Edit project modal/form
   - Rename project functionality

3. **Task Pages**:
   - Task list page (all tasks for user)
   - Task detail view/modal
   - Create task form
   - Edit task form with optimistic locking
   - Mark complete / incomplete actions
   - Delete task confirmation
   - Soft-deleted task handling (not shown in lists)

4. **Search & Filter Components**:
   - Search bar (real-time or on-submit)
   - Filter sidebar with:
     - Status filter (PENDING, COMPLETED)
     - Priority filter (LOW, MEDIUM, HIGH, CRITICAL)
     - Due date filter (Today, Tomorrow, This Week, This Month, Overdue, etc.)
     - Tag filter
     - Project filter
   - Advanced filter modal (for complex queries)

5. **Real-Time Notification Components**:
   - WebSocket connection on app load
   - Notification badge/counter
   - Notification toast or sidebar
   - ACK on dismiss
   - Re-notification on refresh (if still applicable)

6. **UI Patterns**:
   - Responsive layout (mobile, tablet, desktop)
   - Loading states (spinners, skeletons)
   - Error states (error messages, retry buttons)
   - Empty states (no tasks, no projects)
   - Optimistic updates (show changes immediately, rollback on error)

7. **Accessibility**:
   - WCAG 2.1 Level AA compliance
   - Keyboard navigation
   - Screen reader support
   - Focus indicators
   - Color contrast

### 8.3 Success Criteria

- [ ] Authentication flow works end-to-end
  - User can log in via Google
  - User can log in via GitHub
  - Session persists across page refreshes
  - User can log out
- [ ] Project management works
  - User can create projects
  - User can view all projects
  - User can rename projects
  - User can view project details
- [ ] Task management works
  - User can create tasks
  - User can edit tasks
  - User can mark tasks complete/incomplete
  - User can delete tasks
  - Deleted tasks hidden from UI
- [ ] Search & filters work
  - Full-text search finds tasks
  - Filters narrow results correctly
  - Multiple filters combine (AND logic)
  - Performance acceptable (< 1 second)
- [ ] Real-time notifications work
  - WebSocket connects on page load
  - Due soon notifications displayed
  - Overdue notifications displayed
  - ACK sent when dismissed
  - Notifications update when tasks change
- [ ] User journeys all work
  - All journeys from 01-product-specification.md
  - All user stories from 04-user-stories.md
- [ ] Accessibility standards met
  - WCAG 2.1 Level AA validated
  - Keyboard navigation tested
- [ ] Performance acceptable
  - Page loads < 3 seconds
  - API calls < 1 second
  - WebSocket messages < 500ms

### 8.4 Manual Validation

**Checklist**:
- [ ] Login workflow:
  - Navigate to http://localhost:3001
  - Click "Sign in with Google"
  - Grant permission
  - Redirected to dashboard
  - User name/email displayed
- [ ] Create project:
  - Click "New Project" button
  - Enter name and description
  - Click "Create"
  - Project appears in list
- [ ] Create task:
  - Click "New Task" button
  - Enter title, description, due date, priority, tags
  - Assign to project (optional)
  - Click "Create"
  - Task appears in list
- [ ] Edit task:
  - Click task in list
  - Click "Edit" button
  - Modify fields
  - Click "Save"
  - Task updated in list
  - Verify optimistic locking error if version mismatch (open multiple tabs)
- [ ] Mark complete:
  - Hover task
  - Click checkmark/complete button
  - Task moved to completed section
  - Status updates immediately
- [ ] Search:
  - Type in search bar
  - Results update (with debounce)
  - Verify search across title and description
- [ ] Filters:
  - Click filter icon
  - Select filters (status, priority, date, tag)
  - Results narrow
  - Apply multiple filters
  - Results combine correctly
- [ ] Notifications:
  - Create task due tomorrow
  - Wait for notification toast to appear (after 60 seconds or manually trigger)
  - Notification shows task title, due time
  - Click "Mark Complete" in notification
  - Task marked complete
- [ ] Responsive:
  - Resize browser window
  - Layout adapts (mobile, tablet, desktop)
  - Touch interactions work (on mobile device)
- [ ] Accessibility:
  - Tab through page
  - Keyboard shortcuts work (Enter to submit, Escape to cancel)
  - Screen reader (e.g., NVDA) reads content
  - Colors have sufficient contrast

### 8.5 Automated Validation

**E2E Tests** (using Playwright or Cypress):

```typescript
describe('Frontend E2E', () => {
  let browser: Browser;
  let page: Page;

  beforeEach(async () => {
    browser = await chromium.launch();
    page = await browser.newPage();
    await page.goto('http://localhost:3001');
  });

  test('Login workflow', async () => {
    // See login button
    await page.isVisible('text=Sign in with Google');

    // Click login (mock OAuth)
    await page.click('text=Sign in with Google');
    // Mock redirects to dashboard with session

    // Wait for dashboard
    await page.waitForSelector('text=Dashboard');
    await page.isVisible('text=My Projects');
  });

  test('Create project', async () => {
    // Login first
    await loginAndNavigate(page);

    // Click new project
    await page.click('text=New Project');
    await page.fill('input[name="name"]', 'Test Project');
    await page.fill('textarea[name="description"]', 'Test description');
    await page.click('button:has-text("Create")');

    // Verify project appears
    await page.waitForSelector('text=Test Project');
  });

  test('Create and complete task', async () => {
    await loginAndNavigate(page);

    // Create task
    await page.click('text=New Task');
    await page.fill('input[name="title"]', 'Test Task');
    await page.selectOption('select[name="priority"]', 'HIGH');
    await page.click('button:has-text("Create")');

    await page.waitForSelector('text=Test Task');

    // Mark complete
    await page.click('[data-testid="task-complete-Test Task"]');

    // Verify completed
    await page.waitForSelector('[data-testid="task-status-COMPLETED"]');
  });

  test('Search functionality', async () => {
    await loginAndNavigate(page);

    // Create tasks
    await createTask(page, 'Complete review');
    await createTask(page, 'Fix bug');

    // Search
    await page.fill('input[placeholder="Search tasks..."]', 'review');
    await page.keyboard.press('Enter');

    // Verify only matching task shown
    await page.waitForSelector('text=Complete review');
    const allTasks = await page.$$('[data-testid="task-item"]');
    expect(allTasks).toHaveLength(1);
  });

  test('Receive real-time notifications', async () => {
    await loginAndNavigate(page);

    // Create task due tomorrow
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await createTask(page, 'Due soon task', { due_date: tomorrow });

    // Wait for WebSocket notification (up to 65 seconds)
    const notificationVisible = await page.waitForSelector(
      'text=Due soon task due in',
      { timeout: 70000 }
    );
    expect(notificationVisible).toBeTruthy();

    // Dismiss notification
    await page.click('[data-testid="notification-dismiss"]');
    await page.waitForSelector('[data-testid="notification-dismiss"]', { state: 'hidden' });
  });

  test('Keyboard navigation', async () => {
    await loginAndNavigate(page);

    // Tab through elements
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(['BUTTON', 'A', 'INPUT']).toContain(focused);

    // Tab to button and press Enter
    while (await page.evaluate(() => document.activeElement?.textContent) !== 'New Task') {
      await page.keyboard.press('Tab');
    }
    await page.keyboard.press('Enter');

    // Modal should open
    await page.waitForSelector('input[name="title"]');
  });

  test('Responsive layout', async () => {
    // Mobile size
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('http://localhost:3001');
    await loginAndNavigate(page);

    // Elements visible
    await page.isVisible('text=Dashboard');
    
    // Sidebar collapsed or hidden
    const sidebar = await page.$('[data-testid="sidebar"]');
    const isHidden = await page.evaluate(el => window.getComputedStyle(el).display === 'none', sidebar);
    expect(isHidden).toBe(true);

    // Tablet size
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    // Sidebar visible
    expect(isHidden).toBe(false);
  });
});
```

**Component Tests** (using React Testing Library):

```typescript
describe('Task Component', () => {
  test('Displays task details', () => {
    const task = {
      id: '123',
      title: 'Complete review',
      priority: 'HIGH',
      status: 'PENDING'
    };

    const { getByText, getByTestId } = render(<Task task={task} />);
    expect(getByText('Complete review')).toBeInTheDocument();
    expect(getByText('HIGH')).toBeInTheDocument();
  });

  test('Complete button calls handler', () => {
    const onComplete = jest.fn();
    const { getByTestId } = render(<Task task={task} onComplete={onComplete} />);

    fireEvent.click(getByTestId('complete-button'));
    expect(onComplete).toHaveBeenCalledWith('123');
  });
});

describe('SearchBar Component', () => {
  test('Debounces search query', async () => {
    const onSearch = jest.fn();
    const { getByPlaceholderText } = render(<SearchBar onSearch={onSearch} />);

    const input = getByPlaceholderText('Search...');
    fireEvent.change(input, { target: { value: 'review' } });
    fireEvent.change(input, { target: { value: 'review 2' } });

    // Debounce delay (usually 300ms)
    await waitFor(() => {
      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenCalledWith('review 2');
    }, { timeout: 500 });
  });
});
```

**Accessibility Tests**:
```bash
npm run test:a11y
# Expected: WCAG 2.1 Level AA compliance, 0 violations

npm run test:axe
# Expected: 0 critical/serious accessibility issues
```

---

## Phase 9: Testing & Validation

**Duration**: 3-4 days  
**Team Size**: 1-2 developers  
**Prerequisite**: Phases 1-8 (all code complete)

### 9.1 Inputs

**Specifications**:
- 08-testing-spec.md (all test cases and coverage targets)

**Code Dependencies**:
- All implementation from Phases 1-8

### 9.2 Outputs

**Deliverables**:

1. **Complete Test Suite**:
   - Unit tests (80%+ coverage)
   - Integration tests (100% endpoint coverage)
   - E2E tests (critical user journeys)
   - Performance tests (benchmarks)
   - Security tests (OWASP Top 10)

2. **Test Reports**:
   - Coverage report (80%+ code coverage)
   - Performance report (all endpoints meet targets)
   - Security scan report (no high-severity vulnerabilities)
   - E2E test results (all journeys pass)

3. **CI/CD Integration**:
   - Test runs on every commit
   - Coverage uploaded to Codecov
   - Performance benchmarks tracked
   - Security scan integrated

4. **Documentation**:
   - Test coverage summary
   - Performance baseline (for tracking regressions)
   - Security audit findings
   - Known limitations

### 9.3 Success Criteria

- [ ] Unit test coverage: 80%+ of code
- [ ] Integration test coverage: 100% of API endpoints
- [ ] E2E test coverage: 80%+ of critical user journeys
- [ ] All 12 core test cases pass (AUTH-001, AUTH-002, PROJECT-001, PROJECT-002, TASK-001, TASK-002, TASK-003, AUTHZ-001, WS-001, WS-002)
- [ ] Performance targets met:
  - API endpoints: < 200ms (under load)
  - WebSocket messages: < 100ms
  - Full-text search: < 200ms
  - Page loads: < 3 seconds
- [ ] Security scan passes:
  - 0 high-severity vulnerabilities
  - 0 critical vulnerabilities
  - All OWASP Top 10 scenarios covered
- [ ] No flaky tests (tests pass consistently)
- [ ] CI/CD pipeline fully automated
- [ ] Coverage trends tracked (no regression)

### 9.4 Manual Validation

**Checklist**:
- [ ] Run full test suite:
  ```bash
  npm run test
  # Expected: All tests pass, coverage report generated
  ```
- [ ] Check coverage report:
  ```bash
  npm run test:coverage
  # Expected: 80%+ coverage
  ```
- [ ] Review coverage gaps:
  ```bash
  open coverage/index.html  # or file browser
  # Expected: No major gaps in critical paths
  ```
- [ ] Run performance tests:
  ```bash
  npm run test:performance
  # Expected: All endpoints meet targets
  ```
- [ ] Run security scan:
  ```bash
  npm run security:scan
  # Expected: 0 high/critical vulnerabilities
  ```
- [ ] Verify CI/CD:
  - Push commit to repo
  - Check GitHub Actions
  - Verify all checks pass (lint, test, build, security)
- [ ] Review test results:
  - Coverage: 80%+ ✓
  - Performance: targets met ✓
  - Security: no violations ✓
  - E2E: all journeys pass ✓

### 9.5 Automated Validation

**CI/CD Pipeline**:

```yaml
# .github/workflows/test.yml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

      redis:
        image: redis:latest
        options: >-
          --health-cmd "redis-cli ping"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: npm

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Type check
        run: npm run type-check

      - name: Unit tests
        run: npm run test:unit

      - name: Integration tests
        run: npm run test:integration
        env:
          DATABASE_URL: postgres://postgres:postgres@localhost:5432/todo_test
          REDIS_URL: redis://localhost:6379

      - name: E2E tests
        run: npm run test:e2e

      - name: Security scan
        run: npm run security:scan

      - name: Coverage report
        run: npm run test:coverage

      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/coverage-final.json

      - name: Performance benchmarks
        run: npm run test:performance
        continue-on-error: true

      - name: Archive test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: test-results
          path: |
            coverage/
            test-results/
            performance-results/
```

**Coverage Targets**:

```typescript
// jest.config.js
module.exports = {
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    },
    './src/auth/': { // Critical path
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './src/api/': { // API layer
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    }
  }
};
```

---

## 10. Phase Dependencies & Timeline

```
Phase 1: Project Setup (2-3 days)
  ↓
Phase 2: Database (3-4 days)
  ↓
Phase 3: Authentication (4-5 days)
  ├→ Phase 4: Projects (2-3 days)
  │   ├→ Phase 5: Tasks (4-5 days)
  │   │   ├→ Phase 6: Search & Filters (3-4 days)
  │   │   └→ Phase 7: WebSockets (4-5 days)
  │   └→ Phase 8: Frontend (5-7 days) [depends on all backend]
  │
  └→ Phase 9: Testing (3-4 days) [depends on all code]

Critical Path: 1 → 2 → 3 → 5 → 8 → 9
Parallel Opportunities: 4 and 5 (after 3), 6 and 7 (after 5)

Estimated Total: 8-10 weeks (2 full-time developers)
```

---

## 11. Success Criteria Checklist (Phase Completion)

### Phase 1 ✓
- [ ] Dev environment working (npm run dev)
- [ ] PostgreSQL and Redis accessible
- [ ] CI/CD pipeline set up
- [ ] Git repository initialized

### Phase 2 ✓
- [ ] Database schema created
- [ ] 14 indexes applied
- [ ] Seed data loads
- [ ] Performance targets verified

### Phase 3 ✓
- [ ] Google OAuth works
- [ ] GitHub OAuth works
- [ ] Session management working
- [ ] 9 security threats mitigated

### Phase 4 ✓
- [ ] 5 project endpoints functional
- [ ] Authorization checks working
- [ ] Duplicate name conflict handled

### Phase 5 ✓
- [ ] 7 task endpoints functional
- [ ] Full-text search vector generated
- [ ] Optimistic locking prevents conflicts
- [ ] Soft delete works

### Phase 6 ✓
- [ ] Full-text search < 200ms
- [ ] Multi-filter endpoint working
- [ ] Filter options endpoint working

### Phase 7 ✓
- [ ] WebSocket connects and authenticates
- [ ] Due soon notifications sent
- [ ] Overdue notifications sent
- [ ] Reconnection logic works

### Phase 8 ✓
- [ ] All user journeys work
- [ ] All user stories implemented
- [ ] Responsive design tested
- [ ] Accessibility compliant

### Phase 9 ✓
- [ ] 80%+ code coverage
- [ ] All 12 test cases pass
- [ ] Performance targets met
- [ ] 0 high-severity security issues

---

## 12. Rollback & Recovery

Each phase outputs should be independently testable and can be reverted if needed:

**Phase 2 (Database)**:
- Rollback: `npm run db:migrate:down`
- Recovery: Previous migration version restored

**Phase 3 (Authentication)**:
- Rollback: Disable OAuth endpoints, existing sessions remain valid
- Recovery: Restore auth middleware and endpoints

**Phase 5+ (Features)**:
- Rollback: Git revert to last stable commit
- Recovery: Rerun migrations, reseed data, rebuild indexes

---

**Document Version**: 1.0  
**Last Updated**: 2026-07-23  
**Status**: Complete Implementation Plan (Ready for Phase 1 Execution)  
**Review Gate**: All 9 phases fully defined ✓ | Each phase has Inputs/Outputs/Success Criteria ✓ | Manual and Automated Validation for each phase ✓ | Dependencies clearly mapped ✓ | Timeline estimates provided ✓ | Rollback procedures documented ✓
