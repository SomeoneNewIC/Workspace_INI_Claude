# 3. Data Flow — How Data Moves Through the System

**For:** Understanding request/response lifecycle  
**Time to Read:** 15 minutes

---

## Overview

When a user interacts with the app, data flows through these layers:

```
User clicks "Create Task"
         ↓
Frontend: React component captures form data
         ↓
Frontend: Sends HTTP POST to backend
         ↓
Backend: Receives request, extracts userId from JWT
         ↓
Backend: TaskService validates input, enforces workflow
         ↓
Backend: Prisma executes SQL on PostgreSQL
         ↓
Backend: Returns response (200 or error)
         ↓
Frontend: React Query caches response
         ↓
Frontend: React re-renders to show new task
         ↓
Backend: WebSocket notifies other user sessions
         ↓
All user sessions: Task appears in real-time
```

---

## Flow 1: Create Task (Happy Path)

### Step 1: User Actions in Frontend

**File:** `apps/frontend/src/components/TaskForm.tsx`

```typescript
// User fills form and clicks "Create"
const handleSubmit = (formData) => {
  // formData = { title: "Design API", priority: "HIGH", dueDate: ... }
  
  // Call API
  createTask(formData);
};
```

### Step 2: API Call (Frontend)

**File:** `apps/frontend/src/services/api.ts`

```typescript
async function createTask(dto: CreateTaskDto) {
  // Add JWT token to request header
  const response = await fetch('http://localhost:3001/api/tasks', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${jwtToken}`,  // ← Token here
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(dto)  // ← Data here
  });
  
  return response.json();  // Returns { id, title, status, ... }
}
```

**Network snapshot:**
```
POST /api/tasks HTTP/1.1
Host: localhost:3001
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "title": "Design API",
  "priority": "HIGH",
  "projectId": "project-123",
  "dueDate": "2024-12-31T23:59:59Z"
}
```

### Step 3: Request Hits Backend

**File:** `apps/backend/src/task/task.controller.ts`

```typescript
@Post()
@UseGuards(JwtGuard)  // ← Validates JWT here
async createTask(@Req() req, @Body() dto: CreateTaskDto) {
  const userId = req.user.id;  // ← Extracted from JWT token
  
  // Pass to service
  return this.taskService.createTask(userId, dto);
}
```

**What happens:**
1. Request arrives with `Authorization: Bearer <token>`
2. `@UseGuards(JwtGuard)` verifies token (see 04_AUTHENTICATION_FLOW.md)
3. If valid: `req.user.id` set (userId extracted)
4. If invalid: 401 Unauthorized returned immediately

### Step 4: Service Layer (Business Logic)

**File:** `apps/backend/src/task/task.service.ts`

```typescript
async createTask(userId: string, dto: CreateTaskDto) {
  // 1. Verify project belongs to user (ownership check)
  const project = await this.prisma.project.findUnique({
    where: { id: dto.projectId }
  });
  
  if (project.userId !== userId) {
    throw new ForbiddenException('Project not yours');
  }
  
  // 2. Validate status (new tasks start as PENDING)
  if (dto.status && !this.isValidStatusTransition('PENDING', dto.status)) {
    throw new ConflictException('Invalid status');
  }
  
  // 3. Create task in database
  const task = await this.prisma.task.create({
    data: {
      userId,           // ← CRITICAL: Store user ownership
      projectId: dto.projectId,
      title: dto.title,
      priority: dto.priority,
      dueDate: dto.dueDate,
      status: 'PENDING'  // ← New tasks always start here
    }
  });
  
  return task;  // Return created task with ID
}
```

**Key security points:**
- `userId` passed explicitly (can't be spoofed)
- Ownership verified: `project.userId === userId`
- New task always starts as PENDING

### Step 5: Database (Prisma → PostgreSQL)

**Prisma translates to SQL:**

```typescript
// This Prisma code:
const task = await this.prisma.task.create({
  data: {
    userId: 'user-456',
    projectId: 'proj-123',
    title: 'Design API',
    priority: 'HIGH',
    status: 'PENDING'
  }
});

// Becomes this SQL:
INSERT INTO "Task" (
  id, userId, projectId, title, priority, status,
  createdAt, updatedAt
) VALUES (
  'task-789',
  'user-456',
  'proj-123',
  'Design API',
  'HIGH',
  'PENDING',
  now(),
  now()
);
```

**Database schema reference:** `apps/backend/prisma/schema.prisma`

```prisma
model Task {
  id          String    @id @default(cuid())
  userId      String    @index                    // ← Indexed for multi-tenancy
  projectId   String
  title       String
  priority    String    // HIGH, MEDIUM, LOW
  status      String    // PENDING, IN_PROGRESS, COMPLETED
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  deletedAt   DateTime?                           // ← Soft delete
}
```

### Step 6: Response Returns to Frontend

**Backend sends:**

```json
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": "task-789",
  "userId": "user-456",
  "projectId": "proj-123",
  "title": "Design API",
  "priority": "HIGH",
  "status": "PENDING",
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

### Step 7: Frontend Updates UI

**File:** `apps/frontend/src/hooks/useTasks.ts`

```typescript
// React Query auto-updates cache with response
const { mutate: createTask } = useMutation(
  (dto) => api.createTask(dto),
  {
    onSuccess: (newTask) => {
      // Cache updated: new task added to list
      // React re-renders automatically
    }
  }
);
```

**Result:** User sees new task appear instantly in UI

### Step 8: Real-Time Notification (if other sessions exist)

**File:** `apps/backend/src/notification/notification.gateway.ts`

```typescript
// After task created, if user has other open browser tabs/devices:
@SubscribeMessage('taskCreated')
async onTaskCreated(client: Socket, task: Task) {
  // Broadcast to user's other sockets
  const userSocketIds = this.userSockets.get(task.userId);
  if (userSocketIds) {
    userSocketIds.forEach(socketId => {
      this.server.to(socketId).emit('taskCreated', task);
    });
  }
}
```

**Result:** If user has app open on phone, new task appears there too (<100ms)

---

## Flow 2: Update Task Status (With Validation)

### Scenario: User clicks "Mark Complete"

**Frontend:** Current status = "IN_PROGRESS", new status = "COMPLETED"

**Step 1: Frontend sends update**

```typescript
// apps/frontend/src/services/api.ts
updateTask(taskId, { status: 'COMPLETED' })

// Becomes:
PATCH /api/tasks/task-789
Authorization: Bearer <token>
Content-Type: application/json

{ "status": "COMPLETED" }
```

**Step 2: Backend validates transition**

**File:** `apps/backend/src/task/task.service.ts`

```typescript
async updateTask(userId: string, taskId: string, dto: UpdateTaskDto) {
  // 1. Get current task
  const task = await this.prisma.task.findUnique({
    where: { id: taskId }
  });
  
  // 2. Verify ownership
  if (task.userId !== userId) {
    throw new ForbiddenException('Not your task');
  }
  
  // 3. CRITICAL: Validate status transition
  if (dto.status && !this.isValidStatusTransition(task.status, dto.status)) {
    throw new ConflictException(
      `Cannot transition from ${task.status} to ${dto.status}`
    );
  }
  
  // 4. Update if valid
  const updated = await this.prisma.task.update({
    where: { id: taskId },
    data: {
      status: dto.status,
      completedAt: new Date()  // ← Track completion time
    }
  });
  
  return updated;
}

// Helper method:
private isValidStatusTransition(from: string, to: string): boolean {
  const validTransitions: Record<string, string[]> = {
    'PENDING': ['IN_PROGRESS'],
    'IN_PROGRESS': ['COMPLETED', 'PENDING'],
    'COMPLETED': ['IN_PROGRESS']
  };
  
  return validTransitions[from]?.includes(to) ?? false;
}
```

**Valid transitions:**
- PENDING → IN_PROGRESS ✓
- IN_PROGRESS → COMPLETED ✓
- IN_PROGRESS → PENDING ✓
- COMPLETED → IN_PROGRESS ✓

**Invalid transitions:**
- PENDING → COMPLETED ✗ (must go through IN_PROGRESS first)
- COMPLETED → PENDING ✗ (must go through IN_PROGRESS)

**Step 3: Database updates**

```sql
UPDATE "Task" SET
  status = 'COMPLETED',
  completedAt = now(),
  updatedAt = now()
WHERE id = 'task-789' AND userId = 'user-456';
```

**Step 4: Response returns**

```json
{
  "id": "task-789",
  "status": "COMPLETED",
  "completedAt": "2024-01-15T11:45:00Z",
  ...
}
```

**Step 5: Frontend updates and WebSocket notifies**

- Task status changes to COMPLETED in UI
- Other sessions get WebSocket notification
- Checkmark appears on task

---

## Flow 3: Search Tasks

### Scenario: User types "design" in search box

**Step 1: Frontend debounces input**

**File:** `apps/frontend/src/hooks/useTasks.ts`

```typescript
const [searchQuery, setSearchQuery] = useState('');

// Debounce 300ms so we don't hammer the server on every keystroke
const debouncedSearch = useCallback(
  debounce((query) => {
    if (query.length > 0) {
      searchTasks(query);  // API call after user stops typing
    }
  }, 300),
  []
);
```

**Step 2: Frontend sends search request**

```typescript
// GET /api/search/tasks?q=design
// Authorization header includes JWT
```

**Step 3: Backend performs search**

**File:** `apps/backend/src/search/task-search.service.ts`

```typescript
async searchTasks(userId: string, query: string) {
  // Full-text search on title and description
  const tasks = await this.prisma.task.findMany({
    where: {
      userId,           // ← Multi-tenancy: only user's tasks
      deletedAt: null,  // ← Exclude soft-deleted
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } }
      ]
    },
    orderBy: { createdAt: 'desc' },
    take: 50  // ← Pagination: 50 results max
  });
  
  return tasks;
}
```

**Database query (with indices):**

```sql
SELECT * FROM "Task"
WHERE userId = 'user-456'
  AND deletedAt IS NULL
  AND (
    title ILIKE '%design%'
    OR description ILIKE '%design%'
  )
ORDER BY createdAt DESC
LIMIT 50;
```

**Database indices make this fast:**
```prisma
// From schema.prisma
@@index([userId, status])      // Used in WHERE clause
@@index([userId, dueDate])     // Used in filtering
```

**Step 4: Results returned to frontend**

```json
[
  { "id": "task-789", "title": "Design API", ... },
  { "id": "task-790", "title": "Design Database", ... }
]
```

**Step 5: Frontend displays results**

- React Query caches results
- UI updates to show matching tasks
- User sees results in <300ms (database indices optimized)

---

## Flow 4: Delete Task (Soft Delete)

### Scenario: User clicks delete button

**Step 1: Confirmation dialog**

Frontend shows: "Delete 'Design API'? You can recover it later."

**Step 2: Frontend sends delete request**

```
DELETE /api/tasks/task-789
Authorization: Bearer <token>
```

**Step 3: Backend soft-deletes**

**File:** `apps/backend/src/task/task.service.ts`

```typescript
async deleteTask(userId: string, taskId: string) {
  // 1. Verify ownership
  const task = await this.prisma.task.findUnique({
    where: { id: taskId }
  });
  
  if (task.userId !== userId) {
    throw new ForbiddenException('Not your task');
  }
  
  // 2. Soft delete (mark deleted, don't remove from DB)
  const deleted = await this.prisma.task.update({
    where: { id: taskId },
    data: { deletedAt: new Date() }
  });
  
  return deleted;
}
```

**Database update:**

```sql
UPDATE "Task" SET
  deletedAt = now(),
  updatedAt = now()
WHERE id = 'task-789' AND userId = 'user-456';
```

**Task is NOT removed from database, just marked as deleted**

**Step 4: Frontend updates**

- Task removed from list
- User can still recover if needed
- Other sessions see task disappear via WebSocket

**Benefits of soft delete:**
- ✅ Audit trail: when was task deleted?
- ✅ Recovery: can restore by clearing deletedAt
- ✅ Safety: no permanent data loss
- ✅ Analytics: can count deleted tasks separately

---

## Flow 5: Real-Time Notification

### Scenario: Task becomes overdue (60-second check)

**Step 1: Backend runs periodic check**

**File:** `apps/backend/src/notification/notification.gateway.ts`

```typescript
@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {
    // Every 60 seconds, check for overdue tasks
    setInterval(() => this.checkOverdueTasks(), 60 * 1000);
  }
  
  private async checkOverdueTasks() {
    const now = new Date();
    
    // Find tasks that are due soon
    const tasks = await this.prisma.task.findMany({
      where: {
        status: 'PENDING',
        dueDate: { lte: now },
        deletedAt: null
      }
    });
    
    // For each task, create notification
    for (const task of tasks) {
      await this.createNotification({
        userId: task.userId,
        type: 'TASK_OVERDUE',
        taskId: task.id
      });
    }
  }
}
```

**Step 2: Notification created**

```typescript
async createNotification(data) {
  // Store in database
  const notification = await this.prisma.notification.create({
    data: {
      userId: data.userId,
      type: data.type,
      taskId: data.taskId,
      status: 'UNREAD'
    }
  });
  
  // Emit to user's WebSocket connections
  this.emitNotificationToUser(data.userId, notification);
}
```

**Step 3: WebSocket emission**

```typescript
emitNotificationToUser(userId: string, notification: Notification) {
  // Get user's active WebSocket connections
  const userSocketIds = this.userSockets.get(userId);
  
  if (userSocketIds) {
    // Send to ALL user's sockets (browser tabs, devices)
    userSocketIds.forEach(socketId => {
      this.server.to(socketId).emit('notification', notification);
    });
  }
}
```

**Network snapshot:**

```
WebSocket Message:
{
  "event": "notification",
  "data": {
    "id": "notif-999",
    "userId": "user-456",
    "type": "TASK_OVERDUE",
    "taskId": "task-789",
    "status": "UNREAD"
  }
}
```

**Step 4: Frontend receives and displays**

**File:** `apps/frontend/src/hooks/useNotifications.ts`

```typescript
useEffect(() => {
  // Listen for incoming notifications
  socket.on('notification', (notification) => {
    // Show toast/bell icon
    showNotification(notification);
    
    // Update notification count
    setUnreadCount(prev => prev + 1);
  });
}, []);
```

**Result:** User sees notification popup instantly (<100ms latency)

---

## Data Flow Diagram (Complete)

```
User Action (Frontend)
    ↓
React Component State Update
    ↓
API Call (fetch/axios)
    ↓
HTTP Request with JWT Token
    ↓
Backend Controller
    ↓
JwtGuard validates token → Extract userId
    ↓
Service Layer (Business Logic)
    ↓
Ownership Validation (userId check)
    ↓
Workflow Validation (status transitions, etc.)
    ↓
Prisma ORM (Type-safe DB access)
    ↓
PostgreSQL (Data persisted)
    ↓
Response returned to Frontend
    ↓
React Query caches result
    ↓
React re-renders UI
    ↓
If other sessions exist:
  Backend → Redis Pub/Sub → WebSocket Gateway
    ↓
  Broadcast to user's other sockets
    ↓
  Other sessions receive notification
    ↓
  UI updates on all devices (<100ms)
```

---

## Common Data Flow Issues

### Issue 1: No userId filtering
```typescript
// WRONG: Gets all tasks (data leak!)
const tasks = await prisma.task.findMany();

// RIGHT: Filter by authenticated user
const tasks = await prisma.task.findMany({
  where: { userId: authenticatedUserId }
});
```

### Issue 2: Soft-deleted records in results
```typescript
// WRONG: Returns deleted tasks
const tasks = await prisma.task.findMany();

// RIGHT: Exclude soft-deleted
const tasks = await prisma.task.findMany({
  where: { deletedAt: null }
});
```

### Issue 3: Status transition not validated
```typescript
// WRONG: Allows invalid transition
task.status = 'COMPLETED';  // User bypasses PENDING→IN_PROGRESS

// RIGHT: Validate transition
if (!isValidStatusTransition(task.status, newStatus)) {
  throw new ConflictException('Invalid transition');
}
```

### Issue 4: Ownership not verified
```typescript
// WRONG: User can modify another user's task
const task = await prisma.task.findUnique({ where: { id } });
await prisma.task.update(...);

// RIGHT: Verify ownership first
if (task.userId !== authenticatedUserId) {
  throw new ForbiddenException('Not your task');
}
```

---

## Next Steps

- **04_AUTHENTICATION_FLOW.md** — Deep dive into how JWT works
- **05_BACKEND_WALKTHROUGH.md** — Code walkthrough of each backend module
