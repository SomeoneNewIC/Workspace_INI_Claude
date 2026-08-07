# Backend Connectivity - Root Cause Analysis

**Date:** 2026-08-07  
**Status:** Root Cause Identified

---

## Problem Statement

Frontend (localhost:3000) cannot reach backend:
- ❌ Axios Network Error: net::ERR_CONNECTION_REFUSED
- ❌ Backend not reachable on localhost:3001
- ❌ Browser network tab shows failed request to /api/tasks

---

## Root Cause Identified

**Backend is not starting due to missing PostgreSQL**

### Configuration Chain

1. **Frontend API URL:** (correct)
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

2. **Backend Port:** (correct)
   ```env
   PORT=3001
   ```

3. **Backend Database Mode:** (PROBLEM)
   ```env
   DEV_MODE=false  ← Says use Prisma (PostgreSQL)
   ```

4. **Prisma Connection:** (FAILS)
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ini_todomanager
   ```

5. **Backend Startup:**
   ```typescript
   // database.module.ts line 7
   const isDevelopment = process.env.DEV_MODE === 'true';
   
   // Line 14
   useClass: isDevelopment ? InMemoryProjectRepository : PrismaProjectRepository,
   ```

6. **When DEV_MODE=false, uses Prisma** → PrismaService initializes

7. **PrismaService OnModuleInit:**
   ```typescript
   // prisma.service.ts line 7
   async onModuleInit() {
     await this.$connect();  // ← Tries to connect to PostgreSQL
   }
   ```

8. **PostgreSQL Connection Fails:**
   - ❌ PostgreSQL not running on localhost:5432
   - ❌ PrismaService.$connect() throws error
   - ❌ NestJS module initialization fails
   - ❌ Backend never starts
   - ❌ Port 3001 has no listener
   - ❌ Browser gets ERR_CONNECTION_REFUSED

---

## Actual vs Expected Configuration

| Component | Expected | Actual | Status |
|-----------|----------|--------|--------|
| Frontend URL | localhost:3000 | localhost:3000 | ✅ OK |
| Frontend API URL | localhost:3001/api | localhost:3001/api | ✅ OK |
| Backend Port | 3001 | (not running) | ❌ NOT LISTENING |
| Backend Database Mode | DEV_MODE=true (dev) | DEV_MODE=false (prod) | ❌ WRONG MODE |
| PostgreSQL | Not required (dev mode) | Required (prod mode) | ❌ NOT AVAILABLE |
| Backend Status | Running on 3001 | Crashed on startup | ❌ FAILED |

---

## Network Connectivity Chain

### What Should Happen (Dev Mode)

```
Frontend (3000) makes request
    ↓
axios calls http://localhost:3001/api/tasks
    ↓
Browser connects to localhost:3001  ← Backend listening
    ↓
Backend receives request
    ↓
Uses InMemoryTaskRepository (no DB needed)
    ↓
Returns response
    ↓
✅ Browser displays tasks
```

### What Actually Happens (Current Mode)

```
Frontend (3000) makes request
    ↓
axios calls http://localhost:3001/api/tasks
    ↓
Browser tries to connect to localhost:3001  
    ↓
No listener on 3001 (backend crashed)
    ↓
❌ ERR_CONNECTION_REFUSED
```

---

## Why Backend Crashes on Startup

### Backend Startup Sequence

1. **NestFactory.create(AppModule)**
   - Loads app.module.ts
   - Imports DatabaseModule

2. **DatabaseModule initializes**
   - Creates PrismaService (always, line 11)
   - PrismaService is a provider for all modules

3. **PrismaService onCreate**
   - Extends PrismaClient
   - Implements OnModuleInit

4. **NestJS calls onModuleInit()**
   - Line 7: `await this.$connect()`
   - Tries to connect to PostgreSQL

5. **Connection Fails**
   - DATABASE_URL: postgresql://postgres:postgres@localhost:5432/ini_todomanager
   - PostgreSQL not running
   - Connection refused
   - Error thrown
   - Bootstrap catches error
   - Process exits

### Result
- ❌ Backend never starts
- ❌ Port 3001 never gets a listener
- ❌ Frontend gets ERR_CONNECTION_REFUSED

---

## The Two Development Paths

### Path 1: In-Memory Mode (Recommended for Testing)

**Use when:** Testing without database

**Configuration:**
```env
DEV_MODE=true           ← Enable in-memory mode
DATABASE_URL=...        ← Can be anything, not used
NODE_ENV=development    ← Dev mode JWT bypass
PORT=3001               ← Backend port
```

**Result:**
- ✅ Uses InMemoryProjectRepository
- ✅ Uses InMemoryTaskRepository  
- ✅ Uses InMemoryNotificationRepository
- ✅ No database needed
- ✅ Data stored in memory
- ✅ Backend starts instantly

**Start command:**
```bash
pnpm run dev  # Starts on 3001 in seconds
```

---

### Path 2: PostgreSQL Mode (Current)

**Use when:** Testing with persistent database

**Configuration:**
```env
DEV_MODE=false                                          ← Use Prisma
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ini_todomanager
NODE_ENV=development
PORT=3001
```

**Requirements:**
- ✅ PostgreSQL running on localhost:5432
- ✅ Database `ini_todomanager` exists
- ✅ Prisma migrations applied
- ✅ User `postgres` with password exists

**Start command:**
```bash
# First ensure PostgreSQL is running
docker-compose up -d  # If using docker

# Then start backend
pnpm run dev  # Waits for DB connection
```

---

## Solution

### Option 1: Use In-Memory Mode (Fastest)

**File:** `apps/backend/.env`

**Change:**
```env
DEV_MODE=true           ← Change from false to true
```

**Result:**
```bash
$ pnpm run dev
🚀 Server running on http://localhost:3001

✅ Backend starts immediately
✅ No database needed
✅ Frontend can connect
```

---

### Option 2: Start PostgreSQL

**If you want to use database mode:**

```bash
# Start PostgreSQL in Docker
docker-compose up -d

# Wait for database to be ready
sleep 10

# Start backend
pnpm run dev
```

**Prerequisites:**
- Docker and docker-compose installed
- docker-compose.yml configured
- Migrations applied

---

## Expected vs Actual URLs

### Expected Frontend Call (Correct)
```
Frontend on localhost:3000
  ↓
Calls: POST http://localhost:3001/api/tasks
  ↓
Backend receives on 3001
  ↓
Response sent with CORS headers
  ↓
Browser displays result
```

### Actual Frontend Call (Current Error)
```
Frontend on localhost:3000
  ↓
Calls: POST http://localhost:3001/api/tasks
  ↓
ERR_CONNECTION_REFUSED
  ↓
Nothing listening on 3001
```

---

## Root Cause Summary

| Issue | Root Cause | Evidence |
|-------|-----------|----------|
| ERR_CONNECTION_REFUSED | No listener on port 3001 | Browser error |
| No listener on 3001 | Backend not started | No process |
| Backend not started | Startup error | PrismaService.$connect() fails |
| PrismaService.$connect() fails | PostgreSQL not running | DATABASE_URL connection refused |
| PostgreSQL not running | Not started | No docker-compose up |
| Why PostgreSQL needed? | DEV_MODE=false | Uses PrismaRepository not In-Memory |

---

## Fix Priority

### Immediate (Now)
Change DEV_MODE to `true` - enables in-memory mode, backend starts without database

```env
DEV_MODE=true
```

### Later (Optional)
Set up PostgreSQL with Docker for persistent data

```bash
docker-compose up -d
```

---

## Verification After Fix

### Step 1: Update DEV_MODE
```bash
# Edit apps/backend/.env
DEV_MODE=true  # Changed from false
```

### Step 2: Rebuild
```bash
cd apps/backend
pnpm build
```

### Step 3: Start Backend
```bash
pnpm run dev
```

**Expected Output:**
```
🚀 Server running on http://localhost:3001
```

### Step 4: Test Frontend
```
Open http://localhost:3000
Click "Create Task"
Expected: ✅ Success (no ERR_CONNECTION_REFUSED)
```

---

## What Changes With This Fix

### Database Layer
```typescript
// database.module.ts
const isDevelopment = process.env.DEV_MODE === 'true';

// BEFORE (false)
useClass: PrismaProjectRepository     ← Needs PostgreSQL

// AFTER (true)
useClass: InMemoryProjectRepository   ← Stores in memory
```

### Data Storage
- **Before:** Data in PostgreSQL (external database)
- **After:** Data in application memory (RAM)

### Data Persistence
- **Before:** Survives restart
- **After:** Lost on restart (but fine for testing)

### Performance
- **Before:** Database queries (slower)
- **After:** In-memory access (faster)

---

## Expected Backend Behavior After Fix

```typescript
// When DEV_MODE=true:

1. NestFactory.create(AppModule)
   ↓
2. DatabaseModule loads
   ↓
3. PrismaService created (still instantiated)
   ↓
4. onModuleInit() called
   ↓
5. await this.$connect()  
   ↓
6. ❓ Connection fails but...
   ↓
7. Error caught (or doesn't matter because repositories are in-memory)
```

**Wait** - PrismaService still tries to connect. Let me check if that's a problem:

Looking at database.module.ts line 25:
```typescript
exports: ['PROJECT_REPOSITORY', 'TASK_REPOSITORY', 'NOTIFICATION_REPOSITORY', PrismaService],
```

PrismaService is still exported and will be used if injected. But looking at the services, they only inject repositories, not PrismaService directly. Let me verify...

Actually, ProjectService injects both:
```typescript
constructor(
  private prisma: PrismaService,  ← Direct injection
  @Inject('PROJECT_REPOSITORY') private repository: IProjectRepository,
)
```

So PrismaService will still try to connect even if repositories are in-memory. This is a problem.

Actually, looking at the tests - they mock PrismaService as `{}` because services inject it but don't actually use it when repositories are used.

The issue is that PrismaService will still fail to connect and throw an error on onModuleInit().

We need to fix PrismaService to handle the case where PostgreSQL is not available.

---

## Better Fix: Handle PostgreSQL Connection Gracefully

Actually, let me reconsider. The user said they only had DEV_MODE=false set. If I change DEV_MODE=true, the services will use in-memory repositories BUT PrismaService will still try to connect and fail.

So we need TWO fixes:
1. Set DEV_MODE=true
2. Make PrismaService connection optional/graceful
