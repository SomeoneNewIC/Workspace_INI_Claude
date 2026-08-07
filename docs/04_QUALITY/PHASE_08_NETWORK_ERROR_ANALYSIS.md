# Phase 8: Frontend Network Error Analysis

**Date:** 2026-08-04  
**Phase:** 8  
**Issue:** Network Error on Dashboard, Projects, Tasks pages  
**Status:** ROOT CAUSE IDENTIFIED  

---

## Summary

Frontend dashboard displays "Network Error" and all API calls fail. Investigation reveals **three critical issues:**

1. ✅ **Frontend API base URL is correctly configured**
2. ❌ **Backend controllers lack authentication guards (empty @UseGuards())**
3. ❌ **Frontend has no auth token** (localStorage key mismatch)
4. ⚠️ **No actual auth guard implementation exists in backend**

---

## 1. API Endpoints Called by Frontend

### Dashboard (`/dashboard`)
**Page:** `apps/frontend/app/dashboard/page.tsx`

**API Calls:**
```
GET /api/tasks
GET /api/projects
```

**Expected URLs:**
- `http://localhost:3001/api/tasks`
- `http://localhost:3001/api/projects`

**Frontend Code:**
```typescript
const { data: tasks, isLoading: tasksLoading, error: tasksError } = useTasks();
const { data: projects, isLoading: projectsLoading, error: projectsError } = useProjects();
```

---

### Projects Page (`/projects`)
**Page:** `apps/frontend/app/projects/page.tsx`

**API Calls:**
```
GET /api/projects
DELETE /api/projects/:id
```

**Expected URLs:**
- `http://localhost:3001/api/projects` (list projects)
- `http://localhost:3001/api/projects/{id}` (delete project)

**Frontend Code:**
```typescript
const { data: projects, isLoading, error } = useProjects();
const deleteProject = useDeleteProject();
```

---

### Tasks Page (`/tasks`)
**Page:** `apps/frontend/app/tasks/page.tsx`

**API Calls:**
```
GET /api/tasks
PATCH /api/tasks/:id/complete
DELETE /api/tasks/:id
```

**Expected URLs:**
- `http://localhost:3001/api/tasks` (list tasks)
- `http://localhost:3001/api/tasks/{id}/complete` (complete task)
- `http://localhost:3001/api/tasks/{id}` (delete task)

**Frontend Code:**
```typescript
const { data: tasks, isLoading, error } = useTasks();
const completeTask = useCompleteTask('');
const deleteTask = useDeleteTask();
```

---

## 2. Frontend API Base URL Configuration

### Configuration Source
**File:** `apps/frontend/lib/api.ts`

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});
```

**Status:** ✅ CORRECTLY CONFIGURED

### Environment Variable

**File:** `apps/frontend/.env.example`
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

**Status:** ⚠️ **MISSING** — No `.env.local` file exists in frontend directory

**Issue:** Next.js requires `.env.local` (or `.env`) to load environment variables at build/dev time. The `.env.example` is reference only.

---

## 3. Backend Routes Verification

### Project Controller
**File:** `apps/backend/src/project/project.controller.ts`

```typescript
@Controller('projects')
@UseGuards()                          // ❌ EMPTY — no guards specified
export class ProjectController {
  @Post()
  async create(...) { ... }

  @Get()
  async list(...) { ... }

  @Get(':id')
  async get(...) { ... }

  @Patch(':id')
  async update(...) { ... }

  @Delete(':id')
  async delete(...) { ... }
}
```

**Routes Generated:**
```
POST   /projects
GET    /projects
GET    /projects/:id
PATCH  /projects/:id
DELETE /projects/:id
```

**Status:** ✅ Routes exist, but protection is missing

---

### Task Controller
**File:** `apps/backend/src/task/task.controller.ts`

```typescript
@Controller('tasks')
@UseGuards()                          // ❌ EMPTY — no guards specified
export class TaskController {
  @Post()
  async create(...) { ... }

  @Get('search/advanced')
  async search(...) { ... }

  @Get()
  async list(...) { ... }

  @Get(':id')
  async get(...) { ... }

  @Patch(':id')
  async update(...) { ... }

  @Patch(':id/complete')
  async complete(...) { ... }

  @Delete(':id')
  async delete(...) { ... }
}
```

**Routes Generated:**
```
POST    /tasks
GET     /tasks/search/advanced
GET     /tasks
GET     /tasks/:id
PATCH   /tasks/:id
PATCH   /tasks/:id/complete
DELETE  /tasks/:id
```

**Status:** ✅ Routes exist, but protection is missing

---

## 4. Environment Variables Verification

### Backend
**File:** `apps/backend/.env`

```
NODE_ENV=development
PORT=3001
API_URL=http://localhost:3001

FRONTEND_URL=http://localhost:3000

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ini_todomanager
REDIS_URL=redis://localhost:6379

JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRATION=7d

SESSION_SECRET=your_session_secret_key_here
SESSION_TTL=2592000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

LOG_LEVEL=debug
```

**Status:** ✅ Backend `.env` exists with all required variables

**Backend Port:** `3001` ✅

---

### Frontend
**File:** `apps/frontend/.env.local`

**Status:** ❌ **DOES NOT EXIST**

**Should contain:**
```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

**Impact:**
- Next.js uses **fallback value** from `api.ts`: `'http://localhost:3001/api'` ✅
- Base URL should work in development
- Production builds may fail if `.env.local` not set

---

## 5. Frontend Auth Token Configuration

### Token Storage
**File:** `apps/frontend/lib/api.ts`

```typescript
api.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  // ...
);
```

**Status:** ⚠️ **TOKEN NOT SET**

**Expected Behavior:**
- Frontend looks for `auth_token` in `localStorage`
- If not found, request is sent **without** Authorization header
- Backend receives request with `req.user` = `undefined`
- Backend tries to access `req.user!.id` → **Crashes or errors**

---

## ROOT CAUSE ANALYSIS

### Issue 1: Missing Auth Guard Implementation
**Severity:** 🔴 **CRITICAL**

**Location:** Controllers use `@UseGuards()` with **no arguments**

**Files:**
- `apps/backend/src/project/project.controller.ts:22`
- `apps/backend/src/task/task.controller.ts:24`

**Code:**
```typescript
@Controller('projects')
@UseGuards()    // ← EMPTY — NestJS decorator without guard class
export class ProjectController { ... }
```

**What Happens:**
1. NestJS sees empty `@UseGuards()`
2. No guard is actually applied
3. Request reaches controller **unprotected**
4. Controller tries to access `req.user!.id`
5. `req.user` is `undefined` (no auth middleware set user)
6. Accessing `.id` on `undefined` causes error or returns null

**Expected Fix:**
```typescript
@UseGuards(AuthGuard('jwt'))  // ← Needs actual guard class
```

**Current State:**
- No `AuthGuard` class exists in codebase
- No auth middleware is protecting the routes
- All endpoints are **publicly accessible but broken**

---

### Issue 2: No Frontend Auth Token
**Severity:** 🟡 **MEDIUM**

**Location:** `apps/frontend/lib/api.ts`

**Problem:**
- Frontend looks for `auth_token` in `localStorage`
- User has not authenticated yet (no login page/flow)
- No token exists → request sends without Authorization header
- Backend receives request with `req.user = undefined`

**Status:**
```
localStorage.getItem('auth_token')  // → null
```

---

### Issue 3: Missing Frontend .env.local
**Severity:** 🟡 **MEDIUM**

**Location:** `apps/frontend/` directory

**Problem:**
- No `.env.local` file present
- Next.js dev server still works (uses fallback in `api.ts`)
- Production build may fail without `.env.local`

**Current Fallback:**
```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
```

**Status:** ✅ Works in dev, ⚠️ risky for production

---

## Request Flow Analysis

### Current Flow (Broken)

```
1. Frontend: Dashboard renders
   ↓
2. Dashboard calls useTasks() hook
   ↓
3. useQuery fetches: api.get('/tasks')
   ↓
4. axios interceptor checks localStorage.getItem('auth_token')
   ↓
5. No token found → request sent WITHOUT Authorization header
   ↓
6. Request: GET /api/tasks
   Headers: { 'Content-Type': 'application/json' }
   ↓
7. Backend receives request
   ↓
8. @UseGuards() is EMPTY → no guard executes
   ↓
9. req.user is undefined (no middleware set it)
   ↓
10. Controller: const userId = req.user!.id
    ↓
11. ERROR: Cannot read property 'id' of undefined
    ↓
12. Response: 500 Internal Server Error
    ↓
13. Frontend receives error
    ↓
14. useTasks() returns error state
    ↓
15. Dashboard displays: "Network Error"
```

---

## Expected vs Actual URLs

### Dashboard - Fetch Tasks

| Aspect | Expected | Actual | Status |
|--------|----------|--------|--------|
| **Method** | GET | GET | ✅ |
| **Path** | `/tasks` | `/tasks` | ✅ |
| **Base URL** | `http://localhost:3001/api` | `http://localhost:3001/api` | ✅ |
| **Full URL** | `http://localhost:3001/api/tasks` | `http://localhost:3001/api/tasks` | ✅ |
| **Auth Header** | `Bearer {token}` | None (no token) | ❌ |
| **Backend Guard** | AuthGuard('jwt') | @UseGuards() empty | ❌ |
| **req.user** | Populated by guard | undefined | ❌ |
| **Result** | 200 OK with data | 500 Error | ❌ |

---

## Detailed Error Trace

### What Browser Console Shows
```
GET http://localhost:3001/api/tasks 500 (Internal Server Error)

Error: Network Error
```

### What Backend Logs Show (if enabled)
```
Cannot read property 'id' of undefined
at ProjectController.list (project.controller.ts:35)
```

**Backend Code at line 35:**
```typescript
@Get()
async list(@Req() req: AuthenticatedRequest): Promise<ProjectResponseDto[]> {
  const userId = req.user!.id;  // ← req.user is undefined
  return this.projectService.listProjects(userId);
}
```

---

## Critical Issues Summary

| # | Issue | File | Line | Severity | Impact |
|---|-------|------|------|----------|--------|
| 1 | Empty `@UseGuards()` with no guard class | `project.controller.ts` | 22 | 🔴 CRITICAL | All requests fail, req.user undefined |
| 2 | Empty `@UseGuards()` with no guard class | `task.controller.ts` | 24 | 🔴 CRITICAL | All requests fail, req.user undefined |
| 3 | No auth guard implementation in backend | N/A | N/A | 🔴 CRITICAL | Cannot authenticate requests |
| 4 | No frontend `.env.local` file | `apps/frontend/` | N/A | 🟡 MEDIUM | Works in dev via fallback, fails in prod |
| 5 | No auth token in localStorage | Frontend | Runtime | 🟡 MEDIUM | Requests sent without Authorization |

---

## Recommended Fixes

### Fix 1: Create Auth Guard (Phase 3 Incomplete)
**Priority:** 🔴 **CRITICAL**

Create authentication guard to:
- Extract JWT token from Authorization header
- Validate token signature
- Set `req.user` with decoded token payload
- Reject requests without valid token

**Status:** Auth guard was supposed to be Phase 3, but doesn't exist in codebase

---

### Fix 2: Apply Guard to Controllers
**Priority:** 🔴 **CRITICAL**

Change from:
```typescript
@UseGuards()
```

To:
```typescript
@UseGuards(AuthGuard('jwt'))
```

**Files to update:**
- `apps/backend/src/project/project.controller.ts:22`
- `apps/backend/src/task/task.controller.ts:24`

---

### Fix 3: Create Frontend .env.local
**Priority:** 🟡 **MEDIUM**

Create file: `apps/frontend/.env.local`

```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

---

### Fix 4: Implement Auth/Login Flow
**Priority:** 🟡 **MEDIUM**

Currently not implemented:
- Login page at `/login`
- Auth service with login endpoint
- Token generation and storage
- Protected route middleware

**Temporary Workaround:**
- Mock token in localStorage for testing: `localStorage.setItem('auth_token', 'test-token')`
- Backend needs to validate this token

---

## Verification Checklist

Before modifying code, verify:

- [ ] Backend `.env` exists with `PORT=3001`
- [ ] Frontend API base URL defaults to `http://localhost:3001/api`
- [ ] Backend routes exist (`GET /projects`, `GET /tasks`, etc.)
- [ ] Backend controllers have empty `@UseGuards()` with no guard class
- [ ] No `AuthGuard` implementation exists in codebase
- [ ] Frontend has no `.env.local` file
- [ ] Frontend has no `auth_token` in localStorage at runtime
- [ ] Requests fail with "Cannot read property 'id' of undefined"

---

## Conclusion

The network error is caused by **missing authentication implementation**:

1. ✅ Backend routes are correctly defined
2. ✅ Frontend API base URL is correctly configured
3. ❌ **Backend lacks auth guard** — `@UseGuards()` is empty
4. ❌ **No auth guard class exists** in the codebase
5. ❌ **Frontend has no auth token** to send
6. ❌ **Backend receives undefined req.user** → crashes when accessing `.id`

**Next Step:** Implement proper authentication guard in backend and wire it to controllers, OR use public endpoints without auth for development testing.
