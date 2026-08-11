# 8. Testing Guide — How to Write and Run Tests

**For:** Understanding test structure and writing new tests  
**Prerequisites:** 05_BACKEND_WALKTHROUGH.md, 07_DATABASE_GUIDE.md  
**Time to Read:** 10 minutes

---

## Test Infrastructure

**Backend Testing:**
- Framework: Jest
- Location: `apps/backend/src/**/*.spec.ts` (13 test files)
- Command: `pnpm test`

**Frontend Testing (E2E):**
- Framework: Playwright
- Tests in: `apps/frontend/e2e/`
- Command: `pnpm test:e2e`

---

## Backend Unit Tests

**Pattern:** Test service in isolation (mock Prisma)

### Example: TaskService.spec.ts

**File:** `apps/backend/src/task/task.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { TaskService } from './task.service';
import { PrismaService } from '../database/prisma.service';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';

describe('TaskService', () => {
  let service: TaskService;
  let prisma: PrismaService;

  beforeEach(async () => {
    // Create testing module
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          provide: PrismaService,
          useValue: {
            task: {
              create: jest.fn(),
              findMany: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
              delete: jest.fn()
            },
            project: {
              findUnique: jest.fn()
            }
          }
        }
      ]
    }).compile();

    service = module.get<TaskService>(TaskService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('createTask', () => {
    it('should create task successfully', async () => {
      // 1. Setup (arrange)
      const userId = 'user-123';
      const dto = {
        title: 'Design API',
        projectId: 'proj-1',
        priority: 'HIGH'
      };

      const mockProject = {
        id: 'proj-1',
        userId: 'user-123'  // Same user
      };

      const mockTask = {
        id: 'task-1',
        ...dto,
        userId,
        status: 'PENDING',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // 2. Mock Prisma responses
      jest.spyOn(prisma.project, 'findUnique').mockResolvedValue(mockProject);
      jest.spyOn(prisma.task, 'create').mockResolvedValue(mockTask);

      // 3. Execute (act)
      const result = await service.createTask(userId, dto);

      // 4. Assert (verify)
      expect(result.id).toBe('task-1');
      expect(result.status).toBe('PENDING');
      expect(result.userId).toBe('user-123');
      expect(prisma.task.create).toHaveBeenCalled();
    });

    it('should reject if project not owned by user', async () => {
      const userId = 'user-123';
      const dto = {
        title: 'Design API',
        projectId: 'proj-1'
      };

      const mockProject = {
        id: 'proj-1',
        userId: 'different-user'  // Different user!
      };

      jest.spyOn(prisma.project, 'findUnique').mockResolvedValue(mockProject);

      // Should throw ForbiddenException
      await expect(service.createTask(userId, dto)).rejects.toThrow(
        ForbiddenException
      );
    });

    it('should reject if project not found', async () => {
      const userId = 'user-123';
      const dto = {
        title: 'Design API',
        projectId: 'nonexistent'
      };

      jest.spyOn(prisma.project, 'findUnique').mockResolvedValue(null);

      await expect(service.createTask(userId, dto)).rejects.toThrow(
        ForbiddenException
      );
    });
  });

  describe('updateTask', () => {
    it('should update task status with valid transition', async () => {
      const userId = 'user-123';
      const taskId = 'task-1';
      const dto = { status: 'IN_PROGRESS' };

      const mockTask = {
        id: 'task-1',
        userId: 'user-123',
        status: 'PENDING'  // Current status
      };

      jest.spyOn(prisma.task, 'findUnique').mockResolvedValue(mockTask);
      jest.spyOn(prisma.task, 'update').mockResolvedValue({
        ...mockTask,
        status: 'IN_PROGRESS'
      });

      const result = await service.updateTask(userId, taskId, dto);

      expect(result.status).toBe('IN_PROGRESS');
    });

    it('should reject invalid status transition', async () => {
      const userId = 'user-123';
      const taskId = 'task-1';
      const dto = { status: 'COMPLETED' };  // Invalid: PENDING → COMPLETED

      const mockTask = {
        id: 'task-1',
        userId: 'user-123',
        status: 'PENDING'
      };

      jest.spyOn(prisma.task, 'findUnique').mockResolvedValue(mockTask);

      await expect(service.updateTask(userId, taskId, dto)).rejects.toThrow(
        ConflictException
      );
    });

    it('should reject if task not owned by user', async () => {
      const userId = 'user-123';
      const taskId = 'task-1';
      const dto = { status: 'IN_PROGRESS' };

      const mockTask = {
        id: 'task-1',
        userId: 'different-user'  // Different user!
      };

      jest.spyOn(prisma.task, 'findUnique').mockResolvedValue(mockTask);

      await expect(service.updateTask(userId, taskId, dto)).rejects.toThrow(
        ForbiddenException
      );
    });
  });

  describe('listTasks', () => {
    it('should return user\\'s tasks excluding deleted', async () => {
      const userId = 'user-123';

      const mockTasks = [
        { id: 'task-1', title: 'Design', userId },
        { id: 'task-2', title: 'Implement', userId }
      ];

      jest.spyOn(prisma.task, 'findMany').mockResolvedValue(mockTasks);

      const result = await service.listTasks(userId);

      expect(result).toHaveLength(2);
      expect(prisma.task.findMany).toHaveBeenCalledWith({
        where: {
          userId,
          deletedAt: null
        },
        orderBy: { createdAt: 'desc' },
        take: 50
      });
    });
  });

  describe('deleteTask', () => {
    it('should soft delete task', async () => {
      const userId = 'user-123';
      const taskId = 'task-1';

      const mockTask = { id: 'task-1', userId };

      jest.spyOn(prisma.task, 'findUnique').mockResolvedValue(mockTask);
      jest.spyOn(prisma.task, 'update').mockResolvedValue({
        ...mockTask,
        deletedAt: new Date()
      });

      const result = await service.deleteTask(userId, taskId);

      expect(result.deletedAt).toBeDefined();
      expect(prisma.task.update).toHaveBeenCalledWith({
        where: { id: taskId },
        data: { deletedAt: expect.any(Date) }
      });
    });
  });
});
```

---

## Running Tests

### Run All Tests

```bash
pnpm test
```

**Output:**
```
PASS  apps/backend/src/task/task.service.spec.ts
  TaskService
    createTask
      ✓ should create task successfully (5ms)
      ✓ should reject if project not owned by user (2ms)
      ✓ should reject if project not found (1ms)
    updateTask
      ✓ should update task status with valid transition (3ms)
      ✓ should reject invalid status transition (2ms)
      ✓ should reject if task not owned by user (1ms)
    listTasks
      ✓ should return user's tasks excluding deleted (2ms)
    deleteTask
      ✓ should soft delete task (1ms)

Test Suites: 1 passed, 1 total
Tests:       8 passed, 8 total
```

### Run Specific Test File

```bash
pnpm test task.service.spec.ts
```

### Run Tests in Watch Mode

```bash
pnpm test --watch

# Re-runs tests when files change (development mode)
```

### Check Code Coverage

```bash
pnpm test --coverage

# Shows which lines/functions are tested
```

---

## Test Structure: AAA Pattern

Every test follows **Arrange-Act-Assert**:

```typescript
it('should create task successfully', async () => {
  // ARRANGE: Set up test data
  const userId = 'user-123';
  const dto = { title: 'Test', projectId: 'proj-1' };
  jest.spyOn(prisma.project, 'findUnique').mockResolvedValue({
    id: 'proj-1',
    userId
  });

  // ACT: Execute function being tested
  const result = await service.createTask(userId, dto);

  // ASSERT: Verify result
  expect(result.id).toBeDefined();
  expect(result.status).toBe('PENDING');
});
```

---

## What to Test

### ✅ Test These

1. **Happy Path:** Normal operation succeeds
   ```typescript
   it('should create task successfully', async () => { ... });
   ```

2. **Error Cases:** Ownership violations
   ```typescript
   it('should reject if task not owned by user', async () => { ... });
   ```

3. **Validation:** Invalid data rejected
   ```typescript
   it('should reject invalid status transition', async () => { ... });
   ```

4. **Edge Cases:** Empty lists, null values
   ```typescript
   it('should return empty list when no tasks', async () => { ... });
   ```

### ❌ Don't Test These

- External dependencies (Prisma itself is tested by Prisma team)
- UI interactions (test in E2E tests instead)
- Trivial getters/setters

---

## Frontend E2E Tests (Playwright)

**Example:** `apps/frontend/e2e/tasks.e2e.ts`

```typescript
import { test, expect } from '@playwright/test';

test.describe('Task Management', () => {
  test('should create and complete a task', async ({ page }) => {
    // 1. Navigate to app
    await page.goto('http://localhost:3000');

    // 2. Log in (mock)
    localStorage.setItem('jwt', 'test-token');
    await page.reload();

    // 3. Click "New Task"
    await page.click('button:has-text("New Task")');

    // 4. Fill form
    await page.fill('input[name="title"]', 'Design API');
    await page.selectOption('select[name="priority"]', 'HIGH');

    // 5. Submit
    await page.click('button:has-text("Create")');

    // 6. Verify task appears
    await expect(page.locator('text=Design API')).toBeVisible();

    // 7. Click status dropdown
    await page.click('button:has-text("PENDING")');

    // 8. Select IN_PROGRESS
    await page.click('text=IN_PROGRESS');

    // 9. Verify status updated
    await expect(page.locator('button:has-text("IN_PROGRESS")')).toBeVisible();
  });
});
```

**Run E2E tests:**
```bash
pnpm test:e2e
```

---

## Mocking Prisma

**Pattern:** Replace Prisma with Jest mock

```typescript
// Create mock
const mockPrisma = {
  task: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn()
  }
};

// Set return value
mockPrisma.task.create.mockResolvedValue({
  id: 'task-1',
  title: 'Test',
  status: 'PENDING'
});

// Call function
const result = await service.createTask('user-123', dto);

// Verify called
expect(mockPrisma.task.create).toHaveBeenCalledWith({
  data: { ... }
});
```

---

## Common Test Errors

### Error 1: "Cannot read property 'create' of undefined"

**Cause:** Forgot to mock Prisma

```typescript
// WRONG
const service = new TaskService(undefined);

// RIGHT
const service = new TaskService(mockPrisma);
```

### Error 2: "Expected ForbiddenException, but got resolved"

**Cause:** Function didn't throw (ownership check missing)

```typescript
// WRONG: No ownership check
async createTask(userId, dto) {
  return this.prisma.task.create({ data: { ...dto, userId } });
}

// RIGHT: Check ownership
async createTask(userId, dto) {
  const project = await this.prisma.project.findUnique(...);
  if (project.userId !== userId) throw new ForbiddenException();
}
```

### Error 3: "Timeout waiting for element"

**Cause:** E2E test can't find element (likely wrong selector)

```typescript
// WRONG: Element doesn't exist
await page.click('button:has-text("Create Task")');

// RIGHT: Find actual button
await page.click('button:has-text("New Task")');
```

---

## Test Checklist

Before submitting code:

- [ ] Run `pnpm build` (compiles without errors)
- [ ] Run `pnpm test` (all tests pass)
- [ ] Run `pnpm test --coverage` (check coverage)
- [ ] No console errors in browser
- [ ] Feature works manually

---

## Next Steps

- **09_DEPLOYMENT_GUIDE.md** — Build and deploy
- **10_DEBUGGING_GUIDE.md** — Debug failing tests
