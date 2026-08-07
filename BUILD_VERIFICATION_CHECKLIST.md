# Build Verification Checklist

**Status:** Ready for Build  
**Date:** 2026-08-07  
**All Code Fixes:** Applied ✅

---

## Prerequisites

Before running build commands, ensure you have:

- [ ] Node.js >= 18.17.0 installed
- [ ] pnpm >= 9.0.0 installed
- [ ] Docker & Docker Compose (optional, for PostgreSQL testing)
- [ ] Terminal with access to project directory

### Install Prerequisites (if needed)

```bash
# Check Node version
node --version

# Check pnpm version
pnpm --version

# If pnpm not installed
npm install -g pnpm@9.0.0
```

---

## Build Verification Steps

### Step 1: Install Dependencies ✅

**Command:**
```bash
cd INI_ToDoManager_V2
pnpm install
```

**Expected Output:**
```
✅ All dependencies installed
✅ pnpm-lock.yaml used (no changes needed)
✅ node_modules populated
```

**If Error:**
- Check Node.js version: `node --version`
- Check pnpm version: `pnpm --version`
- Try: `pnpm install --force`

---

### Step 2: Build Shared Package ✅

**Command:**
```bash
pnpm --filter @ini-todomanager/shared build
```

**Expected Output:**
```
✅ shared build succeeds
✅ No TypeScript errors
✅ Output: dist/ directory created
```

**If Error:**
- Check for syntax errors in `packages/shared/src/`
- Verify TypeScript version: `pnpm exec tsc --version`

---

### Step 3: Build Backend ✅

**Command:**
```bash
pnpm --filter @ini-todomanager/backend build
```

**Expected Output:**
```
✅ backend build succeeds
✅ No compilation errors
✅ Output: dist/ directory created
✅ Special fixes working:
   - main.ts: CORS configured ✅
   - main.ts: API prefix added ✅
   - prisma.service.ts: Dev mode handling ✅
   - .env: DEV_MODE=true ✅
```

**If Error - CORS/Prefix Issues:**
```
Error: CORS is not configured
Error: API routes missing /api prefix
```
- Check: `apps/backend/src/main.ts` contains enableCors() and setGlobalPrefix()
- Verify lines 18-24 in main.ts

**If Error - Dependency Injection:**
```
Error: Nest can't resolve dependencies of [Service]
```
- Check: Test files use `provide: PrismaService` (not string token)
- Check: All @Inject decorators have correct tokens

**If Error - Test Mocks:**
```
Error: Mock object has unexpected methods
```
- Check: Mock methods match interface definitions
- Verify: Notification, Project, Task service specs

---

### Step 4: Build Frontend ✅

**Command:**
```bash
pnpm --filter @ini-todomanager/frontend build
```

**Expected Output:**
```
✅ frontend build succeeds
✅ No TypeScript errors
✅ Special fixes working:
   - next/navigation imports correct ✅
   - useParams() hook used properly ✅
   - dueDate type conversion applied ✅
   - Detail pages created ✅
```

**If Error - Next.js 15 Types:**
```
Error: Type 'Promise<any>' is not assignable to 'PageProps'
```
- Check: Detail pages use `useParams()` hook (not props)
- Verify: Both pages have `'use client'` directive
- Files to check:
  - `apps/frontend/app/projects/[id]/page.tsx`
  - `apps/frontend/app/tasks/[id]/page.tsx`

**If Error - Date Type Mismatch:**
```
Error: Type 'string | Date | undefined' is not assignable to 'string | undefined'
```
- Check: Line 39 in `apps/frontend/app/tasks/[id]/page.tsx`
- Should be: `dueDate: dueDate || (task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '')`
- If not fixed: Apply the dueDate type conversion from documentation

**If Error - Missing Files:**
```
Error: Module not found: 'apps/frontend/app/projects/[id]/page.tsx'
```
- Check: Both detail page files exist
- File paths:
  - `apps/frontend/app/projects/[id]/page.tsx` ✅
  - `apps/frontend/app/tasks/[id]/page.tsx` ✅

---

### Step 5: Full Workspace Build ✅

**Command:**
```bash
pnpm build
```

**Expected Output:**
```
✅ shared package builds
✅ backend package builds
✅ frontend package builds
✅ No errors or warnings
✅ All dist directories created
```

**If Any Package Fails:**
- Run individual package build from Step 1-4 to isolate
- Check error message for specific file/line
- Refer to relevant error section above

---

### Step 6: Run Test Suite ✅

**Command:**
```bash
pnpm test
```

**Expected Output:**
```
Test Suites: 5 passed
Tests:       [all tests]
Snapshots:   [all pass]
✅ All tests pass
```

**If Test Failures:**
- Check: Mock objects in service.spec.ts files
- Verify: DI tokens use class names (not strings)
- Files to check:
  - `apps/backend/src/project/project.service.spec.ts`
  - `apps/backend/src/notification/notification.service.spec.ts`
  - `apps/backend/src/task/task.service.spec.ts`

---

## Runtime Verification (After Build Passes)

### Step 7: Verify Repository Integrity

**Command:**
```powershell
Get-ChildItem -Recurse -Force -Filter ".git" -Directory
```

**Expected Output:**
```
INI_ToDoManager_V2\.git
```

**If Multiple .git Found:**
```
INI_ToDoManager_V2\.git
INI_ToDoManager_V2\apps\backend\.git  ← ERROR
```
- Remove nested: `Remove-Item -Recurse -Force apps/backend/.git`
- Run: `git add apps/backend/` and `git commit`
- Re-verify with Get-ChildItem command

---

### Step 8: Start Backend (Dev Mode)

**Terminal 1:**
```bash
pnpm backend:dev
```

**Expected Output:**
```
[Nest] [timestamp] - 08/07/2026, [time] AM    Log [NestFactory] Starting Nest application...
[Nest] [timestamp] - 08/07/2026, [time] AM    Log [InstanceLoader] DatabaseModule dependencies initialized
[Nest] [timestamp] - 08/07/2026, [time] AM    Log [InstanceLoader] ProjectModule dependencies initialized
[Nest] [timestamp] - 08/07/2026, [time] AM    Log [InstanceLoader] TaskModule dependencies initialized
[Nest] [timestamp] - 08/07/2026, [time] AM    Log [InstanceLoader] NotificationModule dependencies initialized
[Nest] [timestamp] - 08/07/2026, [time] AM    Log [NestApplication] Nest application successfully started
✅ Listening on port 3001
✅ DEV_MODE=true (in-memory repositories active)
```

**If Error - Port Already in Use:**
```
Error: listen EADDRINUSE :::3001
```
- Kill existing process: `lsof -ti:3001 | xargs kill -9` (macOS/Linux)
- Or use different port: `PORT=3002 pnpm backend:dev`

**If Error - Database Connection:**
```
Error: PrismaClient could not connect to database
```
- This is OK with DEV_MODE=true - should show warning and continue
- Verify `apps/backend/.env` has `DEV_MODE=true`

---

### Step 9: Start Frontend (Dev Mode)

**Terminal 2:**
```bash
pnpm frontend:dev
```

**Expected Output:**
```
  ▲ Next.js 15.x.x
  - Local:        http://localhost:3000
  - Environments: .env.local
```

**If Error - Next.js Port in Use:**
```
Error: Port 3000 already in use
```
- Try: `PORT=3001 pnpm frontend:dev`
- Or: `lsof -ti:3000 | xargs kill -9`

---

### Step 10: Test Frontend Functionality

**Browser:**
```
1. Go to http://localhost:3000/dashboard
   Expected: ✅ Dashboard loads
   
2. Click "View All Projects"
   Expected: ✅ /projects page loads
   
3. Click "View" on any project
   Expected: ✅ /projects/[id] page loads (no 404)
   
4. Click "Edit"
   Expected: ✅ Edit form appears
   
5. Click "Save Changes"
   Expected: ✅ Project updates (no errors)
   
6. Go to "View All Tasks"
   Expected: ✅ /tasks page loads
   
7. Click "View" on any task
   Expected: ✅ /tasks/[id] page loads (no 404)
   
8. Click "Edit"
   Expected: ✅ Edit form appears with date field
   
9. Modify due date
   Expected: ✅ Date picker works
   
10. Click "Save Changes"
    Expected: ✅ Task updates (no type errors)
```

---

## Troubleshooting Guide

### Build Fails: "Cannot find module"

**Diagnosis:**
```bash
# Check dependencies
pnpm install --force

# Reinstall specific package
pnpm add [package-name]
```

---

### Build Fails: TypeScript Errors

**Diagnosis:**
```bash
# Check individual package
pnpm --filter @ini-todomanager/backend build

# Type check only
pnpm --filter @ini-todomanager/backend type-check
```

---

### Frontend Build Fails: "useParams is not defined"

**Solution:**
- Check: `apps/frontend/app/projects/[id]/page.tsx` line 7
- Should have: `import { useParams } from 'next/navigation'`

---

### Backend Tests Fail: "Mock has unexpected methods"

**Solution:**
- Check: Service spec files
- Mock methods must match interface definition
- Remove extra methods not in repository interface

---

### Frontend Won't Connect to Backend

**Check:**
1. Backend running on port 3001: `http://localhost:3001/api/health`
2. Frontend environment: `apps/frontend/.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:3001/api`
3. CORS enabled: Check `apps/backend/src/main.ts` has `app.enableCors()`

---

## Success Criteria

### Build Success ✅
- [ ] `pnpm install` completes without errors
- [ ] `pnpm build` completes without errors
- [ ] `pnpm test` passes all tests
- [ ] No TypeScript compilation errors

### Runtime Success ✅
- [ ] Backend starts on port 3001
- [ ] Frontend loads on port 3000
- [ ] Dashboard displays correctly
- [ ] Projects list loads
- [ ] Tasks list loads
- [ ] View button loads detail page (no 404)
- [ ] Edit form works
- [ ] Save changes succeeds
- [ ] Date fields work correctly
- [ ] Navigation between pages works

### Code Quality ✅
- [ ] No nested .git directories
- [ ] All tests pass
- [ ] No TypeScript warnings
- [ ] CORS headers present in responses
- [ ] API routes prefixed with /api

---

## Next Steps After Successful Build

1. **Review Documentation:**
   - docs/04_QUALITY/PHASE_8_VALIDATION_COMPLETE.md
   - docs/04_QUALITY/CODE_FIX_VERIFICATION.md
   - docs/04_QUALITY/TASK_DETAIL_DUEDATE_FIX.md

2. **Commit Changes:**
   ```bash
   git add .
   git commit -m "Phase 8: Resolve all validation issues

   - Fix TypeScript types in detail pages
   - Add dueDate type conversion for task forms
   - Implement CORS configuration
   - Add global API prefix
   - Fix dependency injection in tests
   - Create missing detail pages"
   ```

3. **Plan Phase 9:**
   - Review remaining work
   - Plan next features

---

## Reference Documents

All fixes are documented in `docs/04_QUALITY/`:

1. `PHASE_8_VALIDATION_COMPLETE.md` - Overview of all 8 issues
2. `CODE_FIX_VERIFICATION.md` - Line-by-line type analysis
3. `TASK_DETAIL_DUEDATE_FIX.md` - dueDate specific fix
4. `DETAIL_ROUTE_TYPE_FIX.md` - Next.js 15 params fix
5. `DETAIL_PAGES_FIX_SUMMARY.md` - Missing pages creation
6. `DETAIL_PAGE_ROUTING_ANALYSIS.md` - Routing analysis

---

**Status:** Ready for Build ✅  
**Date:** 2026-08-07  
**All Fixes Applied:** Yes ✅
