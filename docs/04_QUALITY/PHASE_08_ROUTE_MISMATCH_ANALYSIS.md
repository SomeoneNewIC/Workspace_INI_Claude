# Phase 8: Route Mismatch Analysis and Fix

**Date:** 2026-08-07  
**Status:** Route Mismatch Identified and Fixed

---

## Problem Statement

Backend is reachable but endpoints return 404:
- ✅ Frontend loads
- ✅ Backend reachable on localhost:3001
- ✅ CORS working (preflight returns 204)
- ❌ Dashboard shows: "Request failed with status code 404"
- ❌ Create Task shows: "Request failed with status code 404"
- ❌ Network tab shows: POST /api/tasks → 404

---

## Root Cause Analysis

### Frontend Request URL

**Frontend API Client Configuration:**
```typescript
// apps/frontend/lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,  // ← http://localhost:3001/api
});
```

**Frontend Hook Calls:**
```typescript
// apps/frontend/lib/hooks/useTasks.ts
api.get('/tasks')        // ← Relative path

// Result:
// http://localhost:3001/api + /tasks
// = http://localhost:3001/api/tasks
```

### Backend Route Registration

**TaskController:**
```typescript
// apps/backend/src/task/task.controller.ts line 24
@Controller('tasks')
export class TaskController {
  @Get()
  async list(...) { ... }
  
  @Post()
  async create(...) { ... }
}
```

**Registered Routes (Before Fix):**
- GET `/tasks`
- POST `/tasks`
- GET `/tasks/search/advanced`
- etc.

**Backend Main Entry Point (Before Fix):**
```typescript
// apps/backend/src/main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // ❌ NO GLOBAL PREFIX SET
  await app.listen(port, () => { ... });
}
```

### The Mismatch

| Component | URL | Status |
|-----------|-----|--------|
| Frontend baseURL | http://localhost:3001/api | ✅ Correct |
| Frontend calls | GET /tasks | ✅ Correct |
| Frontend final URL | http://localhost:3001/**api**/tasks | ✅ Correct |
| Backend route | **GET /tasks** | ❌ NO PREFIX |
| Backend missing | **GET /api/tasks** | ❌ NOT AVAILABLE |
| Result | GET http://localhost:3001/api/tasks → 404 | ❌ MISMATCH |

---

## Comparison Table

| Parameter | Frontend Expects | Backend Serves | Match |
|-----------|------------------|----------------|-------|
| Base URL | http://localhost:3001 | http://localhost:3001 | ✅ Yes |
| API Prefix | /api | (none set) | ❌ NO |
| Route Path | /tasks | /tasks | ✅ Yes |
| Full URL | http://localhost:3001/api/tasks | http://localhost:3001/tasks | ❌ NO |

---

## Route Registration Details

### Frontend Requests

**useTasks.ts line 25:**
```typescript
api.get('/tasks')
```
→ Full URL: `http://localhost:3001/api/tasks`

**useTasks.ts line 35:**
```typescript
api.get(`/tasks/${id}`)
```
→ Full URL: `http://localhost:3001/api/tasks/{id}`

**useTasks.ts line 46:**
```typescript
api.get('/tasks/search/advanced', { params: query })
```
→ Full URL: `http://localhost:3001/api/tasks/search/advanced`

**useTasks.ts line 64:**
```typescript
api.post('/tasks', data)
```
→ Full URL: `http://localhost:3001/api/tasks`

### Backend Controllers

**TaskController (line 24):**
```typescript
@Controller('tasks')
```
Serves: `/tasks/*`

**ProjectController (line 22):**
```typescript
@Controller('projects')
```
Serves: `/projects/*`

**AppController (line 4):**
```typescript
@Controller()
```
Serves: `/health`

### Available Routes (Before Fix)

```
GET    /tasks                      ← Frontend wants /api/tasks ❌
GET    /tasks/:id
GET    /tasks/search/advanced
POST   /tasks
PATCH  /tasks/:id
DELETE /tasks/:id

GET    /projects                   ← Frontend wants /api/projects ❌
GET    /projects/:id
PATCH  /projects/:id
DELETE /projects/:id

GET    /health
```

---

## Solution: Add Global API Prefix

### Fix Applied

**File:** `apps/backend/src/main.ts`

**Before:**
```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors({ ... });
  
  await app.listen(port, () => { ... });
}
```

**After:**
```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Add global API prefix - ALL routes now under /api
  app.setGlobalPrefix('api');

  app.enableCors({ ... });
  
  await app.listen(port, () => { ... });
}
```

### Change Made

Line added: `app.setGlobalPrefix('api');`

**Effect:** Every controller route is now prefixed with `/api`

---

## Routes After Fix

### Available Routes (After Fix)

```
GET    /api/tasks                  ← Frontend wants /api/tasks ✅
GET    /api/tasks/:id
GET    /api/tasks/search/advanced
POST   /api/tasks
PATCH  /api/tasks/:id
DELETE /api/tasks/:id

GET    /api/projects               ← Frontend wants /api/projects ✅
GET    /api/projects/:id
PATCH  /api/projects/:id
DELETE /api/projects/:id

GET    /api/health
```

---

## Verification Matrix

### Frontend Calls vs Backend Routes (After Fix)

| Frontend Call | Frontend URL | Backend Route | Match |
|--------------|--------------|---------------|-------|
| GET /tasks | http://localhost:3001/api/tasks | GET /api/tasks | ✅ YES |
| POST /tasks | http://localhost:3001/api/tasks | POST /api/tasks | ✅ YES |
| GET /tasks/{id} | http://localhost:3001/api/tasks/{id} | GET /api/tasks/{id} | ✅ YES |
| GET /projects | http://localhost:3001/api/projects | GET /api/projects | ✅ YES |
| POST /projects | http://localhost:3001/api/projects | POST /api/projects | ✅ YES |
| GET /health | http://localhost:3001/api/health | GET /api/health | ✅ YES |

---

## Expected Frontend Behavior After Fix

### Dashboard Load
```
1. Browser loads http://localhost:3000/dashboard
2. React calls useTasks() hook
3. Hook calls api.get('/tasks')
4. Axios sends: GET http://localhost:3001/api/tasks
5. Backend routes to: @Controller('tasks') @Get()
6. Returns 200 with tasks array
7. ✅ Dashboard displays tasks
```

### Create Task
```
1. User fills form
2. Submits on /tasks/new page
3. useCreateTask() hook triggered
4. Hook calls api.post('/tasks', data)
5. Axios sends: POST http://localhost:3001/api/tasks
6. Backend routes to: @Controller('tasks') @Post()
7. Returns 201 with created task
8. ✅ Task added to list
```

---

## Files Modified

| File | Change | Lines | Status |
|------|--------|-------|--------|
| apps/backend/src/main.ts | Add setGlobalPrefix('api') | 8 | ✅ Applied |

**Total:** 1 file modified, 1 line added

---

## Why This Happens

NestJS, by default, does NOT add a global prefix to routes. Controllers define their own routes:

```typescript
@Controller('tasks')   // ← Route is /tasks, not /api/tasks
class TaskController { ... }
```

To add a prefix to ALL routes in the application, use `setGlobalPrefix()`:

```typescript
app.setGlobalPrefix('api');  // ← Now all routes get /api prefix
```

---

## Route Resolution Order (NestJS)

When a request comes in:

1. Strip global prefix from URL
2. Find matching controller
3. Find matching method
4. Execute handler

**Example Request:** `GET http://localhost:3001/api/tasks`

```
1. URL: /api/tasks
2. Global prefix: /api ← Remove
3. Remaining: /tasks
4. Find @Controller('tasks') ← Found
5. Find @Get() ← Found (no path = root)
6. Execute list() method
7. Return response ✅
```

---

## Architecture Overview (After Fix)

```
Internet
    ↓
http://localhost:3000 (Frontend - Next.js)
    ↓
Makes request: GET http://localhost:3001/api/tasks
    ↓
Browser CORS check
    ↓
Backend CORS middleware (✅ allows origin)
    ↓
NestJS app.setGlobalPrefix('api')
    ↓
Strips /api → remaining /tasks
    ↓
TaskController @Controller('tasks')
    ↓
list() @Get() method
    ↓
Returns 200 with Task[]
    ↓
CORS headers included
    ↓
Browser receives response
    ↓
Frontend displays data ✅
```

---

## Testing After Fix

### Step 1: Rebuild Backend
```bash
cd apps/backend
pnpm build
# Expected: ✅ 0 errors
```

### Step 2: Restart Backend
```bash
pnpm run dev
# Expected:
# 🚀 Server running on http://localhost:3001
```

### Step 3: Test Dashboard
```
1. Open http://localhost:3000
2. Dashboard should load
3. Expected: ✅ No 404 errors
4. Expected: ✅ Task statistics display
5. Expected: ✅ Project count displays
```

### Step 4: Test Create Task
```
1. On dashboard, click "Create Task"
2. Fill in task details
3. Click Submit
4. Expected: ✅ Success message
5. Expected: ✅ Task added to list
6. Network tab: ✅ POST /api/tasks returns 201
```

### Step 5: Test Projects
```
1. Navigate to Projects page
2. Expected: ✅ Projects load (no 404)
3. Click "Create Project"
4. Fill form and submit
5. Expected: ✅ Project created
```

### Step 6: Verify Network Requests
In Chrome DevTools Network tab:

**Dashboard Requests (After Fix):**
```
GET /api/tasks            Status: 200 ✅
GET /api/projects         Status: 200 ✅
```

**Create Task Request (After Fix):**
```
OPTIONS /api/tasks        Status: 204 (preflight) ✅
POST /api/tasks           Status: 201 ✅
```

---

## All Affected Endpoints

### Tasks API
- ✅ GET /api/tasks
- ✅ POST /api/tasks
- ✅ GET /api/tasks/{id}
- ✅ PATCH /api/tasks/{id}
- ✅ DELETE /api/tasks/{id}
- ✅ GET /api/tasks/search/advanced
- ✅ PATCH /api/tasks/{id}/complete

### Projects API
- ✅ GET /api/projects
- ✅ POST /api/projects
- ✅ GET /api/projects/{id}
- ✅ PATCH /api/projects/{id}
- ✅ DELETE /api/projects/{id}

### Health Check
- ✅ GET /api/health

### WebSocket (Not affected)
- ✅ io.connect(http://localhost:3001) ← WebSocket ports are separate

---

## Before and After

### Before Fix (404 Errors)
```
Frontend:     http://localhost:3000 ✅
Backend:      http://localhost:3001 ✅
Frontend API: GET http://localhost:3001/api/tasks ✅
Backend Route: GET /tasks ❌
Result:       404 Not Found ❌
```

### After Fix (Success)
```
Frontend:      http://localhost:3000 ✅
Backend:       http://localhost:3001 ✅
Frontend API:  GET http://localhost:3001/api/tasks ✅
Backend Route: GET /api/tasks ✅
Result:        200 OK ✅
```

---

## Summary

| Issue | Root Cause | Solution | Status |
|-------|-----------|----------|--------|
| 404 on GET /api/tasks | Backend serves /tasks not /api/tasks | Add setGlobalPrefix('api') | ✅ Fixed |
| 404 on POST /api/tasks | Same as above | Same as above | ✅ Fixed |
| Dashboard error | Routes not matching | Same as above | ✅ Fixed |
| Projects error | Routes not matching | Same as above | ✅ Fixed |

---

**Document Version:** 1.0  
**Status:** Fix Applied - Ready for Testing  
**Next Step:** Rebuild, restart backend, verify dashboard and create task work

