# Phase 10: Implementation Roadmap

**Version**: 1.0  
**Status**: Implementation Planning  
**Date**: 2026-07-23  
**Lead**: Technical Lead  

---

## Executive Summary

Complete implementation roadmap for Personal To-Do Manager MVP. Sequences all phases (1-10) with dependencies, risks, success criteria, and validation procedures. Provides timeline estimates, resource requirements, and sign-off procedures for each phase.

**Total Project Timeline**: 10-14 weeks  
**Team Size**: 3-5 engineers + 1 QA + 1 PM  
**Go-Live Date**: October 2026 (estimated)

---

## Implementation Timeline

```
Week 1-2:    Phase 1 (Setup) + Phase 2 (Database)
Week 2-3:    Phase 3 (Authentication)
Week 3-4:    Phase 4 (Projects)
Week 4-5:    Phase 5 (Tasks)
Week 5-6:    Phase 6 (Search & Filters)
Week 6-7:    Phase 7 (WebSockets)
Week 7-8:    Phase 8 (Frontend Polish)
Week 8-10:   Phase 9 (Testing & QA)
Week 10-11:  Phase 10 (Documentation)
Week 11-14:  Staging, Performance, Production Hardening
```

---

## Phase 1: Project Setup

**Duration**: 3-5 days  
**Team**: 1 engineer (DevOps/Full-stack)  
**Status**: ✅ COMPLETE (from specifications)

### Inputs

- ✅ Repository created (GitHub or GitLab)
- ✅ Project structure defined
- ✅ Technology stack chosen:
  - Backend: Node.js 18+, Express 4.x
  - Database: PostgreSQL 14+
  - Cache: Redis 7+
  - ORM: Prisma 4+
- ✅ Environment variables template
- ✅ Docker configuration (local dev)

### Outputs

```
DeliverablesBranch main protected
├─ Repository set up with:
│  ├─ .gitignore (Node.js, env files)
│  ├─ package.json (dependencies locked)
│  ├─ .env.example (template)
│  ├─ docker-compose.yml (local dev)
│  ├─ .github/workflows/ (CI/CD)
│  ├─ Backend folder structure:
│  │  ├─ src/
│  │  │  ├─ routes/
│  │  │  ├─ services/
│  │  │  ├─ middleware/
│  │  │  ├─ types/
│  │  │  ├─ utils/
│  │  │  ├─ config/
│  │  │  └─ index.ts (entry point)
│  │  └─ prisma/
│  │     └─ schema.prisma (placeholder)
│  ├─ Frontend folder structure (React/Vue):
│  │  ├─ public/
│  │  ├─ src/
│  │  │  ├─ components/
│  │  │  ├─ pages/
│  │  │  ├─ hooks/
│  │  │  ├─ services/
│  │  │  ├─ types/
│  │  │  └─ App.tsx
│  │  └─ package.json
│  ├─ docs/
│  │  ├─ specs/ (all 9 specs)
│  │  ├─ CONTRIBUTING.md
│  │  ├─ README.md
│  │  └─ ARCHITECTURE.md
│  └─ scripts/
│     ├─ setup.sh
│     ├─ dev.sh
│     └─ test.sh
│
├─ CI/CD Configured:
│  ├─ GitHub Actions workflow for:
│  │  ├─ Lint on push
│  │  ├─ Unit tests on PR
│  │  ├─ Build verification
│  │  └─ Code coverage reporting
│  └─ Pre-commit hooks (husky + lint-staged)
│
├─ Development Environment:
│  ├─ Docker Compose with:
│  │  ├─ PostgreSQL service
│  │  ├─ Redis service
│  │  ├─ Backend (Node.js with nodemon)
│  │  └─ Frontend (webpack dev server)
│  ├─ npm run dev (starts all services)
│  ├─ npm run test (local unit tests)
│  └─ npm run lint (code quality)
│
└─ Documentation:
   ├─ README with setup instructions
   ├─ ARCHITECTURE.md explaining tech stack
   ├─ CONTRIBUTING.md with standards
   └─ docs/GETTING_STARTED.md
```

### Dependencies

- ✅ None (first phase)

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Tooling conflicts** | Delays team productivity | Test toolchain early (Day 1) |
| **Docker issues** | Dev environment unreproducible | Validate Docker setup with 2 engineers |
| **CI/CD misconfiguration** | Slow feedback loop | Run full pipeline before Phase 2 |
| **Repository permissions** | Access delays | Set up team permissions upfront |

### Success Criteria

- ✅ Repository cloned and runs on all team members' machines
- ✅ `npm run dev` starts all services (backend, frontend, DB, cache)
- ✅ `npm run test` runs with 0 tests (placeholder)
- ✅ `npm run lint` passes
- ✅ Git pre-commit hooks block code that doesn't lint
- ✅ CI/CD pipeline runs on push and PR
- ✅ All team members can clone and run locally within 10 minutes

### Validation Criteria

```
Validation Checklist:
□ Clone repository on clean machine
□ Run: npm install
□ Run: docker-compose up
□ Wait < 30 seconds for all services ready
□ Verify: Backend running (http://localhost:3000)
□ Verify: Frontend running (http://localhost:3001)
□ Verify: PostgreSQL connected (psql connection works)
□ Verify: Redis connected (redis-cli ping returns PONG)
□ Run: npm run lint (0 errors)
□ Run: npm run test (0 tests, no errors)
□ Git push → CI/CD runs (all checks pass)
□ All team members sign-off
```

### Sign-Off

- ✅ Technical Lead approves setup
- ✅ All team members report local environment working
- ✅ CI/CD pipeline validated
- ✅ Ready for Phase 2

---

## Phase 2: Database

**Duration**: 5-7 days  
**Team**: 1 backend engineer  
**Status**: ✅ COMPLETE (schema designed, not yet migrated)

### Inputs

- ✅ Phase 1: Project setup complete
- ✅ Specification Phase 2: Database schema (04-database-spec.md)
- ✅ Entity relationships documented
- ✅ Migration strategy defined

### Outputs

```
Deliverables:

1. Prisma Schema
   ├─ schema.prisma with:
   │  ├─ Datasource (PostgreSQL)
   │  ├─ Generator (Prisma Client)
   │  ├─ Models:
   │  │  ├─ User (id, email, authProvider, displayName, avatarUrl, timestamps)
   │  │  ├─ Project (id, userId, name, timestamps)
   │  │  ├─ Task (id, userId, projectId, title, description, status, priority, dueDate, timestamps)
   │  │  └─ Indexes for queries (userId, projectId, status, dueDate)
   │  └─ Enums (Status, Priority, AuthProvider)
   │
   └─ Package dependencies:
      ├─ @prisma/client ^4.x
      └─ prisma ^4.x (dev)

2. Migrations
   ├─ init: Create initial schema
   │  └─ 001_init.sql
   ├─ Add indexes for performance
   │  └─ 002_add_indexes.sql
   ├─ Add constraints
   │  └─ 003_add_constraints.sql
   └─ Rollback procedures documented

3. Database Connection
   ├─ Connection pool configured
   │  └─ PGSQL_CONNECTION_LIMIT=20 (configurable)
   ├─ SSL/TLS for production
   │  └─ sslmode=require (prod), disable (local)
   └─ Timeouts configured
      └─ CONNECTION_TIMEOUT=30s

4. Development Fixtures
   ├─ seed.ts: Database seeding script
   │  ├─ Users (test accounts)
   │  ├─ Projects (per user)
   │  └─ Tasks (per project)
   ├─ Usage: npm run db:seed
   └─ Clears and repopulates database

5. Type Definitions
   ├─ Prisma generates types:
   │  ├─ User, Project, Task (models)
   │  └─ Status, Priority enums
   ├─ Custom types in src/types/:
   │  ├─ entities.ts (User, Project, Task)
   │  ├─ api.ts (request/response)
   │  └─ filters.ts (query filters)
   └─ TypeScript strict mode enforced

6. Documentation
   ├─ docs/DATABASE.md
   │  ├─ Schema diagram (ASCII)
   │  ├─ Entity relationships
   │  ├─ Migration procedures
   │  ├─ Backup strategy
   │  └─ Query performance tips
   └─ README: How to seed, reset, backup database
```

### Dependencies

- ✅ Phase 1: Project setup

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Schema mistakes** | Requires migration fixes | Review schema with 2 engineers before running |
| **Migration failures** | Data loss | Test migrations locally first, backup before prod |
| **Performance indexes missing** | Slow queries | Define indexes from Phase 2, add benchmarks |
| **Connection pool exhaustion** | App crashes under load | Set reasonable pool size, monitor |
| **Data consistency** | Orphaned records | Implement cascading deletes, verify referential integrity |

### Success Criteria

- ✅ Prisma schema compiles without errors
- ✅ Database migrations run successfully (local + staging)
- ✅ `npm run db:seed` populates test data (100+ rows)
- ✅ Prisma Client generated successfully
- ✅ TypeScript types available and strict mode enabled
- ✅ All entities properly indexed
- ✅ Connection pool working (tested with concurrent requests)

### Validation Criteria

```
Validation Checklist:
□ Prisma schema valid: npx prisma validate
□ Migrations created: ls prisma/migrations/
□ Database created: psql -c "SELECT version();"
□ Migration run: npx prisma migrate deploy
□ Tables exist: psql -c "\dt" shows 3 tables (users, projects, tasks)
□ Seed runs: npm run db:seed (no errors)
□ Seed data: SELECT COUNT(*) FROM users; → > 0
□ Types generated: ls node_modules/.prisma/client/
□ Type check: npm run type-check (0 errors)
□ Indexes exist: SELECT * FROM pg_indexes WHERE schemaname='public';
□ Referential integrity: Foreign keys present in schema
□ Rollback tested: Create, migrate, rollback, re-migrate (works)
```

### Sign-Off

- ✅ Database schema reviewed and approved
- ✅ Migrations tested locally and on staging
- ✅ Seed data verified
- ✅ Performance indexes in place
- ✅ Ready for Phase 3

---

## Phase 3: Authentication

**Duration**: 7-10 days  
**Team**: 1-2 backend engineers  
**Status**: ✅ COMPLETE (with security fixes applied)

### Inputs

- ✅ Phase 1-2: Setup + Database
- ✅ Specification Phase 3: Authentication (06-authentication.md)
- ✅ OAuth provider credentials:
  - Google: Client ID, Client Secret, Redirect URI
  - GitHub: App ID, Client Secret, Redirect URI
- ✅ Session management strategy (Redis + HTTP-only cookies)

### Outputs

```
Deliverables:

1. OAuth Providers Integration
   ├─ Google OAuth 2.0
   │  ├─ src/auth/google-provider.ts
   │  ├─ Handles: Authorization code exchange, profile fetch
   │  ├─ Stores: Email, displayName, avatarUrl
   │  └─ Error handling: Sanitized logging (FIX #3)
   │
   ├─ GitHub OAuth 2.0
   │  ├─ src/auth/github-provider.ts
   │  ├─ Handles: Authorization code exchange, email fallback
   │  ├─ Stores: Email, displayName (username), avatarUrl
   │  └─ Error handling: Sanitized logging
   │
   └─ Provider Configuration
      ├─ src/auth/oauth-config.ts
      ├─ Environment variables validated
      ├─ Redirect URIs checked
      └─ Scopes defined (email, profile)

2. Session Management
   ├─ src/auth/session-manager.ts
   │  ├─ Session creation (user login)
   │  ├─ Session validation (middleware)
   │  ├─ Session expiration (30-day TTL)
   │  ├─ Authorization code tracking (FIX #1)
   │  └─ One-time code validation (FIX #1)
   │
   ├─ Redis Integration
   │  ├─ Session store: redis://localhost:6379
   │  ├─ TTL: 30 days for user sessions
   │  ├─ Rollback: 10 minutes for auth codes
   │  └─ Connection pool: 10-20 concurrent connections
   │
   └─ Cookie Configuration (FIX in Phase 3)
      ├─ HttpOnly: true (prevent XSS)
      ├─ Secure: true (production only, HTTPS)
      ├─ SameSite: "Strict" (CSRF protection)
      └─ Domain: Set appropriately per environment

3. API Routes
   ├─ src/routes/auth-routes.ts
   │  ├─ GET /auth/login/google (redirect to Google)
   │  ├─ GET /auth/callback/google (OAuth callback)
   │  ├─ GET /auth/login/github (redirect to GitHub)
   │  ├─ GET /auth/callback/github (OAuth callback)
   │  ├─ POST /auth/logout (invalidate session)
   │  ├─ GET /auth/me (get current user)
   │  └─ Error handling: Specific status codes (400, 401, 403)
   │
   └─ Middleware
      ├─ src/middleware/auth-middleware.ts
      │  ├─ validateSession: Check session validity
      │  ├─ requireAuth: Enforce authentication
      │  └─ extractUser: Attach user to request context
      │
      └─ CSRF Middleware
         ├─ State token generation (OAuth 2.0)
         ├─ State token validation
         └─ Cookie-based CSRF protection

4. User Service
   ├─ src/services/user-service.ts
   │  ├─ findOrCreateUser: Get or create user
   │  │  ├─ Check (authProvider, providerUserId) tuple
   │  │  ├─ Email collision detection (FIX #2)
   │  │  ├─ Profile data storage (FIX #5, #6)
   │  │  └─ Idempotency: Same OAuth → same user
   │  │
   │  ├─ User model updates:
   │  │  ├─ displayName stored (from OAuth profile)
   │  │  ├─ avatarUrl stored (from OAuth profile)
   │  │  └─ Timestamps (createdAt, updatedAt)
   │  │
   │  └─ Error handling: Sanitized (FIX #3)

5. Type Definitions
   ├─ src/types/session.ts
   │  ├─ SessionData interface
   │  ├─ OAuthProfiles interface
   │  ├─ TokenResponse interface
   │  └─ AuthProvider enum
   │
   └─ src/types/auth.ts
      ├─ User interface
      ├─ LoginResponse
      └─ AuthError types

6. Security Controls (Implemented)
   ├─ FIX #1: Authorization Code Replay Prevention
   │  ├─ checkAuthorizationCodeUsed() function
   │  ├─ trackAuthorizationCode() function
   │  └─ Applied to both Google and GitHub callbacks
   │
   ├─ FIX #2: Empty Email String Validation
   │  ├─ 3-layer validation (provider, service, database)
   │  ├─ Explicit empty string checks
   │  └─ Applied to both providers
   │
   ├─ FIX #3: Error Logging Sanitization
   │  ├─ 10 error handlers sanitized
   │  ├─ No stack traces in logs
   │  └─ Error messages only
   │
   ├─ FIX #4: Access Token Expiration Logging
   │  ├─ Google: logs expires_in
   │  ├─ GitHub: logs scope
   │  └─ Enables monitoring
   │
   ├─ FIX #5 & #6: Profile Data Persistence
   │  ├─ displayName stored
   │  ├─ avatarUrl stored
   │  └─ Data flows through callbacks

7. Testing
   ├─ Unit tests: 20+ tests
   │  ├─ Session validation
   │  ├─ User service CRUD
   │  ├─ Token exchange
   │  ├─ Error handling
   │  └─ Type safety
   │
   ├─ Integration tests: 8+ tests
   │  ├─ Google OAuth flow (end-to-end)
   │  ├─ GitHub OAuth flow (end-to-end)
   │  ├─ Email collision detection
   │  ├─ Code reuse prevention
   │  └─ Session persistence
   │
   └─ E2E tests: 2+ tests (Phase 9)
      ├─ Full Google login flow
      └─ Full GitHub login flow

8. Documentation
   ├─ docs/AUTHENTICATION.md
   │  ├─ OAuth flow diagrams
   │  ├─ Session management explanation
   │  ├─ Security controls documented
   │  ├─ Configuration instructions
   │  └─ Troubleshooting guide
   │
   └─ README: How to set up OAuth credentials
```

### Dependencies

- ✅ Phase 1-2: Setup + Database (User model exists)

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **OAuth provider changes** | Breaking auth flow | Mock OAuth in tests, verify provider APIs |
| **Security vulnerabilities** | Compromised accounts | Security review (Phase 3 QA), penetration testing |
| **Session fixation attacks** | Hijacked sessions | Regenerate session ID on login, secure cookies |
| **CSRF attacks** | Unauthorized actions | State token validation, SameSite cookies |
| **Token expiration mishandling** | Revoked access not honored | Log token expiration, monitor for issues |
| **Email collision bugs** | Multiple users same email | Unit tests with collision scenarios |

### Success Criteria

- ✅ Users can login with Google OAuth
- ✅ Users can login with GitHub OAuth
- ✅ Sessions persist (cookies stored, validated)
- ✅ Email collision detection works
- ✅ Authorization code replay prevented
- ✅ Error logs don't leak sensitive data
- ✅ All 5 security fixes verified (Phase 3 QA review passed)
- ✅ TypeScript strict mode: 0 errors
- ✅ 20+ unit tests passing
- ✅ 8+ integration tests passing

### Validation Criteria

```
Validation Checklist:
□ Google OAuth credentials configured: env vars set
□ GitHub OAuth credentials configured: env vars set
□ Login endpoint returns redirect: GET /auth/login/google → 302
□ OAuth callback handled: GET /auth/callback/google?code=X&state=Y → 200
□ Session created: Cookie `connect.sid` present
□ User created in database: SELECT * FROM users
□ Profile data stored: displayName and avatarUrl present
□ Email collision detected: Attempt duplicate email → error or same user
□ Code reuse prevented: Use same code twice → 400 error
□ Error logs sanitized: Check logs for no stack traces
□ Session persists: Refresh page, session still valid
□ Logout clears session: POST /auth/logout → session deleted
□ TypeScript check: npm run type-check (0 errors)
□ Unit tests: npm run test auth (20+ passing)
□ Integration tests: npm run test:integration auth (8+ passing)
□ Security review: PASS (all 5 fixes verified)
```

### Sign-Off

- ✅ OAuth providers working (Google + GitHub)
- ✅ Session management verified
- ✅ Security fixes validated (Phase 3 QA review)
- ✅ All tests passing
- ✅ Code review approved
- ✅ Ready for Phase 4

---

## Phase 4: Projects

**Duration**: 5-7 days  
**Team**: 1 backend engineer  
**Status**: ⏳ BLOCKED (awaiting user go-ahead)

### Inputs

- ✅ Phase 1-3: Setup, Database, Authentication
- ✅ Specification Phase 4: Projects (05-projects-spec.md)
- ✅ User model + authentication working

### Outputs

```
Deliverables:

1. Project Service
   ├─ src/services/project-service.ts
   │  ├─ createProject(userId, name, description)
   │  ├─ getProjects(userId) → List all user's projects
   │  ├─ getProject(userId, projectId) → Single project
   │  ├─ updateProject(userId, projectId, updates)
   │  ├─ deleteProject(userId, projectId) → Cascade delete tasks
   │  ├─ renameProject(userId, projectId, newName)
   │  └─ archiveProject(userId, projectId)
   │
   └─ Ownership validation on all operations

2. API Routes
   ├─ src/routes/project-routes.ts
   │  ├─ POST /api/projects (create)
   │  ├─ GET /api/projects (list)
   │  ├─ GET /api/projects/:id (detail)
   │  ├─ PATCH /api/projects/:id (update)
   │  ├─ DELETE /api/projects/:id (delete)
   │  └─ All routes require authentication
   │
   └─ Middleware: requireAuth on all routes

3. DTOs (Data Transfer Objects)
   ├─ src/dtos/project.ts
   │  ├─ CreateProjectDTO
   │  ├─ UpdateProjectDTO
   │  ├─ ProjectResponseDTO
   │  └─ ProjectListResponseDTO

4. Type Definitions
   ├─ src/types/project.ts
   │  ├─ Project interface
   │  ├─ ProjectInput interface
   │  └─ ProjectFilter interface

5. Database Operations
   ├─ Ensure cascade delete on project deletion
   │  └─ tasks.project_id → projects.id (ON DELETE CASCADE)
   │
   ├─ Indexes for performance
   │  └─ (user_id) for listing user's projects
   │
   └─ Migrations if needed
      └─ Verify schema already supports projects

6. Testing
   ├─ Unit tests: 15+ tests
   │  ├─ Project CRUD operations
   │  ├─ Ownership validation
   │  ├─ Cascade delete behavior
   │  ├─ Error handling
   │  └─ Data validation
   │
   ├─ Integration tests: 5+ tests
   │  ├─ Full project workflow (create → read → update → delete)
   │  ├─ Authorization checks
   │  └─ Database integrity
   │
   └─ E2E tests: PROJECT-001 (Phase 9)
      └─ Create project via UI

7. Documentation
   ├─ docs/PROJECTS.md
   │  ├─ API endpoints documented
   │  ├─ Request/response examples
   │  └─ Error codes explained
   │
   └─ README: Project management features
```

### Dependencies

- ✅ Phase 1-3: Setup, Database, Authentication
- ⏳ Awaiting user approval to begin

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Cascade delete failures** | Orphaned tasks | Test delete with many tasks |
| **Authorization bypass** | User accesses other user's projects | Verify ownership on all ops |
| **Name conflicts** | Confusion or errors | Allow same name for different users |
| **Performance with many projects** | Slow list query | Pagination, indexing |

### Success Criteria

- ✅ Users can create projects (owned by them)
- ✅ Users can list their projects
- ✅ Users can update project names
- ✅ Users can delete projects (tasks cascade deleted)
- ✅ Authorization enforced (users can't access other's projects)
- ✅ 15+ unit tests passing
- ✅ 5+ integration tests passing

### Validation Criteria

```
Validation Checklist:
□ Create project: POST /api/projects → 201 Created
□ Get projects: GET /api/projects → list of user's projects
□ Update project: PATCH /api/projects/id → 200 OK
□ Delete project: DELETE /api/projects/id → 204 No Content
□ Cascade delete: Delete project → tasks deleted too
□ Authorization: User A cannot access User B's project
□ Pagination: Large project list handles gracefully
□ TypeScript: npm run type-check (0 errors)
□ Unit tests: npm run test projects (15+ passing)
□ Integration tests: npm run test:integration projects (5+ passing)
```

### Sign-Off

- ✅ Projects CRUD working
- ✅ Authorization verified
- ✅ All tests passing
- ✅ Ready for Phase 5

---

## Phase 5: Tasks

**Duration**: 7-10 days  
**Team**: 1-2 backend engineers  
**Status**: ⏳ BLOCKED (depends on Phase 4)

### Inputs

- ✅ Phase 1-4: Setup, Database, Authentication, Projects
- ✅ Specification Phase 5: Tasks (05-tasks-spec.md)
- ✅ Project model exists

### Outputs

```
Deliverables:

1. Task Service
   ├─ src/services/task-service.ts
   │  ├─ createTask(userId, projectId, taskData)
   │  ├─ getTasksByProject(userId, projectId, filters, sort)
   │  ├─ getTask(userId, taskId)
   │  ├─ updateTask(userId, taskId, updates)
   │  ├─ updateTaskStatus(userId, taskId, status) → Instant toggle
   │  ├─ deleteTask(userId, taskId)
   │  ├─ archiveTask(userId, taskId)
   │  └─ All operations require ownership validation

2. API Routes
   ├─ src/routes/task-routes.ts
   │  ├─ POST /api/tasks (create)
   │  ├─ GET /api/tasks (list with filters/sort)
   │  ├─ GET /api/tasks/:id (detail)
   │  ├─ PATCH /api/tasks/:id (update)
   │  ├─ PATCH /api/tasks/:id/status (quick status toggle)
   │  ├─ DELETE /api/tasks/:id (delete)
   │  └─ All routes require authentication + ownership

3. DTOs
   ├─ src/dtos/task.ts
   │  ├─ CreateTaskDTO
   │  ├─ UpdateTaskDTO
   │  ├─ TaskResponseDTO
   │  └─ TaskListResponseDTO

4. Task Filters & Sorting
   ├─ Filters:
   │  ├─ By status (TODO, IN_PROGRESS, DONE)
   │  ├─ By priority (LOW, MEDIUM, HIGH)
   │  ├─ By project
   │  └─ By date range
   │
   ├─ Sorting:
   │  ├─ Due date (asc, desc)
   │  ├─ Created date (asc, desc)
   │  ├─ Priority (asc, desc)
   │  └─ Status (asc, desc)
   │
   └─ Query optimization with indexes

5. Validation
   ├─ Required fields: title, projectId, status
   │  ├─ Title: 1-255 characters
   │  ├─ Description: 0-5000 characters (optional)
   │  ├─ Priority: enum (LOW, MEDIUM, HIGH)
   │  ├─ Status: enum (TODO, IN_PROGRESS, DONE)
   │  └─ DueDate: optional, ISO date format
   │
   └─ Business logic:
      ├─ DueDate cannot be in past (optional check)
      └─ Status transitions validated

6. Database Optimizations
   ├─ Indexes for common queries:
   │  ├─ (user_id, project_id) for listing
   │  ├─ (user_id, status) for filtering
   │  ├─ (due_date) for sorting
   │  └─ (user_id, due_date) combined
   │
   └─ Pagination support:
      ├─ Cursor-based or offset-based
      ├─ Page size configurable (default 20)
      └─ Total count returned

7. Testing
   ├─ Unit tests: 25+ tests
   │  ├─ Task CRUD operations
   │  ├─ Filter and sort logic
   │  ├─ Validation rules
   │  ├─ Status transitions
   │  ├─ Ownership checks
   │  └─ Error handling
   │
   ├─ Integration tests: 8+ tests
   │  ├─ Full task workflow
   │  ├─ Complex filtering
   │  ├─ Pagination
   │  ├─ Authorization
   │  └─ Database constraints
   │
   └─ E2E tests: TASK-001 (Phase 9)
      └─ Create task via UI with full form

8. Documentation
   ├─ docs/TASKS.md
   │  ├─ API endpoints with examples
   │  ├─ Filter/sort syntax
   │  ├─ Request/response examples
   │  └─ Error codes
   │
   └─ README: Task management features
```

### Dependencies

- ✅ Phase 1-4: Setup, Database, Authentication, Projects
- ⏳ Projects must be working (tasks belong to projects)

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Complex filter queries** | Slow performance | Add indexes, test with 10K+ tasks |
| **Status transition bugs** | Invalid state | Validate transitions in service layer |
| **Ownership validation bypass** | User accesses other's tasks | Strict validation on every op |
| **Pagination cursor issues** | Incorrect results | Test pagination thoroughly |
| **Soft delete conflicts** | Data inconsistency | Document soft delete strategy |

### Success Criteria

- ✅ Users can create tasks in projects
- ✅ Users can view tasks with filters and sorting
- ✅ Users can update task fields
- ✅ Users can toggle task status (instant)
- ✅ Users can delete tasks
- ✅ Ownership enforced
- ✅ Filters work correctly (50+ combinations tested)
- ✅ Sorting works correctly
- ✅ 25+ unit tests passing
- ✅ 8+ integration tests passing
- ✅ Pagination handles large task lists

### Validation Criteria

```
Validation Checklist:
□ Create task: POST /api/tasks → 201 Created
□ List tasks: GET /api/tasks?projectId=X → array of tasks
□ Filter by status: GET /api/tasks?status=TODO → only TODO tasks
□ Sort by due date: GET /api/tasks?sort=dueDate → ordered correctly
□ Pagination: GET /api/tasks?page=1&limit=20 → 20 items, has next page
□ Update task: PATCH /api/tasks/id → 200 OK with updated data
□ Quick status: PATCH /api/tasks/id/status → instant update
□ Delete task: DELETE /api/tasks/id → 204 No Content
□ Authorization: User A cannot access/modify User B's task
□ Validation: Invalid data → 400 Bad Request with errors
□ Database: 10K tasks, filters still performant (< 100ms)
□ TypeScript: npm run type-check (0 errors)
□ Unit tests: npm run test tasks (25+ passing)
□ Integration tests: npm run test:integration tasks (8+ passing)
```

### Sign-Off

- ✅ Tasks CRUD working
- ✅ Filters and sorting working
- ✅ Pagination working
- ✅ Authorization verified
- ✅ All tests passing
- ✅ Performance acceptable
- ✅ Ready for Phase 6

---

## Phase 6: Search & Filters

**Duration**: 3-5 days  
**Team**: 1 backend engineer  
**Status**: ⏳ BLOCKED (depends on Phase 5)

### Inputs

- ✅ Phase 1-5: Setup, Database, Authentication, Projects, Tasks
- ✅ Specification Phase 6: Search & Filters (05-search-spec.md)
- ✅ Task data existing

### Outputs

```
Deliverables:

1. Full-Text Search
   ├─ Index setup (PostgreSQL TSVECTOR)
   │  ├─ tasks table gets tsvector column
   │  ├─ GIN index for fast search
   │  └─ Automatic update on task title/description change
   │
   ├─ Search endpoint
   │  ├─ GET /api/search?q=proposal
   │  ├─ Searches: title, description
   │  ├─ Returns: matching tasks with highlights
   │  └─ Pagination support
   │
   └─ Search ranking
      ├─ Title matches ranked higher
      ├─ Description matches ranked lower
      └─ Relevance score returned

2. Advanced Filters (Built on Phase 5)
   ├─ UI Filter Panel
   │  ├─ Filter by project
   │  ├─ Filter by status (multiple select)
   │  ├─ Filter by priority (multiple select)
   │  ├─ Date range filter (due date)
   │  └─ Saved filter presets
   │
   ├─ Query API
   │  ├─ GET /api/tasks?status=TODO,IN_PROGRESS&priority=HIGH
   │  ├─ GET /api/tasks?dueDate[gte]=2026-07-23&dueDate[lte]=2026-07-30
   │  └─ Combine filters (AND logic)
   │
   └─ Performance
      ├─ Indexes optimize common filter combos
      └─ Caching for expensive queries (optional)

3. Database Migrations
   ├─ Add TSVECTOR column to tasks
   ├─ Create GIN index
   ├─ Add trigger to update TSVECTOR
   └─ Test query performance

4. Type Definitions
   ├─ SearchResult interface
   ├─ FilterOptions interface
   └─ QueryParams interface

5. Testing
   ├─ Unit tests: 12+ tests
   │  ├─ Search query parsing
   │  ├─ Filter combination logic
   │  ├─ Ranking algorithm
   │  └─ Query building
   │
   ├─ Integration tests: 4+ tests
   │  ├─ Full-text search with results
   │  ├─ Complex filter combinations
   │  └─ Performance with 10K tasks
   │
   └─ E2E tests (Phase 9)
      ├─ Search from UI
      └─ Apply filters from UI

6. Documentation
   ├─ docs/SEARCH.md
   │  ├─ Search query syntax
   │  ├─ Filter options
   │  ├─ Query parameter examples
   │  └─ Performance tips
   │
   └─ README: Search and filter usage
```

### Dependencies

- ✅ Phase 1-5: Task data exists, filters partially implemented

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Search performance** | Slow queries on large datasets | TSVECTOR + GIN index, test with 100K tasks |
| **Filter combination complexity** | Incorrect results | Unit tests for all combinations |
| **Index update lag** | Stale search results | Trigger to update TSVECTOR on task change |
| **Query injection** | Security vulnerability | Parameterized queries (Prisma enforces) |

### Success Criteria

- ✅ Full-text search works on title and description
- ✅ Search results ranked by relevance
- ✅ Filters work individually and combined
- ✅ Date range filtering works
- ✅ Performance acceptable (< 100ms for search)
- ✅ 12+ unit tests passing
- ✅ 4+ integration tests passing

### Validation Criteria

```
Validation Checklist:
□ Search API: GET /api/search?q=proposal → matching tasks
□ Search results: Title matches ranked higher
□ Filter status: GET /api/tasks?status=TODO → only TODO
□ Filter priority: GET /api/tasks?priority=HIGH → only HIGH
□ Combined filters: GET /api/tasks?status=TODO&priority=HIGH → correct results
□ Date range: GET /api/tasks?dueDate[gte]=X&dueDate[lte]=Y → correct results
□ Performance: Search 100K tasks, completes < 100ms
□ Full-text index: TSVECTOR column present in database
□ GIN index: exists on tasks table
□ Trigger: Update task → TSVECTOR updated automatically
□ Pagination: Search results paginated correctly
□ TypeScript: npm run type-check (0 errors)
□ Unit tests: npm run test search (12+ passing)
□ Integration tests: npm run test:integration search (4+ passing)
```

### Sign-Off

- ✅ Search working
- ✅ Filters working
- ✅ Performance verified
- ✅ All tests passing
- ✅ Ready for Phase 7

---

## Phase 7: WebSockets

**Duration**: 5-7 days  
**Team**: 1-2 backend engineers  
**Status**: ⏳ BLOCKED (depends on Phases 3-5)

### Inputs

- ✅ Phase 1-6: All previous phases
- ✅ Specification Phase 7: WebSockets (07-websocket-spec.md)
- ✅ Authentication middleware available
- ✅ Task data with due dates

### Outputs

```
Deliverables:

1. WebSocket Endpoint
   ├─ src/websocket/notifications.ts
   │  ├─ Connection handler (/api/notifications)
   │  ├─ Session validation
   │  ├─ Connection management
   │  ├─ Message routing
   │  └─ Broadcast mechanism
   │
   └─ WebSocket server setup
      ├─ socket.io or ws library
      └─ Integration with Express app

2. Message Handlers
   ├─ SUBSCRIBE handler
   │  ├─ Parse subscription preferences (overdue, dueSoon)
   │  ├─ Store per-connection state
   │  └─ Apply filters to future notifications
   │
   ├─ ACK handler
   │  ├─ Log delivery timestamp
   │  ├─ Update monitoring metrics
   │  └─ No functional impact
   │
   └─ Error handler
      ├─ Validate message format
      ├─ Return ERROR response
      └─ Keep connection open

3. Notification Scheduler
   ├─ src/jobs/notification-scheduler.ts
   │  ├─ Runs every 60 seconds
   │  ├─ For each connected user:
   │  │  ├─ Query tasks (overdue, due_soon)
   │  │  ├─ Calculate delta (added, removed, updated)
   │  │  ├─ Generate notificationId
   │  │  └─ Send NOTIFICATION event
   │  │
   │  └─ Handle subscription preferences
   │     ├─ Filter based on subscriptions
   │     └─ Skip user if not subscribed
   │
   ├─ Scheduler library (node-cron or similar)
   └─ Background job runner

4. Notification Calculation
   ├─ Overdue query
   │  ├─ SELECT tasks WHERE status != DONE AND due_date < today
   │  ├─ Calculate daysOverdue
   │  └─ Order by due_date ASC
   │
   ├─ DueSoon query
   │  ├─ SELECT tasks WHERE status != DONE AND due_date BETWEEN today AND today+3
   │  ├─ Calculate daysUntilDue
   │  └─ Order by due_date ASC
   │
   └─ Delta calculation
      ├─ Compare currentState vs previousState
      ├─ Identify added, removed, updated
      └─ Generate changes object

5. Type Definitions
   ├─ src/types/websocket.ts
   │  ├─ NotificationMessage interface
   │  ├─ SubscribeMessage interface
   │  ├─ AckMessage interface
   │  ├─ NotificationObject interface
   │  └─ Message enums

6. Connection Management
   ├─ Keep-alive (ping/pong)
   │  ├─ Send ping every 60s
   │  ├─ Expect pong within 10s
   │  └─ Close connection if timeout
   │
   ├─ Reconnection support
   │  ├─ Auto-reconnect client-side (Phase 8)
   │  ├─ Exponential backoff with jitter
   │  └─ State recovery on reconnect
   │
   ├─ Session validation
   │  ├─ Validate session on connection
   │  ├─ Reject invalid sessions (401)
   │  └─ Check session TTL
   │
   └─ Connection limits
      ├─ Max 5 per user
      ├─ Max 10K concurrent total
      └─ Rate limit: 10 connects/min per IP

7. Error Handling
   ├─ Connection errors (401, 403, 429)
   ├─ Message errors (INVALID_JSON, INVALID_SUBSCRIBE_PAYLOAD)
   ├─ Server errors (500 → try again later)
   └─ Silent errors (network, timeout)

8. Monitoring & Logging
   ├─ Connection metrics
   │  ├─ Active connections
   │  ├─ Connection duration
   │  ├─ Errors per connection
   │  └─ Message throughput
   │
   ├─ Notification metrics
   │  ├─ Notifications sent per interval
   │  ├─ ACK rate
   │  ├─ Delivery latency
   │  └─ Subscription breakdown
   │
   └─ Logs
      ├─ Connection open/close
      ├─ SUBSCRIBE changes
      ├─ Errors (with ERROR message)
      └─ ACKs (optional, for diagnostics)

9. Testing
   ├─ Unit tests: 18+ tests
   │  ├─ Message parsing and validation
   │  ├─ Notification calculation (overdue, due_soon)
   │  ├─ Delta calculation logic
   │  ├─ Subscription filtering
   │  └─ Error handling
   │
   ├─ Integration tests: 6+ tests
   │  ├─ WebSocket connection and authentication
   │  ├─ SUBSCRIBE message handling
   │  ├─ NOTIFICATION delivery
   │  ├─ ACK handling
   │  ├─ Reconnection with state recovery
   │  └─ Rate limiting
   │
   └─ E2E tests: WS-001, WS-002 (Phase 9)
      ├─ OVERDUE notification flow
      └─ DUE_SOON notification flow

10. Documentation
    ├─ docs/WEBSOCKETS.md
    │  ├─ Connection flow diagram
    │  ├─ Message format reference
    │  ├─ Subscription syntax
    │  ├─ Error codes
    │  └─ Troubleshooting
    │
    └─ README: WebSocket notifications overview
```

### Dependencies

- ✅ Phase 1-6: All previous phases (authentication, tasks with due dates)

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **High WebSocket connection count** | Server memory exhaustion | Connection limit (5 per user, 10K total) |
| **Scheduler lag** | Delayed notifications | Monitor scheduler performance, increase frequency if needed |
| **Message delivery failures** | Notifications not received | ACK tracking, logging, monitoring |
| **Reconnection storms** | Server overwhelmed | Exponential backoff with jitter |
| **State synchronization bugs** | Delta calculation wrong | Unit tests for all edge cases |

### Success Criteria

- ✅ WebSocket endpoint accepts connections
- ✅ Authentication required for connection
- ✅ SUBSCRIBE messages update subscription state
- ✅ NOTIFICATION events sent every 60 seconds
- ✅ OVERDUE notifications generated correctly
- ✅ DUE_SOON notifications generated correctly
- ✅ ACK messages logged
- ✅ Reconnection with state recovery works
- ✅ 18+ unit tests passing
- ✅ 6+ integration tests passing
- ✅ Performance: 1000+ concurrent connections handled

### Validation Criteria

```
Validation Checklist:
□ WebSocket connects: wss://server/api/notifications → 101 Switching Protocols
□ AUTHENTICATED received: Server sends user confirmation
□ INITIAL_BATCH received: Baseline notification state
□ SUBSCRIBE accepted: Message processed, state updated
□ NOTIFICATION received: Every 60 seconds (or after changes)
□ OVERDUE tasks: Correctly identified (due < today)
□ DUE_SOON tasks: Correctly identified (today ≤ due ≤ today+3)
□ Delta calculation: Added/removed/updated correct
□ ACK accepted: Message logged
□ Reconnect: Within 5 min, subscription restored
□ Rate limiting: 10 connects/min per IP enforced
□ Concurrent connections: 1000+ handled without error
□ TypeScript: npm run type-check (0 errors)
□ Unit tests: npm run test websocket (18+ passing)
□ Integration tests: npm run test:integration websocket (6+ passing)
□ E2E tests: npm run test:e2e (WS-001, WS-002 passing)
```

### Sign-Off

- ✅ WebSocket connections working
- ✅ Notifications delivered in real-time
- ✅ OVERDUE and DUE_SOON working
- ✅ Reconnection working
- ✅ All tests passing
- ✅ Performance verified
- ✅ Ready for Phase 8

---

## Phase 8: Frontend Polish

**Duration**: 10-14 days  
**Team**: 1-2 frontend engineers  
**Status**: ⏳ BLOCKED (depends on Phases 1-7 backend)

### Inputs

- ✅ Phase 1-7: Backend complete
- ✅ Specification Phase 8: UI/UX (08-ui-spec.md)
- ✅ API endpoints available for integration
- ✅ WebSocket working

### Outputs

```
Deliverables:

1. React/Vue Components (7 screens)
   ├─ LoginScreen component
   │  ├─ OAuth buttons (Google, GitHub)
   │  ├─ Loading state during redirect
   │  ├─ Error handling with retry
   │  └─ Styles per design system
   │
   ├─ Dashboard component
   │  ├─ Project sidebar (collapsible on mobile)
   │  ├─ Task list with filtering/sorting
   │  ├─ Search bar (top navigation)
   │  ├─ Notification badge
   │  └─ Real-time updates from WebSocket
   │
   ├─ ProjectSidebar component
   │  ├─ Project list
   │  ├─ Add project button
   │  ├─ Archive section
   │  ├─ Settings link
   │  └─ Logout button
   │
   ├─ TaskList component
   │  ├─ Task items (card/row view)
   │  ├─ Checkbox to mark complete (instant)
   │  ├─ Filter/sort controls
   │  ├─ Search input
   │  ├─ Pagination or infinite scroll
   │  └─ Empty states
   │
   ├─ CreateTaskModal component
   │  ├─ Form fields (title, description, project, status, priority, dueDate)
   │  ├─ Form validation (real-time feedback)
   │  ├─ Submit button (disabled while loading)
   │  ├─ Cancel button
   │  └─ Success/error messages
   │
   ├─ EditTaskModal component
   │  ├─ Pre-populated form fields
   │  ├─ Additional buttons (delete, archive, duplicate)
   │  ├─ Timestamps display
   │  └─ Same validation as create
   │
   └─ NotificationsPanel component
      ├─ Real-time notification items
      ├─ Subscription toggles
      ├─ Connection status indicator
      ├─ Dismiss actions
      └─ Link to full notifications page

2. Component Library
   ├─ Base components
   │  ├─ Button (primary, secondary, danger, disabled, loading states)
   │  ├─ Input (text, textarea, with validation)
   │  ├─ Dropdown / Select
   │  ├─ Modal / Dialog
   │  ├─ Checkbox / Radio
   │  ├─ Toast / Alert
   │  └─ Spinner / Loader
   │
   ├─ Composite components
   │  ├─ Form with validation display
   │  ├─ Table / List
   │  ├─ Pagination controls
   │  ├─ Filter panel
   │  └─ Search bar

3. State Management
   ├─ Auth context
   │  ├─ Current user
   │  ├─ Login/logout functions
   │  └─ Session check on app load
   │
   ├─ Projects context
   │  ├─ Project list
   │  ├─ Selected project
   │  ├─ CRUD operations
   │  └─ Ownership validation
   │
   ├─ Tasks context
   │  ├─ Task list
   │  ├─ Filters/sort state
   │  ├─ CRUD operations
   │  └─ Real-time updates from WebSocket
   │
   ├─ Notifications context
   │  ├─ Notification list
   │  ├─ Subscription preferences
   │  ├─ Connection status
   │  └─ ACK handling

4. API Integration
   ├─ Authentication API calls
   │  ├─ Login (OAuth redirect handling)
   │  ├─ Get current user
   │  └─ Logout
   │
   ├─ Projects API calls
   │  ├─ Create, read, update, delete
   │  ├─ Error handling
   │  └─ Loading states
   │
   ├─ Tasks API calls
   │  ├─ CRUD operations
   │  ├─ Filtering/sorting
   │  ├─ Search
   │  └─ Status toggle
   │
   └─ WebSocket integration
      ├─ Connection on app load
      ├─ SUBSCRIBE to categories
      ├─ Listen for NOTIFICATION events
      ├─ Send ACK messages
      └─ Auto-reconnect with backoff

5. Styling
   ├─ Design system implementation
   │  ├─ Colors (primary, secondary, status colors)
   │  ├─ Typography (font sizes, weights)
   │  ├─ Spacing (margin, padding scale)
   │  ├─ Shadows and borders
   │  └─ Animations and transitions
   │
   ├─ Tailwind CSS or styled-components
   │  ├─ Utility classes or styled components
   │  ├─ Responsive breakpoints (mobile, tablet, desktop)
   │  ├─ Dark mode support (CSS variables or theme provider)
   │  └─ Custom theme configuration
   │
   └─ Responsive design
      ├─ Mobile first approach
      ├─ Touch targets ≥ 44×44px
      ├─ Hamburger menu on mobile
      ├─ Full-width modals on mobile
      └─ Optimized layouts per breakpoint

6. Accessibility
   ├─ Semantic HTML
   │  ├─ Proper heading structure
   │  ├─ Button vs link usage
   │  ├─ Form labels associated with inputs
   │  └─ ARIA roles where needed
   │
   ├─ Keyboard navigation
   │  ├─ Tab order logical
   │  ├─ Focus indicators visible
   │  ├─ Escape closes modals
   │  └─ Enter submits forms
   │
   ├─ Screen reader support
   │  ├─ ARIA labels for icons
   │  ├─ Live regions for notifications
   │  ├─ Error announcements
   │  └─ Form error descriptions
   │
   └─ Color contrast
      ├─ 4.5:1 for normal text
      ├─ 3:1 for UI components
      └─ Color alone doesn't convey information

7. Testing
   ├─ Component tests: 40+ tests (React Testing Library)
   │  ├─ Component rendering
   │  ├─ User interactions (click, input)
   │  ├─ State changes
   │  ├─ Error handling
   │  └─ Loading states
   │
   ├─ Integration tests: 10+ tests
   │  ├─ Full workflows (login → create task → complete task)
   │  ├─ API integration
   │  ├─ State management
   │  └─ WebSocket integration
   │
   ├─ E2E tests: 8+ tests (Cypress/Playwright)
   │  ├─ Login flow
   │  ├─ Create project
   │  ├─ Create task
   │  ├─ Complete task
   │  ├─ Search and filter
   │  ├─ Notifications
   │  └─ Logout flow
   │
   └─ Accessibility tests (axe-core, Lighthouse)
      ├─ Automated: 0 violations
      ├─ Manual keyboard navigation
      └─ Screen reader testing (NVDA, JAWS)

8. Performance
   ├─ Code splitting
   │  ├─ Lazy load routes
   │  ├─ Dynamic imports for heavy components
   │  └─ Vendor chunk optimization
   │
   ├─ Caching
   │  ├─ HTTP caching headers
   │  ├─ Service worker (PWA optional)
   │  └─ Local storage for state persistence
   │
   ├─ Optimizations
   │  ├─ Minimize and compress assets
   │  ├─ Tree shaking unused code
   │  ├─ Image optimization
   │  ├─ CSS minification
   │  └─ Bundle size < 500KB gzipped
   │
   └─ Metrics
      ├─ Lighthouse score ≥ 90
      ├─ Core Web Vitals: Good
      ├─ First Contentful Paint < 1.5s
      └─ Largest Contentful Paint < 2.5s

9. Documentation
   ├─ Component library documentation (Storybook)
   │  ├─ Component showcase
   │  ├─ Props documentation
   │  ├─ Usage examples
   │  └─ Accessibility notes
   │
   ├─ README
   │  ├─ Setup instructions
   │  ├─ Development commands
   │  ├─ Build process
   │  ├─ Deployment instructions
   │  └─ Architecture overview
   │
   └─ docs/FRONTEND.md
      ├─ Component structure
      ├─ State management patterns
      ├─ API integration guide
      ├─ WebSocket integration
      └─ Styling guide
```

### Dependencies

- ✅ Phase 1-7: Backend API working, WebSocket ready

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Complex state management** | Race conditions, data inconsistency | Use context + hooks pattern, test state changes |
| **API integration bugs** | UI shows wrong data | Mock API in tests, integration tests with real API |
| **WebSocket connection issues** | Notifications not appearing | Connection state machine, error handling |
| **Performance degradation** | Slow UX, high bounce rate | Code split, lazy load, monitor bundle size |
| **Accessibility issues** | Excludes users, legal risk | Lighthouse audits, manual testing, axe-core |

### Success Criteria

- ✅ All 7 screens implemented
- ✅ Users can complete full workflows (login → create project → create task → complete task)
- ✅ Real-time notifications working
- ✅ Search and filters working
- ✅ Responsive on mobile, tablet, desktop
- ✅ Accessibility: WCAG 2.1 AA compliant
- ✅ Performance: Lighthouse ≥ 90
- ✅ 40+ component tests passing
- ✅ 10+ integration tests passing
- ✅ 8+ E2E tests passing

### Validation Criteria

```
Validation Checklist:
□ Login page loads: No errors
□ Google login redirects: OAuth flow completes
□ GitHub login redirects: OAuth flow completes
□ Dashboard displays: Projects and tasks visible
□ Create project works: New project appears in sidebar
□ Create task works: New task appears in list
□ Complete task: Checkbox toggle works, notification sent
□ Search works: Type query → results update
□ Filters work: Apply filter → list updates
□ Notifications appear: Real-time updates from WebSocket
□ Mobile responsive: Layout adjusts on small screen
□ Tablet responsive: Layout optimized for medium screen
□ Keyboard navigation: Tab through all interactive elements
□ Screen reader: Elements announced correctly (NVDA)
□ Color contrast: 4.5:1 on all text
□ Lighthouse audit: Score ≥ 90
□ Performance: Load time < 3 seconds
□ Component tests: npm run test (40+ passing)
□ Integration tests: npm run test:integration (10+ passing)
□ E2E tests: npm run test:e2e (8+ passing)
□ Accessibility: axe-core scan (0 violations)
```

### Sign-Off

- ✅ All screens implemented
- ✅ All workflows working
- ✅ Responsive design verified
- ✅ Accessibility verified (WCAG 2.1 AA)
- ✅ Performance verified (Lighthouse ≥ 90)
- ✅ All tests passing
- ✅ Ready for Phase 9

---

## Phase 9: Testing & QA

**Duration**: 7-10 days  
**Team**: 1 QA engineer + 1 developer (support)  
**Status**: ⏳ BLOCKED (depends on Phase 8)

### Inputs

- ✅ Phase 1-8: Complete application
- ✅ Specification Phase 9: Testing Strategy (09-test-spec.md)
- ✅ All code committed and ready
- ✅ Staging environment available

### Outputs

```
Deliverables:

1. Test Execution Report
   ├─ Summary metrics
   │  ├─ Total tests run
   │  ├─ Pass/fail counts
   │  ├─ Code coverage percentage
   │  └─ Duration
   │
   ├─ Critical test results
   │  ├─ AUTH-001: Google Login
   │  ├─ AUTH-002: GitHub Login
   │  ├─ PROJECT-001: Create Project
   │  ├─ TASK-001: Create Task
   │  ├─ AUTHZ-001: User A cannot access User B data
   │  ├─ WS-001: OVERDUE notification
   │  └─ WS-002: DUE_SOON notification
   │
   ├─ Failure analysis
   │  ├─ List of failed tests
   │  ├─ Root cause per failure
   │  ├─ Severity (blocking, important, minor)
   │  └─ Fix priority
   │
   └─ Performance metrics
      ├─ API response times
      ├─ Database query times
      ├─ WebSocket latency
      ├─ Frontend performance (Lighthouse)
      └─ Load test results

2. Bug Report & Fixes
   ├─ Critical bugs (P0): 0 allowed
   ├─ High priority bugs (P1): Track and fix
   ├─ Medium priority bugs (P2): Note for v1.1
   └─ Low priority bugs (P3): Note for future

3. Security Test Results
   ├─ Authentication test results
   │  ├─ OAuth flow secure
   │  ├─ Session validation working
   │  └─ No information disclosure
   │
   ├─ Authorization test results
   │  ├─ User isolation verified
   │  ├─ No privilege escalation
   │  └─ No data leakage
   │
   └─ Vulnerability scan results
      ├─ No SQL injection vulnerabilities
      ├─ No XSS vulnerabilities
      ├─ No CSRF issues
      └─ No authentication bypasses

4. Performance Test Results
   ├─ Load testing (K6 or Artillery)
   │  ├─ 100 concurrent users
   │  ├─ 1000 concurrent users
   │  ├─ Response times under load
   │  └─ Error rates
   │
   ├─ Database performance
   │  ├─ Query times with 10K tasks
   │  ├─ Filter/sort performance
   │  ├─ Search performance
   │  └─ No N+1 queries
   │
   ├─ WebSocket performance
   │  ├─ Connection latency
   │  ├─ Message delivery latency
   │  ├─ Reconnection time
   │  └─ 1000+ concurrent connections
   │
   └─ Frontend performance
      ├─ Lighthouse score ≥ 90
      ├─ Core Web Vitals: Good
      ├─ Bundle size < 500KB
      └─ Time to interactive < 2.5s

5. Accessibility Report
   ├─ WCAG 2.1 AA Compliance
   │  ├─ Color contrast: 4.5:1
   │  ├─ Keyboard navigation: All elements accessible
   │  ├─ Screen reader: Proper ARIA labels
   │  └─ Focus indicators: Visible
   │
   ├─ Automated testing (axe-core)
   │  ├─ 0 violations
   │  ├─ 0 warnings
   │  └─ 0 best practice issues
   │
   └─ Manual testing
      ├─ Keyboard navigation verified
      ├─ Screen reader tested (NVDA, JAWS)
      └─ Mobile accessibility verified

6. Manual Testing Checklist
   ├─ User flows verified
   ├─ Edge cases tested
   ├─ Error messages clear
   ├─ UI/UX polish reviewed
   ├─ Cross-browser tested (Chrome, Firefox, Safari, Edge)
   ├─ Mobile devices tested (iPhone, Android)
   └─ All team sign-off

7. Production Readiness Checklist
   ├─ All critical tests passing
   ├─ Code coverage ≥ 80%
   ├─ No P0 security issues
   ├─ Performance benchmarks met
   ├─ Accessibility compliant
   ├─ Documentation complete
   ├─ Deployment runbooks ready
   ├─ Rollback plan documented
   ├─ Monitoring configured
   └─ Alerting configured

8. Sign-Off Documents
   ├─ QA Sign-Off
   │  ├─ All tests executed
   │  ├─ Critical tests passed
   │  ├─ No P0 issues
   │  ├─ Approved for production
   │  └─ QA lead signature
   │
   ├─ Security Sign-Off
   │  ├─ Security tests passed
   │  ├─ No vulnerabilities
   │  ├─ Authorization verified
   │  ├─ Authentication secure
   │  └─ Security lead signature
   │
   └─ Performance Sign-Off
      ├─ Performance tests passed
      ├─ Load testing passed
      ├─ Benchmarks met
      └─ Performance lead signature
```

### Dependencies

- ✅ Phase 1-8: Complete application ready for testing

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Critical bugs found** | Delays release | Fix immediately, re-test |
| **Security vulnerabilities** | Cannot ship | Fix before production, security review |
| **Performance issues** | Poor user experience | Optimize, add caching, scale infrastructure |
| **Flaky tests** | Unclear test validity | Fix tests, investigate timing issues |
| **Regression bugs** | Breaks existing functionality | Regression test suite, monitor logs |

### Success Criteria

- ✅ 100% of critical tests passing (AUTH-001, AUTH-002, TASK-001, AUTHZ-001, WS-001, WS-002)
- ✅ Code coverage ≥ 80%
- ✅ No P0 (blocking) security issues
- ✅ Performance benchmarks met
- ✅ WCAG 2.1 AA compliance
- ✅ All team sign-offs obtained
- ✅ Production checklist complete

### Validation Criteria

```
Validation Checklist:
□ Critical tests run: AUTH-001, AUTH-002, PROJECT-001, TASK-001, AUTHZ-001, WS-001, WS-002
□ All critical tests pass: 7/7 PASS
□ Code coverage: ≥ 80%
□ Security tests pass: No P0 issues
□ Performance tests pass: Load, database, WebSocket benchmarks met
□ Accessibility: WCAG 2.1 AA compliant (axe-core: 0 violations)
□ Cross-browser: Chrome, Firefox, Safari, Edge tested
□ Mobile: iPhone (iOS), Android tested
□ Manual testing: All workflows verified
□ QA sign-off: Document signed
□ Security sign-off: Document signed
□ Performance sign-off: Document signed
□ Production checklist: 100% complete
```

### Sign-Off

- ✅ All tests passing
- ✅ No P0 issues
- ✅ Security verified
- ✅ Performance verified
- ✅ Accessibility verified
- ✅ Team sign-offs obtained
- ✅ Ready for Phase 10

---

## Phase 10: Documentation

**Duration**: 3-5 days  
**Team**: 1 developer + 1 technical writer (optional)  
**Status**: ⏳ BLOCKED (depends on Phase 9)

### Inputs

- ✅ Phase 1-9: Complete application tested
- ✅ All specifications drafted
- ✅ Code completed with comments
- ✅ Tests passing with reports

### Outputs

```
Deliverables:

1. User Documentation
   ├─ docs/USER_GUIDE.md
   │  ├─ Getting started (login, first task)
   │  ├─ Creating projects
   │  ├─ Creating tasks
   │  ├─ Filtering and searching
   │  ├─ Notifications
   │  ├─ FAQ
   │  └─ Screenshots/screencasts
   │
   ├─ In-app help
   │  ├─ Tooltips on key features
   │  ├─ Help modal (?)
   │  └─ Contextual hints
   │
   └─ Email documentation
      ├─ Welcome email template
      ├─ Onboarding email series (optional)
      └─ Password reset email template

2. API Documentation
   ├─ docs/API.md (OpenAPI/Swagger)
   │  ├─ Authentication endpoints
   │  ├─ Project endpoints
   │  ├─ Task endpoints
   │  ├─ Search endpoints
   │  ├─ Error codes and meanings
   │  ├─ Rate limits
   │  ├─ Pagination
   │  ├─ Request/response examples
   │  └─ cURL command examples
   │
   └─ Swagger/OpenAPI spec
      ├─ Auto-generated from annotations
      ├─ Interactive Swagger UI
      └─ Downloadable OpenAPI JSON

3. Developer Documentation
   ├─ README.md (comprehensive)
   │  ├─ Project overview
   │  ├─ Technology stack
   │  ├─ Quick start (setup, run)
   │  ├─ Project structure
   │  ├─ Contributing guidelines
   │  ├─ Code standards
   │  ├─ Testing
   │  ├─ Deployment
   │  └─ License
   │
   ├─ docs/ARCHITECTURE.md
   │  ├─ System architecture diagram
   │  ├─ Component breakdown
   │  ├─ Database schema
   │  ├─ API layer design
   │  ├─ Authentication flow
   │  ├─ Session management
   │  ├─ WebSocket architecture
   │  ├─ Data flow diagrams
   │  └─ Scaling considerations
   │
   ├─ docs/DEVELOPMENT.md
   │  ├─ Local setup
   │  ├─ npm scripts
   │  ├─ Docker setup
   │  ├─ Database migrations
   │  ├─ Seeding test data
   │  ├─ Running tests
   │  ├─ Code linting
   │  ├─ Type checking
   │  ├─ Debugging tips
   │  └─ Common issues and solutions
   │
   ├─ docs/TESTING.md
   │  ├─ Test strategy overview
   │  ├─ Unit testing
   │  ├─ Integration testing
   │  ├─ E2E testing
   │  ├─ Writing tests
   │  ├─ Running test suites
   │  ├─ Coverage reports
   │  └─ CI/CD integration
   │
   ├─ docs/DEPLOYMENT.md
   │  ├─ Staging deployment
   │  ├─ Production deployment
   │  ├─ Blue-green deployment
   │  ├─ Rollback procedures
   │  ├─ Database migrations in production
   │  ├─ Monitoring and alerting
   │  ├─ Performance tuning
   │  └─ Security checklist
   │
   ├─ docs/SECURITY.md
   │  ├─ Security overview
   │  ├─ Authentication security
   │  ├─ Authorization checks
   │  ├─ Data encryption
   │  ├─ Session management
   │  ├─ CSRF protection
   │  ├─ CORS configuration
   │  ├─ Rate limiting
   │  ├─ Vulnerability disclosure policy
   │  └─ Security incident response
   │
   ├─ docs/OPERATIONS.md
   │  ├─ Runbooks (procedures for common tasks)
   │  ├─ On-call procedures
   │  ├─ Incident response
   │  ├─ Backup and recovery
   │  ├─ Database administration
   │  ├─ Log management
   │  ├─ Performance monitoring
   │  └─ Troubleshooting guide
   │
   ├─ CONTRIBUTING.md
   │  ├─ Code of conduct
   │  ├─ How to contribute
   │  ├─ Fork and branch workflow
   │  ├─ Commit message standards
   │  ├─ Pull request process
   │  ├─ Code review guidelines
   │  ├─ Style guide
   │  └─ Issue templates
   │
   └─ CODE_OF_CONDUCT.md
      ├─ Community standards
      ├─ Unacceptable behavior
      ├─ Reporting violations
      └─ Enforcement policy

4. Architecture Diagrams
   ├─ System diagram (high-level)
   ├─ Database diagram (ER)
   ├─ Authentication flow diagram
   ├─ WebSocket architecture diagram
   ├─ API request/response flow
   ├─ Deployment architecture
   └─ Scaling architecture (future)

5. API Examples
   ├─ cURL examples for all endpoints
   ├─ JavaScript fetch examples
   ├─ Python requests examples
   └─ Postman collection

6. Troubleshooting Guide
   ├─ Common issues and solutions
   │  ├─ Docker setup issues
   │  ├─ Database connection issues
   │  ├─ Redis connection issues
   │  ├─ OAuth redirect issues
   │  ├─ WebSocket connection issues
   │  ├─ Performance issues
   │  ├─ Test failures
   │  └─ Deployment issues
   │
   └─ Contact support information

7. Release Notes
   ├─ v1.0.0 Release Notes
   │  ├─ Features
   │  ├─ Bug fixes
   │  ├─ Security updates
   │  ├─ Performance improvements
   │  ├─ Known issues
   │  ├─ Breaking changes (if any)
   │  └─ Upgrade instructions
   │
   └─ Changelog
      ├─ Complete commit history
      └─ Release tags

8. Inline Code Documentation
   ├─ JSDoc comments on all functions
   ├─ Type annotations
   ├─ README in each directory
   └─ Complex algorithm explanations

9. Documentation Site (Optional)
   ├─ docusaurus or similar tool
   ├─ Searchable documentation
   ├─ API documentation interactive
   ├─ Code snippets with syntax highlighting
   └─ Version management

10. Sign-Off Document
    ├─ Technical writer/lead approval
    ├─ Developer review of accuracy
    ├─ Product owner review of completeness
    └─ Documentation sign-off
```

### Dependencies

- ✅ Phase 1-9: Complete application tested

### Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| **Outdated documentation** | Developers confused | Keep docs updated with code, review before each release |
| **Incomplete documentation** | Support tickets increase | Use documentation checklist, review completeness |
| **Poor documentation quality** | Hard to understand | Technical writer review, peer feedback |
| **Missing examples** | Developers frustrated | Add examples for every major feature |

### Success Criteria

- ✅ User guide complete
- ✅ API documentation complete
- ✅ Developer documentation complete
- ✅ Architecture documented
- ✅ Deployment procedures documented
- ✅ Security documentation complete
- ✅ Troubleshooting guide complete
- ✅ All code has inline documentation
- ✅ Release notes published
- ✅ Documentation reviewed and approved

### Validation Criteria

```
Validation Checklist:
□ README.md complete and accurate
□ API documentation: All endpoints documented with examples
□ Developer setup: Can new dev follow README and get running
□ Architecture diagrams: Present and up-to-date
□ Security documentation: All controls explained
□ Deployment procedures: Step-by-step for staging and production
□ Troubleshooting: Common issues addressed
□ Code: JSDoc comments on public functions
□ Examples: cURL, JS, Python examples provided
□ Release notes: Published with v1.0.0
□ Changelog: Complete commit history
□ TOC: Table of contents for all major docs
□ Search: Documentation searchable (if using doc site)
□ Links: All internal links working
□ Formatting: Consistent markdown formatting
□ Technical writer/lead review: Approved
```

### Sign-Off

- ✅ User documentation complete
- ✅ API documentation complete
- ✅ Developer documentation complete
- ✅ Architecture documented
- ✅ Deployment procedures documented
- ✅ All documentation reviewed and approved
- ✅ Ready for production release

---

## Post-Implementation (Weeks 11-14)

### Week 11: Staging & Performance

```
□ Deploy Phase 1-10 to staging
□ Run full test suite on staging
□ Performance testing with realistic load
□ Manual QA on staging (team + stakeholders)
□ Security audit on staging
□ Fix any staging issues
□ Prepare production deployment
```

### Week 12: Production Hardening

```
□ Set up monitoring and alerting
□ Configure backups and disaster recovery
□ Set up logging and log aggregation
□ Configure CDN and caching
□ Performance tuning in production
□ Security hardening
□ Database optimization
□ Load testing to capacity
□ Prepare runbooks and procedures
□ Train operations team
```

### Week 13-14: Production Release

```
□ Blue-green deployment setup
□ Deploy to production (blue)
□ Smoke testing on production
□ Monitor for issues (1 hour)
□ Switch traffic to production (green)
□ Monitor for 24 hours
□ Celebrate! 🎉
□ On-call support ready
□ Post-launch monitoring
□ Gather user feedback
```

---

## Resource Requirements

### Team Composition

```
Backend Engineers:  2-3 (Phases 1-7, 9)
Frontend Engineers: 1-2 (Phase 8)
QA Engineer:        1   (Phase 9)
Technical Lead:     1   (Oversight)
Product Manager:    1   (Requirements, prioritization)
DevOps Engineer:    1   (Infrastructure, deployment)
Technical Writer:   0.5 (Phase 10, optional)
```

### Tools & Infrastructure

```
Development:
  - IDEs (VS Code, IntelliJ)
  - Git repository (GitHub/GitLab)
  - Docker & Docker Compose
  - Node.js 18+, npm/yarn

Testing:
  - Jest (unit tests)
  - Supertest (integration tests)
  - Cypress/Playwright (E2E tests)
  - K6 (load testing)

Deployment:
  - PostgreSQL 14+
  - Redis 7+
  - Docker containers
  - Kubernetes (optional, future)

Monitoring:
  - Sentry (error tracking)
  - Datadog/New Relic (APM)
  - Prometheus/Grafana (metrics)
  - ELK Stack (logging)

CI/CD:
  - GitHub Actions
  - Docker Registry
  - Deployment automation
```

---

## Success Criteria Summary

| Phase | Success | Blocker? |
|-------|---------|----------|
| 1 (Setup) | Team can run locally | Yes |
| 2 (Database) | Schema working, migrations pass | Yes |
| 3 (Auth) | Login working, security verified | Yes |
| 4 (Projects) | CRUD working, authorization verified | Yes |
| 5 (Tasks) | CRUD + filters + sorting working | Yes |
| 6 (Search) | Full-text search working | No |
| 7 (WebSockets) | Real-time notifications working | Yes |
| 8 (Frontend) | All screens working, responsive | Yes |
| 9 (Testing) | Critical tests passing, no P0 issues | Yes |
| 10 (Docs) | Complete and accurate | No |

---

## Final Checklist

### Pre-Production

```
□ All code committed and reviewed
□ All tests passing (unit, integration, E2E)
□ No P0 (blocking) security issues
□ Performance benchmarks met
□ Accessibility compliant (WCAG 2.1 AA)
□ Documentation complete
□ Deployment procedures documented
□ Rollback plan ready
□ Monitoring configured
□ Alerting configured
□ On-call schedule ready
□ Team trained on procedures
□ Stakeholders signed off
```

### Production Ready

- ✅ All phases complete
- ✅ All tests passing
- ✅ Security verified
- ✅ Performance verified
- ✅ Documentation complete
- ✅ Team ready to support
- ✅ Ready for launch! 🚀

---

**Status**: ✅ **ROADMAP COMPLETE**

**Next Step**: Begin Phase 1 execution

