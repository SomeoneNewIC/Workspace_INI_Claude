# Local Development Strategy Analysis

**Date:** 2026-08-04  
**Project:** INI ToDoManager V2  
**Issue:** PostgreSQL not installed for local development  
**Status:** Strategy analysis (no implementation)

---

## Current State

### Infrastructure Inventory
- ✅ Node.js v24.18.0
- ✅ pnpm package manager
- ✅ NestJS backend (fully implemented)
- ✅ Next.js frontend (fully implemented)
- ✅ Prisma ORM (PostgreSQL-configured)
- ✅ All tests pass (66/66) with mocked database
- ❌ PostgreSQL database
- ❌ Docker
- ❌ SQLite

### Current Blockers
```
Backend Runtime:
✓ Modules initialize
✓ Routes map
✓ WebSocket gateway loads
✗ Database connection
  └─ PrismaClientInitializationError P1001
     Can't reach database server at localhost:5432
```

### What Works Without Database
- ✅ All unit tests (mocked PrismaService)
- ✅ Build system
- ✅ TypeScript compilation
- ✅ Frontend development (with mocked API)
- ✅ WebSocket gateway initialization
- ✅ REST route definition

### What Needs Database
- ❌ Backend runtime (Prisma connects on startup)
- ❌ Integration testing
- ❌ API endpoint testing (real queries)
- ❌ Database migrations
- ❌ Data persistence

---

## Option Evaluation Matrix

| Aspect | Option A | Option B | Option C | Option D |
|--------|----------|----------|----------|----------|
| **Strategy** | PostgreSQL | SQLite | Mock Repo | Frontend-Only |
| **Effort** | Low | Medium | High | Medium |
| **Risk** | Very Low | Medium | High | Low |
| **Code Impact** | None | Moderate | Severe | Low |
| **Maintainability** | Excellent | Medium | Poor | Good |
| **Production Parity** | 100% | 95% | 20% | 0% |
| **Timeline** | 30 min | 4-6 hrs | 16+ hrs | 2-3 hrs |

---

## Option A: Run with PostgreSQL ✅ RECOMMENDED

### Summary
Install PostgreSQL (or Docker + PostgreSQL) and run the actual database locally.

### Technical Implementation

#### Docker Approach (Recommended)
```bash
# Install Docker Desktop from https://www.docker.com/products/docker-desktop
# Then:
docker run --name ini-postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_DB=ini_todomanager \
  -p 5432:5432 \
  -d postgres:16-alpine

# Backend .env already has:
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ini_todomanager
```

#### Direct PostgreSQL Approach
```bash
# Windows: Download from https://www.postgresql.org/download/windows/
# Or: choco install postgresql
# Then configure .env with connection string
```

### Effort Assessment

| Task | Time | Complexity |
|------|------|------------|
| Install Docker Desktop | 15 min | Very Low |
| Run Docker container | 5 min | Very Low |
| Verify connection | 5 min | Very Low |
| **Total** | **25 minutes** | **Very Low** |

### Risk Analysis

**Risk Level:** 🟢 **VERY LOW**

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Docker installation fails | 5% | Medium | Use native PostgreSQL install |
| Port 5432 already in use | 15% | Low | Change port in .env |
| Database initialization fails | 2% | Low | Re-run docker command |
| Data loss on restart | N/A | None | Container volume can persist |

### Code Impact

**Impact Level:** 🟢 **NONE**

- ✅ No code changes required
- ✅ Schema already optimized for PostgreSQL
- ✅ Tests already mock the database
- ✅ All connections work as-is
- ✅ Migrations handled by Prisma

### Maintainability

**Rating:** 🟢 **EXCELLENT**

**Advantages:**
- Production-identical environment
- Supports full feature testing
- Industry standard setup
- Easy to share setup with team
- Supports CI/CD pipeline
- Real data persistence
- Zero technical debt

**Disadvantages:**
- Requires external tool installation
- Uses local disk space
- Needs manual startup/shutdown

### Development Workflow

```bash
# 1. Start database (one-time or before each session)
docker run --name ini-postgres ... postgres:16-alpine

# 2. Start backend
cd apps/backend
npm run dev
# Backend connects immediately, no errors

# 3. Start frontend
cd apps/frontend
npm run dev

# 4. Development proceeds normally
# - All API endpoints work
# - Data persists between sessions
# - Full backend functionality
```

### Production Parity

**Match Level:** 🟢 **100%**

- Development environment = production environment
- No surprises when deploying
- Tests validate real database operations
- Schema migrations tested locally

### Long-term Maintainability

**Score:** 🟢 **EXCELLENT**

- Team can onboard quickly ("install Docker")
- No divergence between dev and prod
- Database-specific optimizations apply locally
- No technical debt
- Supports performance testing

### When to Choose Option A

✅ Best choice if:
- You have Docker or can install it
- You want production-like environment
- You plan to test full backend functionality
- You're part of a team (reproducible setup)
- You care about data persistence
- You want zero configuration drift

---

## Option B: SQLite Fallback

### Summary
Modify Prisma schema to support SQLite for development, PostgreSQL for production.

### Technical Implementation

#### 1. Create Prisma Schema Variants

```prisma
# prisma/schema.dev.prisma
datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

# prisma/schema.prod.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

#### 2. NPM Scripts to Switch

```json
{
  "scripts": {
    "prisma:dev": "prisma --schema=prisma/schema.dev.prisma",
    "prisma:prod": "prisma --schema=prisma/schema.prod.prisma",
    "dev": "NODE_ENV=development nest start --watch",
    "build": "nest build"
  }
}
```

#### 3. PrismaService Adapter

```typescript
// dynamic Prisma loading
import { Dev as DevPrisma } from './prisma/schema.dev.prisma';
import { Prod as ProdPrisma } from './prisma/schema.prod.prisma';

const prisma = process.env.NODE_ENV === 'development' 
  ? new DevPrisma() 
  : new ProdPrisma();
```

### Effort Assessment

| Task | Time | Complexity |
|------|------|------------|
| Create schema variants | 30 min | Medium |
| Modify PrismaService adapter | 45 min | Medium-High |
| Update npm scripts | 15 min | Low |
| Test migration process | 45 min | Medium |
| Update documentation | 30 min | Low |
| **Total** | **2.5-3 hours** | **Medium** |

### Risk Analysis

**Risk Level:** 🟡 **MEDIUM**

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Schema incompatibility | 40% | High | Maintain both schemas carefully |
| SQLite quirks (no arrays, JSON) | 60% | High | Test common queries on both |
| Migration script differences | 30% | Medium | Create platform-specific migrations |
| Connection string format differences | 25% | Low | Use adapter layer |
| Transactional behavior differs | 35% | Medium | Test transactions on both |

### Code Impact

**Impact Level:** 🟡 **MODERATE**

```
Files modified:
├─ prisma/schema.prisma → split into schema.dev.prisma + schema.prod.prisma
├─ apps/backend/src/database/prisma.service.ts → adapter logic
├─ apps/backend/package.json → new scripts
├─ apps/backend/.env.development → dev connection string
└─ apps/backend/.env.production → prod connection string

Affected services:
├─ ProjectService (uses Prisma)
├─ TaskService (uses Prisma)
├─ NotificationService (uses Prisma)
└─ All database queries

Technical debt: Medium
- Two schema files to maintain in sync
- Platform detection logic in service
- Different behavior locally vs deployed
```

### Maintainability

**Rating:** 🟡 **MEDIUM**

**Advantages:**
- No external dependencies
- Works offline
- Fast startup
- Familiar to frontend developers
- No installation needed

**Disadvantages:**
- Two schemas to maintain
- SQLite lacks PostgreSQL features (arrays, JSON operators)
- Query behavior differences
- Transactional semantics differ
- Harder to debug production issues
- Tests pass locally but fail in prod
- Team must understand dual-schema approach

### Database Feature Compatibility Issues

| Feature | PostgreSQL | SQLite | Impact |
|---------|------------|--------|--------|
| UUID | ✅ Native | ⚠️ String | Works but slower |
| JSON columns | ✅ Yes | ⚠️ Limited | Notifications tags affected |
| Array types | ✅ Yes | ❌ No | Task tags need workaround |
| Transactions | ✅ Full ACID | ✅ Full ACID | Compatible |
| Indexes | ✅ Yes | ✅ Yes | Compatible |
| Foreign keys | ✅ Yes | ⚠️ Disabled by default | Need pragma |
| Pagination (LIMIT/OFFSET) | ✅ Yes | ✅ Yes | Compatible |
| JSON operators | ✅ Yes | ❌ No | Query differences |

### Development Workflow

```bash
# Development (SQLite)
npm run prisma:dev db push  # create schema
npm run dev                  # backend starts with SQLite

# Before pushing to production
npm run build
npm run test

# Production deployment
npm run prisma:prod db push  # create schema
npm run build
npm start
```

### Production Parity

**Match Level:** 🟡 **85%**

- 85% of queries work the same
- 15% need platform-specific handling
- Data types mostly compatible
- Advanced features (JSON operators) not tested locally

### Long-term Maintainability

**Score:** 🟡 **MEDIUM**

**6-month outlook:**
- ✅ Still works for basic CRUD
- ⚠️ Schema drift if not carefully managed
- ⚠️ Team confusion about which schema is correct
- ❌ Prod bugs not reproducible locally
- ❌ Difficulty onboarding new developers

### When to Choose Option B

⚠️ Choose Option B if:
- You absolutely cannot install Docker/PostgreSQL
- You're on an air-gapped network
- You only do frontend/simple API testing
- You understand SQLite limitations
- You're willing to maintain dual schemas

⚠️ NOT recommended if:
- You test real data operations
- You care about production parity
- You have a team (inconsistent setups)
- You use PostgreSQL-specific features

---

## Option C: Mock Repository Layer

### Summary
Replace real Prisma service with in-memory mock repository for development.

### Technical Implementation

#### 1. Create Repository Interface

```typescript
// src/database/repository.interface.ts
export interface IProjectRepository {
  create(userId: string, data: CreateProjectDto): Promise<Project>;
  findMany(userId: string): Promise<Project[]>;
  findUnique(userId: string, projectId: string): Promise<Project | null>;
  update(userId: string, projectId: string, data: UpdateProjectDto): Promise<Project>;
  delete(userId: string, projectId: string): Promise<void>;
}
```

#### 2. Create Mock Implementation

```typescript
// src/database/mock-repository.ts
@Injectable()
export class MockProjectRepository implements IProjectRepository {
  private projects: Map<string, Project[]> = new Map();
  
  async create(userId: string, data: CreateProjectDto): Promise<Project> {
    const project = { id: uuid(), userId, ...data };
    if (!this.projects.has(userId)) {
      this.projects.set(userId, []);
    }
    this.projects.get(userId)!.push(project);
    return project;
  }
  // ... other methods
}
```

#### 3. Provide in NestJS Module

```typescript
// src/database/database.module.ts
@Module({
  providers: [
    {
      provide: 'ProjectRepository',
      useClass: process.env.NODE_ENV === 'development' 
        ? MockProjectRepository 
        : PrismaProjectRepository,
    },
  ],
})
export class DatabaseModule {}
```

#### 4. Update Services

```typescript
// src/project/project.service.ts
constructor(
  @Inject('ProjectRepository') 
  private repository: IProjectRepository
) {}
```

### Effort Assessment

| Task | Time | Complexity |
|------|------|------------|
| Define repository interfaces | 2 hrs | High |
| Implement mock repository | 4 hrs | High |
| Rewrite ProjectService | 2 hrs | Medium |
| Rewrite TaskService | 2 hrs | Medium |
| Rewrite NotificationService | 1.5 hrs | Medium |
| Update tests | 2 hrs | Medium |
| Fix edge cases | 3 hrs | High |
| **Total** | **16.5+ hours** | **Very High** |

### Risk Analysis

**Risk Level:** 🔴 **HIGH**

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Mock behavior diverges from real DB | 90% | Severe | Extensive testing needed |
| Complex queries fail in mock | 70% | Severe | Write custom mock logic |
| Tests pass but production fails | 85% | Severe | Gap between dev and prod |
| Relationship handling errors | 60% | Medium | Mock all FK relationships |
| Transaction semantics ignored | 100% | High | In-memory can't replicate |
| Race conditions in tests | 40% | Medium | Single-threaded mock masks issues |

### Code Impact

**Impact Level:** 🔴 **SEVERE**

```
Files affected:
├─ src/database/ → new repository layer (400+ lines)
├─ src/project/project.service.ts → inject repository (50+ lines)
├─ src/task/task.service.ts → inject repository (50+ lines)
├─ src/notification/notification.service.ts → inject repository (50+ lines)
├─ src/project/project.service.spec.ts → major refactoring
├─ src/task/task.service.spec.ts → major refactoring
├─ src/notification/notification.service.spec.ts → major refactoring
└─ app.module.ts → provider configuration

Lines of code: ~800+ new lines
Affected services: All database operations
Technical debt: High (divergence from Prisma)
```

### Maintainability

**Rating:** 🔴 **POOR**

**Advantages:**
- No external dependencies
- Runs offline
- Fast startup
- Good for UI testing

**Disadvantages:**
- Separate code path for development
- Hard to keep in sync with real database
- Complex relationship mocking needed
- Tests become a lie (pass locally, fail prod)
- Debugging production issues impossible
- Team confusion about data model
- Onboarding nightmare ("why is mock different?")
- Technical debt multiplies over time

### Issues with Mock Approach

**Example 1: Array/JSON fields**
```typescript
// Real Prisma: task.tags is PostgreSQL array
// Mock: Must store as array or string

// Query differences:
// Prisma: WHERE tags @> '["important"]'
// Mock: Must manually check array contents
```

**Example 2: Transactions**
```typescript
// Real: await prisma.$transaction([...])
// Mock: Single-threaded, no race condition simulation

// Production bug: Two users create same project
// Mock: Never reproduces (no concurrency)
```

**Example 3: Constraints**
```typescript
// Real: UNIQUE constraint on (userId, email)
// Mock: Manual checking needed

// Production bug: Duplicates created
// Mock: Never reproduces (check is missing)
```

### Development Workflow

```bash
# Development (Mock)
npm run dev  # Starts with in-memory mock
# Data lost on restart
# Relationships might not work
# Queries might behave differently

# Testing
npm test  # Tests pass because everything mocked
# But real backend would fail

# Production
npm start  # Real Prisma
# Unexpected errors
# Data migration issues
```

### Production Parity

**Match Level:** 🔴 **20%**

- Only basic CRUD operations work
- Complex queries fail
- Constraints not enforced
- Relationships not validated
- Transactions don't work
- 80% feature gap

### Long-term Maintainability

**Score:** 🔴 **VERY POOR**

**1-month outlook:**
- ❌ Mock diverges from real schema
- ❌ Team complaints: "Why different?"
- ❌ Tests become unreliable

**6-month outlook:**
- ❌ Two separate codebases to maintain
- ❌ Production bugs no one can reproduce
- ❌ New feature development blocked
- ❌ Technical debt paralyzes project

### When to Choose Option C

❌ **NOT RECOMMENDED** for backend development

Only consider if:
- Frontend team needs API mocking for UI testing (separate from backend)
- You're doing pure UI development (skip backend entirely)
- You explicitly want to diverge from production (not recommended)

---

## Option D: Frontend-Only Development Mode

### Summary
Mock the entire backend API for frontend development, allowing UI work without backend.

### Technical Implementation

#### 1. Create Mock API Interceptor

```typescript
// apps/frontend/lib/mock-api.ts
export const mockApi = {
  projects: [
    { id: '1', name: 'Project 1', description: '...' },
    { id: '2', name: 'Project 2', description: '...' },
  ],
  tasks: [
    { id: '1', title: 'Task 1', priority: 'HIGH', status: 'PENDING' },
  ],
};

export const interceptApiCall = async (url: string, options: any) => {
  if (url.includes('/projects')) {
    return { data: mockApi.projects };
  }
  // ... other endpoints
};
```

#### 2. Setup Mock in Development

```typescript
// apps/frontend/lib/api.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
});

if (process.env.NEXT_PUBLIC_MOCK_MODE === 'true') {
  api.interceptors.response.use(interceptApiCall);
}
```

#### 3. Update Environment

```env
# apps/frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001/api
NEXT_PUBLIC_MOCK_MODE=true
```

### Effort Assessment

| Task | Time | Complexity |
|------|------|------------|
| Design mock data structure | 30 min | Low |
| Create mock API responses | 45 min | Low |
| Setup axios interceptor | 30 min | Low |
| Create mock data fixtures | 45 min | Low |
| Update tests for mock mode | 30 min | Low |
| Documentation | 15 min | Low |
| **Total** | **2.5-3 hours** | **Low** |

### Risk Analysis

**Risk Level:** 🟢 **LOW**

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Frontend diverges from backend spec | 40% | Medium | Document mock API contract |
| Mocks out of sync with real API | 50% | Medium | Update mocks when API changes |
| Shipping mocks to production | 5% | High | Use NODE_ENV checks |
| Complex UI logic can't be tested | 0% | N/A | Doesn't apply (UI is tested) |

### Code Impact

**Impact Level:** 🟢 **LOW**

```
Files affected:
├─ apps/frontend/lib/mock-api.ts → new file (150-300 lines)
├─ apps/frontend/lib/api.ts → add conditional (5-10 lines)
├─ apps/frontend/.env.local → add flag
└─ apps/frontend/__tests__/ → mock setup

Impact: Isolated to frontend
No backend changes
Easy to remove/toggle
Clean separation
```

### Maintainability

**Rating:** 🟢 **GOOD**

**Advantages:**
- Isolates UI development from backend
- UI team can work independently
- Fast feedback loop
- No backend needed to run UI
- Easy to toggle on/off
- Tests UI behavior, not API behavior
- Zero impact on production
- Supports parallel development

**Disadvantages:**
- Mocks must stay in sync with real API
- API errors not tested
- Integration bugs discovered late
- Doesn't test backend functionality

### Development Workflow

```bash
# Frontend development (mock mode)
NEXT_PUBLIC_MOCK_MODE=true npm run dev

# UI team works on features
# Tests all React/UI logic
# Uses mock data

# Backend team develops independently
# May or may not be running

# Before deployment
# Switch to real backend
NEXT_PUBLIC_MOCK_MODE=false npm run dev
# Test against real API
# Fix integration issues
```

### Production Parity

**Match Level:** 🟢 **95%**

- Frontend renders identically
- API contract must match exactly
- Untested: error handling, edge cases
- Untested: real data variations

### Long-term Maintainability

**Score:** 🟢 **GOOD**

**Advantages:**
- UI development unblocked
- Mocks help document API contract
- Easy onboarding for frontend devs
- Can be used for E2E tests
- Works offline

**Disadvantages:**
- Mocks must be maintained
- Can become outdated
- Need discipline to keep synchronized

### When to Choose Option D

✅ Choose Option D if:
- Frontend team develops independently
- Backend takes time to set up
- You want to unblock UI work
- You're doing feature development on UI
- You want to test UI logic in isolation
- You can maintain mock API

✅ Combine with Option A:
```
Frontend development: Use mocks
Backend development: Use real database
Integration: Both running, real API
```

---

## Recommendation Matrix

### For Solo Developer
**Best:** Option A (PostgreSQL via Docker)
- Simplest setup (2-3 tools)
- Production-like environment
- Tests everything
- 25 minutes to complete

### For Frontend Team
**Best:** Option D (Frontend mocks) + Option A (Backend DB)
- Frontend team: mock API, UI testing
- Backend team: real database, API development
- Integration: both connect when needed
- Parallel work enabled

### For Backend Team
**Best:** Option A (PostgreSQL via Docker)
- Only option that tests real data operations
- Required for API testing
- Only way to verify database behavior
- Essential for production deployment

### For Air-Gapped/Offline Work
**Consider:** Option B (SQLite)
- No network needed
- Some limitations accepted
- Understand the risks
- Plan for production validation

### NOT Recommended
**Avoid:** Option C (Mock repository)
- Too much effort
- Too much maintenance burden
- Diverges from production
- Creates false test results
- Long-term technical debt

---

## Implementation Priority

### Phase 1: Do Now (Prerequisites)
1. ✅ Install Node.js v24+ (already done)
2. ✅ Build system working (already done)
3. ✅ Tests passing (already done)
4. ✅ Frontend running (already done)

### Phase 2: Choose One
**RECOMMENDED:** Option A (PostgreSQL)
```bash
# Install Docker (or PostgreSQL directly)
# Run: docker run -e POSTGRES_PASSWORD=postgres ...
# Done: 25 minutes
```

**IF you can't install Docker:**
Option D (Frontend mocks for UI development)
```bash
# Mock API layer
# Frontend team proceeds
# Backend team uses different approach
```

### Phase 3: Extend Capability
If choosing Option A:
- ✅ Have production-like local environment
- ✅ Can test everything
- ✅ Can add Option D later for team parallel work

If choosing Option D:
- ❌ Cannot easily switch to Option A later
- ❌ Backend testing blocked
- ⚠️ Plan to eventually add Option A

---

## Quick Reference

### Time to Productive Development

| Option | Time | Quality |
|--------|------|---------|
| A: PostgreSQL | 25 min | ✅ Production-ready |
| B: SQLite | 3 hrs | ⚠️ Development only |
| C: Mock Repo | 16+ hrs | ❌ Fragile |
| D: Frontend Mock | 3 hrs | ✅ UI-focused |

### Effort/Benefit Ratio

| Option | Benefit | Effort | Ratio |
|--------|---------|--------|-------|
| A | Excellent | Very Low | 100:1 ✅ |
| B | Medium | Medium | 2:1 |
| C | Low | Very High | 0.1:1 ❌ |
| D | Good (UI) | Low | 20:1 ✅ |

### Recommendation Summary

```
╔══════════════════════════════════════════════════════════════╗
║  RECOMMENDED: Option A (PostgreSQL + Docker)                ║
║                                                              ║
║  ✅ 25-minute setup                                          ║
║  ✅ Production-identical environment                         ║
║  ✅ Test all features                                        ║
║  ✅ Team-friendly (reproducible setup)                       ║
║  ✅ Zero technical debt                                      ║
║  ✅ Enables continuous development                           ║
║                                                              ║
║  ACTION: Install Docker, run 1 command                       ║
║  RESULT: Full-stack development ready                        ║
╚══════════════════════════════════════════════════════════════╝

SECONDARY: Combine A + D
├─ Backend team: Option A (PostgreSQL)
├─ Frontend team: Option D (Mocks)
├─ Benefit: Parallel development
└─ Complexity: Manageable

AVOID: Option C (Mock Repository)
└─ Reason: High effort, diverges from production
```

---

## Next Steps

### If You Choose Option A (Recommended)
1. Install Docker Desktop
2. Run: `docker run --name ini-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_USER=postgres -e POSTGRES_DB=ini_todomanager -p 5432:5432 -d postgres:16-alpine`
3. Verify: Backend starts without database errors
4. Proceed: Full backend/frontend development

### If You Choose Option D (Frontend Focus)
1. Create `apps/frontend/lib/mock-api.ts`
2. Add mock data fixtures
3. Update axios interceptor
4. Set `NEXT_PUBLIC_MOCK_MODE=true`
5. Frontend team proceeds with UI development
6. Plan to add Option A later for backend team

### If You Choose Option B (Offline Only)
1. Create schema variants (risky)
2. Implement adapter layer
3. Understand limitations (85% compatibility)
4. Plan migration to Option A
5. Document divergences

---

## Conclusion

**Best Strategy:** Option A (PostgreSQL with Docker)

- Lowest effort (25 minutes)
- Highest quality (production parity)
- Best maintainability (zero technical debt)
- Team-friendly (reproducible setup)
- Enables full development (backend + frontend)
- No code changes required
- Risk: Very low

**Alternative:** Option D (Frontend mocks) for UI-only development if backend isn't available

**Not Recommended:** Options B and C (maintenance burden exceeds benefits)

**Action:** Install Docker and one container, begin development.
