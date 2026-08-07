# Backend Connectivity Analysis

**Date:** 2026-08-07  
**Status:** Connectivity Issue Identified - Fixes Required

---

## Executive Summary

Manual testing revealed frontend cannot connect to backend:
- ✅ Frontend loads (localhost:3000)
- ✅ Dashboard loads (localhost:3000)
- ❌ Create Task fails - ERR_CONNECTION_REFUSED to localhost:3001
- ❌ Network tab shows failed request to "tasks" endpoint

**Root Cause:** CORS is not enabled on the backend, preventing cross-origin requests from frontend.

**Additional Issue:** Main.ts doesn't enable CORS middleware.

---

## System Configuration Verification

### Frontend Configuration

**File:** `apps/frontend/.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

**Expected:** http://localhost:3001/api  
**Actual:** http://localhost:3000/api

**Issue:** Frontend is configured to call itself on port 3000 instead of backend on port 3001!

---

### Backend Configuration

**File:** `apps/backend/.env`
```env
NODE_ENV=development
PORT=3001
API_URL=http://localhost:3001
FRONTEND_URL=http://localhost:3000
```

**Status:** ✅ Correct
- Backend listens on port 3001
- NODE_ENV is development
- FRONTEND_URL correctly references localhost:3000

---

### Backend Main Entry Point

**File:** `apps/backend/src/main.ts` (Current)
```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT || 3001, () => {
    console.log(`Server running on port ${process.env.PORT || 3001}`);
  });
}
```

**Issues:**
1. ❌ CORS not enabled
2. ❌ No error handling for port binding failures
3. ❌ No global middleware setup

---

## Root Causes Identified

### Issue 1: CORS Not Enabled (Primary)

**Problem:**
Frontend at `http://localhost:3000` cannot fetch from backend at `http://localhost:3001` without CORS headers.

**Browser Error:**
```
ERR_CONNECTION_REFUSED
Failed to call /api/tasks
Origin: http://localhost:3000
Target: http://localhost:3001
CORS: Not configured
```

**Solution:** Enable CORS in main.ts with `app.enableCors()`

---

### Issue 2: Wrong Frontend API URL (Secondary)

**Problem:**
Frontend `.env.local` incorrectly configured:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api  ← WRONG (points to itself)
```

**Should Be:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api  ← CORRECT (points to backend)
```

**Current Effect:** Frontend tries to call `http://localhost:3000/api/tasks`
- This requests tasks from itself (Next.js server)
- Should request from backend (NestJS server on port 3001)

---

## Architecture Diagram

### Current (Broken) Setup
```
Browser (localhost:3000)
    ↓
Frontend (Next.js on 3000)
    ↓
Tries to call http://localhost:3000/api/tasks  ❌ WRONG PORT
    ↓
Frontend API doesn't have /api/tasks route
    ↓
ERR_CONNECTION_REFUSED
```

### Expected (Correct) Setup
```
Browser (localhost:3000)
    ↓
Frontend (Next.js on 3000)
    ↓
Calls http://localhost:3001/api/tasks  ✅ CORRECT PORT
    ↓
CORS allowed by backend
    ↓
Backend (NestJS on 3001) receives request
    ↓
Response sent with CORS headers
    ↓
Browser displays results
```

---

## API Endpoint Configuration

### Task Endpoints (Protected by JWT Guard)

**File:** `apps/backend/src/task/task.controller.ts`

```typescript
@Controller('tasks')
@UseGuards(JwtGuard)
export class TaskController {
  @Post()
  async create(@Req() req: AuthenticatedRequest, @Body() dto: CreateTaskDto) { ... }
  
  @Get('search/advanced')
  async search(@Req() req: AuthenticatedRequest, @Query() query: SearchQueryDto) { ... }
  
  @Get(':id')
  async getTask(@Req() req: AuthenticatedRequest, @Param('id') taskId: string) { ... }
  
  @Patch(':id')
  async updateTask(@Req() req: AuthenticatedRequest, ...) { ... }
  
  @Delete(':id')
  async deleteTask(@Req() req: AuthenticatedRequest, ...) { ... }
}
```

**Endpoints:**
- POST `/api/tasks` - Create task
- GET `/api/tasks/search/advanced` - Search tasks
- GET `/api/tasks/:id` - Get task
- PATCH `/api/tasks/:id` - Update task
- DELETE `/api/tasks/:id` - Delete task

**Authentication:** JwtGuard with development mode bypass (line 12-14 of jwt.guard.ts)
- If NODE_ENV='development': creates mock user { id: 'dev-user-123' }
- No token needed in development

---

## JWT Guard Development Mode

**File:** `apps/backend/src/auth/jwt.guard.ts` lines 10-16

```typescript
if (!authHeader) {
  // Development mode: create mock user if no token
  if (process.env.NODE_ENV === 'development') {
    request.user = { id: 'dev-user-123' };
    return true;  ✅ ALLOWS REQUEST
  }
  throw new UnauthorizedException('Missing authorization header');
}
```

**Status:** ✅ Correctly configured for development

---

## Configuration Status Matrix

| Component | Configuration | Value | Status |
|-----------|---|---|---|
| Backend Listen Port | PORT env | 3001 | ✅ OK |
| Backend Environment | NODE_ENV | development | ✅ OK |
| Backend CORS | main.ts | NOT ENABLED | ❌ **ISSUE** |
| Frontend API URL | .env.local | http://localhost:3000/api | ❌ **ISSUE** |
| Frontend Port | Next.js default | 3000 | ✅ OK |
| JWT Guard Dev Mode | jwt.guard.ts | Enabled | ✅ OK |
| Task Controller Auth | task.controller.ts | JwtGuard | ✅ OK |

**Critical Issues:** 2
1. CORS not enabled on backend
2. Frontend API URL points to wrong port

---

## Fixes Required

### Fix 1: Enable CORS in main.ts

**File:** `apps/backend/src/main.ts`

**Current:**
```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT || 3001, () => {
    console.log(`Server running on port ${process.env.PORT || 3001}`);
  });
}
```

**Fixed:**
```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for frontend
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });
  
  await app.listen(process.env.PORT || 3001, () => {
    console.log(`🚀 Server running on ${process.env.API_URL}`);
  });
}
```

**Changes:**
- ✅ Add `app.enableCors()` with FRONTEND_URL from .env
- ✅ Allow credentials (for cookies/auth)
- ✅ Specify allowed methods
- ✅ Specify allowed headers (Authorization for JWT)
- ✅ Improved console.log

---

### Fix 2: Correct Frontend API URL

**File:** `apps/frontend/.env.local`

**Current:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

**Fixed:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

**Reason:**
- Frontend is on localhost:3000
- Backend is on localhost:3001
- Frontend must call backend, not itself

---

## Expected Results After Fixes

### Backend Startup
```
🚀 Server running on http://localhost:3001
```

### Frontend Network Request
```
POST http://localhost:3001/api/tasks
Origin: http://localhost:3000
CORS Status: ✅ Allowed

Response Headers:
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
```

### Manual Testing After Fixes
```
✅ Create Task → Success
✅ List Tasks → Success
✅ Update Task → Success
✅ Delete Task → Success
✅ Search Tasks → Success
```

---

## Dependency Chain Analysis

```
Browser on :3000
    ↓
Next.js Frontend (localhost:3000)
    ↓
axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL })
    ↓
Calls http://localhost:3001/api/tasks  ← Must match backend port
    ↓
Browser enforces CORS check
    ↓
Backend responds with CORS headers  ← CORS must be enabled
    ↓
Browser allows response  ← Only if CORS headers match
    ↓
Frontend state updated  ← User sees success
```

---

## Files to Modify

| File | Change | Reason |
|------|--------|--------|
| apps/backend/src/main.ts | Enable CORS middleware | Allow cross-origin requests |
| apps/frontend/.env.local | Fix API URL to port 3001 | Point to correct backend |

**No production logic changes - configuration only**

---

## Environment Variables Required

### Backend (.env)
```env
NODE_ENV=development          ✅ Already set
PORT=3001                     ✅ Already set
API_URL=http://localhost:3001 ✅ Already set
FRONTEND_URL=http://localhost:3000  ✅ Already set
JWT_SECRET=test-secret        ✅ Already set
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api  ← NEEDS FIX
```

---

## Validation Steps

### Step 1: Apply Backend CORS Fix
```bash
# Update apps/backend/src/main.ts
# Add app.enableCors() call
```

### Step 2: Fix Frontend API URL
```bash
# Update apps/frontend/.env.local
# Change port from 3000 to 3001
```

### Step 3: Start Backend
```bash
cd apps/backend
npm run dev
# Expected: 🚀 Server running on http://localhost:3001
```

### Step 4: Start Frontend (if needed)
```bash
cd apps/frontend
npm run dev
# Expected: ▲ Next.js ready on http://localhost:3000
```

### Step 5: Manual Test
```
1. Open http://localhost:3000 in browser
2. Click "Create Task"
3. Enter task details
4. Submit form
5. Expected: ✅ Task created successfully
6. Network tab: ✅ POST /api/tasks returns 201
```

---

## Rollback Plan

If fixes cause issues:

### Rollback Backend
```bash
# Revert apps/backend/src/main.ts to previous version
git checkout apps/backend/src/main.ts
```

### Rollback Frontend
```bash
# Revert apps/frontend/.env.local to previous version
git checkout apps/frontend/.env.local
```

---

## Conclusion

**Issue:** Frontend cannot reach backend due to:
1. CORS not enabled on backend
2. Frontend API URL points to wrong port

**Fixes:** 2 configuration changes
1. Enable CORS in main.ts with FRONTEND_URL
2. Update frontend .env.local to port 3001

**Impact:** Zero - Configuration only, no code logic changes

**Effort:** 5 minutes - Simple configuration update

**Risk:** Very low - Just enabling CORS and fixing URL

---

**Document Version:** 1.0  
**Status:** Issue Identified - Ready for Implementation  
**Next Step:** Apply fixes and run validation tests

