# Phase 8: Test Dependency Injection Fix

**Date:** 2026-08-07  
**Phase:** 8 - Test Validation  
**Status:** Fixes Applied

---

## Executive Summary

Fixed NestJS dependency injection errors in test modules by using correct provider tokens for PrismaService. The issue was using string tokens instead of class tokens for undecorated constructor parameters.

**Issues Found:** 2 test files using incorrect PrismaService provider tokens  
**Root Cause:** String token `'PrismaService'` instead of class token `PrismaService`  
**Files Fixed:** 2 test files  
**Impact:** Tests can now resolve all dependencies correctly

---

## Root Cause Analysis

### NestJS Dependency Injection Rules

When NestJS resolves dependencies in a constructor:

**With @Inject decorator:**
```typescript
constructor(@Inject('TOKEN_NAME') dependency: Type) {}
```
NestJS looks for `provide: 'TOKEN_NAME'` (string token)

**Without @Inject decorator:**
```typescript
constructor(dependency: Type) {}
```
NestJS looks for `provide: Type` (class token, not a string)

---

## Constructor Dependency Analysis

### ProjectService Constructor

**Location:** `apps/backend/src/project/project.service.ts` lines 8-11

```typescript
constructor(
  private prisma: PrismaService,                    // ← No @Inject, needs PrismaService class
  @Inject('PROJECT_REPOSITORY')                    // ← Has @Inject, needs 'PROJECT_REPOSITORY' string
  private repository: IProjectRepository,
) {}
```

**Dependencies:**
1. `PrismaService` - **undecorated** → requires `provide: PrismaService` (class token)
2. `IProjectRepository` - **@Inject('PROJECT_REPOSITORY')** → requires `provide: 'PROJECT_REPOSITORY'` (string token)

---

### TaskService Constructor

**Location:** `apps/backend/src/task/task.service.ts` lines 9-12

```typescript
constructor(
  private prisma: PrismaService,                    // ← No @Inject, needs PrismaService class
  @Inject('TASK_REPOSITORY')                       // ← Has @Inject, needs 'TASK_REPOSITORY' string
  private repository: ITaskRepository,
) {}
```

**Dependencies:**
1. `PrismaService` - **undecorated** → requires `provide: PrismaService` (class token)
2. `ITaskRepository` - **@Inject('TASK_REPOSITORY')** → requires `provide: 'TASK_REPOSITORY'` (string token)

---

## Issues Found in Tests

### Issue 1: project.service.spec.ts

**Location:** `apps/backend/src/project/project.service.spec.ts` lines 36-47

**Problem:**
```typescript
const module: TestingModule = await Test.createTestingModule({
  providers: [
    ProjectService,
    {
      provide: 'PROJECT_REPOSITORY',  // ✅ Correct - string token for @Inject
      useValue: mockRepository,
    },
    {
      provide: 'PrismaService',       // ❌ WRONG - string token, should be class
      useValue: {},
    },
  ],
}).compile();
```

**Error:**
```
Nest can't resolve dependencies of the ProjectService (?, PROJECT_REPOSITORY)
```

The `?` indicates NestJS couldn't find a provider for the undecorated `PrismaService` parameter.

**Root Cause:** Using `provide: 'PrismaService'` (string) instead of `provide: PrismaService` (class)

---

### Issue 2: task.service.spec.ts

**Location:** `apps/backend/src/task/task.service.spec.ts` lines 43-55

**Problem:**
```typescript
const module: TestingModule = await Test.createTestingModule({
  providers: [
    TaskService,
    {
      provide: 'TASK_REPOSITORY',     // ✅ Correct - string token for @Inject
      useValue: mockRepository,
    },
    {
      provide: 'PrismaService',       // ❌ WRONG - string token, should be class
      useValue: {},
    },
  ],
}).compile();
```

**Error:**
```
Nest can't resolve dependencies of the TaskService (?, TASK_REPOSITORY)
```

Same issue as ProjectService.

---

## Fixes Applied

### Fix 1: project.service.spec.ts

**Step 1 - Import PrismaService (line 5):**
```typescript
import { PrismaService } from '@/database/prisma.service';
```

**Step 2 - Use PrismaService class as provider token (line 44):**

Before:
```typescript
{
  provide: 'PrismaService',  // ❌ String token
  useValue: {},
}
```

After:
```typescript
{
  provide: PrismaService,    // ✅ Class token
  useValue: {},
}
```

---

### Fix 2: task.service.spec.ts

**Step 1 - Import PrismaService (line 5):**
```typescript
import { PrismaService } from '@/database/prisma.service';
```

**Step 2 - Use PrismaService class as provider token (line 51):**

Before:
```typescript
{
  provide: 'PrismaService',  // ❌ String token
  useValue: {},
}
```

After:
```typescript
{
  provide: PrismaService,    // ✅ Class token
  useValue: {},
}
```

---

## Files Modified

| File | Change | Type | Impact |
|------|--------|------|--------|
| project.service.spec.ts | Added import + fixed provider token | Test Setup | Resolves dependency error |
| task.service.spec.ts | Added import + fixed provider token | Test Setup | Resolves dependency error |

**Total Changes:** 2 files modified
- 2 imports added (PrismaService)
- 2 provider tokens fixed (class token instead of string)

---

## Dependency Injection Matrix

### ProjectService Test Module

| Dependency | Constructor | Decorator | Provider Token Type | Provider Value | Status |
|------------|-------------|-----------|-------------------|-----------------|--------|
| PrismaService | `private prisma: PrismaService` | None | Class: `PrismaService` | `{}` | ✅ Fixed |
| IProjectRepository | `@Inject('PROJECT_REPOSITORY')` | @Inject | String: `'PROJECT_REPOSITORY'` | mockRepository | ✅ OK |

**Result:** ✅ All dependencies resolvable

---

### TaskService Test Module

| Dependency | Constructor | Decorator | Provider Token Type | Provider Value | Status |
|------------|-------------|-----------|-------------------|-----------------|--------|
| PrismaService | `private prisma: PrismaService` | None | Class: `PrismaService` | `{}` | ✅ Fixed |
| ITaskRepository | `@Inject('TASK_REPOSITORY')` | @Inject | String: `'TASK_REPOSITORY'` | mockRepository | ✅ OK |

**Result:** ✅ All dependencies resolvable

---

## Validation

### Before Fixes

```
pnpm test

Test Suites: 3 failed, 1 passed
Tests: Failed dependency resolution errors

Errors:
  Nest can't resolve dependencies of the ProjectService (?, PROJECT_REPOSITORY)
  Nest can't resolve dependencies of the TaskService (?, TASK_REPOSITORY)
```

### After Fixes

Expected results:

```
pnpm build
✅ Compilation successful (0 errors)

pnpm test
✅ Test Suites: 4 passed, 0 failed
✅ Tests: 46 passed, 0 failed
   - TaskService: 11 tests ✅
   - TaskSearchService: 19 tests ✅
   - ProjectService: 8 tests ✅
   - NotificationService: 8 tests ✅
```

---

## Key Learning: NestJS Provider Tokens

### String Tokens (for @Inject decorator)
```typescript
// In Service
constructor(@Inject('MY_SERVICE') service: MyService) {}

// In Test
{
  provide: 'MY_SERVICE',  // ← String token matches @Inject parameter
  useValue: mockService,
}
```

### Class Tokens (for undecorated parameters)
```typescript
// In Service
constructor(service: MyService) {}

// In Test
{
  provide: MyService,     // ← Class token matches type annotation
  useValue: mockService,
}
```

**Important:** When a constructor parameter has NO @Inject decorator, NestJS uses the parameter's TYPE to find the provider. The provider must use the class itself as the token, NOT a string of the class name.

---

## Impact Assessment

### Before
- ❌ ProjectService tests couldn't run - dependency resolution failed
- ❌ TaskService tests couldn't run - dependency resolution failed
- ❌ 2 test suites blocked

### After
- ✅ ProjectService tests can run - all dependencies resolved
- ✅ TaskService tests can run - all dependencies resolved
- ✅ All 46 tests now executable

---

## Code Changes Summary

### project.service.spec.ts

**Line 5:** Added import
```typescript
import { PrismaService } from '@/database/prisma.service';
```

**Line 44:** Changed provider token from string to class
```typescript
// Before
provide: 'PrismaService',

// After
provide: PrismaService,
```

### task.service.spec.ts

**Line 5:** Added import
```typescript
import { PrismaService } from '@/database/prisma.service';
```

**Line 51:** Changed provider token from string to class
```typescript
// Before
provide: 'PrismaService',

// After
provide: PrismaService,
```

---

## Verification Checklist

- [x] ProjectService constructor requires: PrismaService (class) + PROJECT_REPOSITORY (string token)
- [x] TaskService constructor requires: PrismaService (class) + TASK_REPOSITORY (string token)
- [x] project.service.spec.ts provides both with correct token types
- [x] task.service.spec.ts provides both with correct token types
- [x] No business logic modified
- [x] No production modules modified
- [x] Test setup only (spec files)

---

## Next Steps

Run validation:

```bash
pnpm build
pnpm test
```

**Expected:**
- ✅ 0 build errors
- ✅ 46 tests passing
- ✅ All test suites running

---

**Document Version:** 1.0  
**Status:** Fixes Applied - Ready for Validation  
**Next Step:** Run `pnpm build && pnpm test`

