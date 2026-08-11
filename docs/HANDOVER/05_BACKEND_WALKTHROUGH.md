# 5. Backend Walkthrough — Code Organization & Patterns

**For:** Understanding backend code structure and how to add features  
**Prerequisites:** 01_PROJECT_OVERVIEW.md, 03_DATA_FLOW.md, 04_AUTHENTICATION_FLOW.md  
**Time to Read:** 20 minutes

---

## Backend Architecture

**Pattern:** NestJS with modular architecture

```
app.module.ts (root)
├── imports AuthModule
├── imports ProjectModule
├── imports TaskModule
├── imports NotificationModule
├── imports SearchModule
└── imports DatabaseModule

Each module has:
├── Controller (HTTP endpoints)
├── Service (business logic)
├── DTO (validation schemas)
└── Spec (tests)
```

**Why modules?**
- Clear separation of concerns
- Easy to test (module dependencies injected)
- Easy to reuse (same service used by controller and WebSocket)
- Easy to find code (all task-related code in TaskModule)

---

## Module 1: Database Module

**Purpose:** Provide Prisma ORM to other modules

**Files:** `apps/backend/src/database/`

### database.module.ts
```typescript
import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService]  // ← Other modules can inject PrismaService
})
export class DatabaseModule {}
```

### prisma.service.ts
```typescript
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor() {
    super();
  }
}
```

**What:** Wrapper around Prisma client
**Why:** Provides type-safe database access to all services
**How:** Inject into any service

```typescript
constructor(private prisma: PrismaService) {}

// Then use:
await this.prisma.task.findMany(...)
```

---

## Module 2: Auth Module

**Purpose:** Authentication (JWT)

**Files:** `apps/backend/src/auth/`

### jwt.guard.ts (CRITICAL)
```typescript
@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    
    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }
    
    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer') {
      throw new UnauthorizedException('Invalid token format');
    }
    
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      request.user = { id: payload.sub };  // ← userId attached
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

**Usage:** Decorate protected endpoints
```typescript
@Get()
@UseGuards(JwtGuard)
async listTasks(@Req() req) {
  const userId = req.user.id;  // ← Guaranteed to exist
}
```

### auth.module.ts
```typescript
@Module({
  controllers: [AuthController],
  providers: [JwtGuard]
})
export class AuthModule {}
```

---

## Module 3: Project Module

**Purpose:** Project management (CRUD)

**Files:** `apps/backend/src/project/`

### project.service.ts
```typescript
@Injectable()
export class ProjectService {
  constructor(private prisma: PrismaService) {}
  
  // CREATE
  async createProject(userId: string, dto: CreateProjectDto) {
    // Validate no duplicate
    const existing = await this.prisma.project.findFirst({
      where: { userId, name: dto.name }
    });
    if (existing) {
      throw new ConflictException('Project name already exists');
    }
    
    return this.prisma.project.create({
      data: {
        userId,  // ← CRITICAL: Enforce ownership
        name: dto.name,
        description: dto.description,
        color: dto.color,
        status: 'ACTIVE'
      }
    });
  }
  
  // READ (list)
  async listProjects(userId: string) {
    return this.prisma.project.findMany({
      where: { userId, archivedAt: null },  // ← Exclude archived
      orderBy: { createdAt: 'desc' }
    });
  }
  
  // READ (single)
  async getProject(userId: string, projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId }
    });
    
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    
    // CRITICAL: Verify ownership
    if (project.userId !== userId) {
      throw new ForbiddenException('Not your project');
    }
    
    return project;
  }
  
  // UPDATE
  async updateProject(userId: string, projectId: string, dto: UpdateProjectDto) {
    // First get project (also verifies ownership)
    await this.getProject(userId, projectId);
    
    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        name: dto.name,
        description: dto.description,
        color: dto.color
      }
    });
  }
  
  // DELETE (soft)
  async deleteProject(userId: string, projectId: string) {
    await this.getProject(userId, projectId);
    
    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        status: 'ARCHIVED',
        archivedAt: new Date()
      }
    });
  }
}
```

**Patterns:**
- Every method takes `userId` parameter
- Every method verifies ownership before allowing access
- Soft delete sets `archivedAt` timestamp
- Throws appropriate exceptions (404, 403, 409)

### project.controller.ts
```typescript
@Controller('projects')
export class ProjectController {
  constructor(private projectService: ProjectService) {}
  
  @Post()
  @UseGuards(JwtGuard)
  async create(@Req() req, @Body() dto: CreateProjectDto) {
    return this.projectService.createProject(req.user.id, dto);
  }
  
  @Get()
  @UseGuards(JwtGuard)
  async findAll(@Req() req) {
    return this.projectService.listProjects(req.user.id);
  }
  
  @Get(':id')
  @UseGuards(JwtGuard)
  async findOne(@Req() req, @Param('id') id: string) {
    return this.projectService.getProject(req.user.id, id);
  }
  
  @Patch(':id')
  @UseGuards(JwtGuard)
  async update(@Req() req, @Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectService.updateProject(req.user.id, id, dto);
  }
  
  @Delete(':id')
  @UseGuards(JwtGuard)
  async remove(@Req() req, @Param('id') id: string) {
    return this.projectService.deleteProject(req.user.id, id);
  }
}
```

**Pattern:** Extract `userId` from JWT, pass to service

### DTOs (Data Transfer Objects)
```typescript
// create-project.dto.ts
export class CreateProjectDto {
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @Matches(/^#[0-9A-Fa-f]{6}$/)
  color?: string;  // Hex color like #FF5733
}

// update-project.dto.ts
export class UpdateProjectDto extends PartialType(CreateProjectDto) {}
```

**Purpose:** Validate input before service sees it

---

## Module 4: Task Module (Most Complex)

**Purpose:** Task management with workflow validation

### task.service.ts

```typescript
@Injectable()
export class TaskService {
  constructor(private prisma: PrismaService) {}
  
  async createTask(userId: string, dto: CreateTaskDto) {
    // 1. Verify project belongs to user
    const project = await this.prisma.project.findUnique({
      where: { id: dto.projectId }
    });
    
    if (!project || project.userId !== userId) {
      throw new ForbiddenException('Project not found or not yours');
    }
    
    // 2. Create task
    return this.prisma.task.create({
      data: {
        userId,
        projectId: dto.projectId,
        title: dto.title,
        priority: dto.priority || 'MEDIUM',
        status: 'PENDING',  // ← Always start as PENDING
        dueDate: dto.dueDate
      }
    });
  }
  
  async listTasks(userId: string) {
    // Return user's active (non-deleted) tasks
    return this.prisma.task.findMany({
      where: {
        userId,
        deletedAt: null  // ← Exclude soft-deleted
      },
      orderBy: { createdAt: 'desc' },
      take: 50  // ← Pagination
    });
  }
  
  async getTask(userId: string, taskId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId }
    });
    
    if (!task || task.deletedAt) {
      throw new NotFoundException('Task not found');
    }
    
    if (task.userId !== userId) {
      throw new ForbiddenException('Not your task');
    }
    
    return task;
  }
  
  // CRITICAL: Update with status validation
  async updateTask(userId: string, taskId: string, dto: UpdateTaskDto) {
    const task = await this.getTask(userId, taskId);
    
    // If status being updated, validate transition
    if (dto.status) {
      if (!this.isValidStatusTransition(task.status, dto.status)) {
        throw new ConflictException(
          `Cannot transition from ${task.status} to ${dto.status}`
        );
      }
    }
    
    return this.prisma.task.update({
      where: { id: taskId },
      data: {
        title: dto.title,
        priority: dto.priority,
        dueDate: dto.dueDate,
        status: dto.status,
        completedAt: dto.status === 'COMPLETED' ? new Date() : null
      }
    });
  }
  
  async deleteTask(userId: string, taskId: string) {
    await this.getTask(userId, taskId);
    
    return this.prisma.task.update({
      where: { id: taskId },
      data: { deletedAt: new Date() }
    });
  }
  
  // CRITICAL: Validate status transitions
  private isValidStatusTransition(from: string, to: string): boolean {
    const validTransitions: Record<string, string[]> = {
      'PENDING': ['IN_PROGRESS'],
      'IN_PROGRESS': ['COMPLETED', 'PENDING'],
      'COMPLETED': ['IN_PROGRESS']
    };
    
    return validTransitions[from]?.includes(to) ?? false;
  }
}
```

**Key patterns:**
- Ownership check on every operation
- Status transition validation
- Soft delete (set `deletedAt`)
- Pagination (limit 50 results)
- Meaningful error messages

### task.controller.ts
```typescript
@Controller('tasks')
export class TaskController {
  constructor(private taskService: TaskService) {}
  
  @Post()
  @UseGuards(JwtGuard)
  async create(@Req() req, @Body() dto: CreateTaskDto) {
    return this.taskService.createTask(req.user.id, dto);
  }
  
  @Get()
  @UseGuards(JwtGuard)
  async findAll(@Req() req) {
    return this.taskService.listTasks(req.user.id);
  }
  
  @Get(':id')
  @UseGuards(JwtGuard)
  async findOne(@Req() req, @Param('id') id: string) {
    return this.taskService.getTask(req.user.id, id);
  }
  
  @Patch(':id')
  @UseGuards(JwtGuard)
  async update(@Req() req, @Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.taskService.updateTask(req.user.id, id, dto);
  }
  
  @Delete(':id')
  @UseGuards(JwtGuard)
  async remove(@Req() req, @Param('id') id: string) {
    return this.taskService.deleteTask(req.user.id, id);
  }
}
```

---

## Module 5: Notification Module

**Purpose:** Real-time notifications via WebSocket

**Files:** `apps/backend/src/notification/`

### notification.gateway.ts (CRITICAL)

```typescript
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }
})
@Injectable()
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect {
  
  // Track user's socket connections
  // userId → Set of socket IDs (user can have multiple tabs/devices)
  private userSockets = new Map<string, Set<string>>();
  
  @WebSocketServer()
  server: Server;
  
  // User subscribes when browser connects
  @SubscribeMessage('authenticate')
  handleAuthenticate(client: Socket, userId: string) {
    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, new Set());
    }
    
    this.userSockets.get(userId).add(client.id);
    console.log(`User ${userId} connected (socket: ${client.id})`);
  }
  
  // User unsubscribes when browser disconnects
  handleDisconnect(client: Socket) {
    // Find which user owned this socket and remove it
    for (const [userId, socketIds] of this.userSockets) {
      if (socketIds.has(client.id)) {
        socketIds.delete(client.id);
        if (socketIds.size === 0) {
          this.userSockets.delete(userId);
        }
        break;
      }
    }
  }
  
  // CRITICAL: Emit to user's sockets only (no cross-user data)
  emitNotificationToUser(userId: string, notification: Notification) {
    const userSocketIds = this.userSockets.get(userId);
    
    if (userSocketIds) {
      // Send to ALL this user's open tabs/devices
      userSocketIds.forEach(socketId => {
        this.server.to(socketId).emit('notification', notification);
      });
    }
  }
}
```

**Key concepts:**
- Per-user rooms: each user's sockets in a Set
- emit() sends to specific socket
- No cross-user data possible (user A can't receive user B's notifications)

### notification.service.ts

```typescript
@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    private notificationGateway: NotificationGateway
  ) {
    // Every 60 seconds, check for overdue tasks
    setInterval(() => this.checkOverdueTasks(), 60 * 1000);
  }
  
  // Periodic check: create notifications for overdue tasks
  private async checkOverdueTasks() {
    const now = new Date();
    
    const overdueTasks = await this.prisma.task.findMany({
      where: {
        status: { in: ['PENDING', 'IN_PROGRESS'] },
        dueDate: { lte: now },
        deletedAt: null
      }
    });
    
    for (const task of overdueTasks) {
      await this.createNotification({
        userId: task.userId,
        type: 'TASK_OVERDUE',
        taskId: task.id
      });
    }
  }
  
  // Create notification and broadcast
  async createNotification(data: any) {
    const notification = await this.prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        taskId: data.taskId,
        status: 'UNREAD'
      }
    });
    
    // Emit to user's WebSocket connections
    this.notificationGateway.emitNotificationToUser(
      data.userId,
      notification
    );
    
    return notification;
  }
  
  async markAsRead(userId: string, notificationId: string) {
    return this.prisma.notification.update({
      where: { id: notificationId },
      data: { status: 'READ', readAt: new Date() }
    });
  }
}
```

---

## Module 6: Search Module

**Purpose:** Full-text search and filtering

### task-search.service.ts

```typescript
@Injectable()
export class TaskSearchService {
  constructor(private prisma: PrismaService) {}
  
  async searchTasks(userId: string, query: string) {
    // Full-text search on title and description
    return this.prisma.task.findMany({
      where: {
        userId,  // ← Multi-tenancy
        deletedAt: null,  // ← Exclude deleted
        OR: [
          { title: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } }
        ]
      },
      orderBy: { createdAt: 'desc' },
      take: 50  // ← Pagination
    });
  }
  
  async filterTasks(userId: string, filters: FilterDto) {
    return this.prisma.task.findMany({
      where: {
        userId,
        deletedAt: null,
        ...(filters.status && { status: filters.status }),
        ...(filters.priority && { priority: filters.priority })
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}
```

---

## app.module.ts (Root Module)

**File:** `apps/backend/src/app.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { ProjectModule } from './project/project.module';
import { TaskModule } from './task/task.module';
import { NotificationModule } from './notification/notification.module';
import { SearchModule } from './search/search.module';

@Module({
  imports: [
    DatabaseModule,     // Provides PrismaService
    AuthModule,         // Provides JwtGuard
    ProjectModule,      // Project endpoints
    TaskModule,         // Task endpoints
    NotificationModule, // WebSocket notifications
    SearchModule        // Search endpoints
  ]
})
export class AppModule {}
```

**Purpose:** Imports all feature modules

---

## main.ts (Entry Point)

**File:** `apps/backend/src/main.ts` (CRITICAL)

```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // CORS setup (allow frontend to call backend)
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  });
  
  // Global API prefix
  app.setGlobalPrefix('api');
  
  // Start server
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log(`Server running on http://localhost:${port}`);
}

bootstrap();
```

---

## Testing Pattern

Each service has a `.spec.ts` file

**Example:** `task.service.spec.ts`

```typescript
describe('TaskService', () => {
  let service: TaskService;
  let prisma: PrismaService;

  beforeEach(() => {
    // Mock PrismaService
    prisma = {
      task: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn()
      }
    } as any;

    service = new TaskService(prisma);
  });

  it('should create task successfully', async () => {
    const userId = 'user-123';
    const dto = { title: 'Test', projectId: 'proj-1' };

    prisma.project.findUnique.mockResolvedValue({
      id: 'proj-1',
      userId: 'user-123'  // Same user
    });

    prisma.task.create.mockResolvedValue({
      id: 'task-1',
      ...dto,
      userId,
      status: 'PENDING'
    });

    const result = await service.createTask(userId, dto);

    expect(result.status).toBe('PENDING');
  });

  it('should reject if project not owned by user', async () => {
    const userId = 'user-123';
    const dto = { title: 'Test', projectId: 'proj-1' };

    prisma.project.findUnique.mockResolvedValue({
      id: 'proj-1',
      userId: 'different-user'  // Different user!
    });

    await expect(service.createTask(userId, dto)).rejects.toThrow(
      ForbiddenException
    );
  });
});
```

**Pattern:**
- Mock PrismaService
- Test happy path
- Test error cases (ownership, validation)

---

## Adding a New Feature

**Example: Add task archival (separate from delete)**

1. **Update schema** (`apps/backend/prisma/schema.prisma`)
```prisma
model Task {
  ...
  archivedAt DateTime?
}
```

2. **Run migration**
```bash
cd apps/backend
npx prisma migrate dev --name add_archive
```

3. **Add service method** (`apps/backend/src/task/task.service.ts`)
```typescript
async archiveTask(userId: string, taskId: string) {
  await this.getTask(userId, taskId);  // Verify ownership
  
  return this.prisma.task.update({
    where: { id: taskId },
    data: { archivedAt: new Date() }
  });
}
```

4. **Add controller endpoint** (`apps/backend/src/task/task.controller.ts`)
```typescript
@Post(':id/archive')
@UseGuards(JwtGuard)
async archive(@Req() req, @Param('id') id: string) {
  return this.taskService.archiveTask(req.user.id, id);
}
```

5. **Add tests** (`apps/backend/src/task/task.service.spec.ts`)
```typescript
it('should archive task', async () => {
  // ...
});
```

6. **Update listTasks to exclude archived**
```typescript
async listTasks(userId: string) {
  return this.prisma.task.findMany({
    where: {
      userId,
      deletedAt: null,
      archivedAt: null  // ← Also exclude archived
    }
  });
}
```

---

## Common Patterns

### Pattern 1: Ownership Verification
```typescript
if (resource.userId !== authenticatedUserId) {
  throw new ForbiddenException('Not your resource');
}
```

### Pattern 2: Soft Delete
```typescript
await prisma.resource.update({
  where: { id },
  data: { deletedAt: new Date() }
});
```

### Pattern 3: Exclude Deleted Records
```typescript
await prisma.resource.findMany({
  where: { deletedAt: null }
});
```

### Pattern 4: Validation Error
```typescript
if (condition) {
  throw new ConflictException('Human readable message');
}
```

---

## Next Steps

- **06_FRONTEND_WALKTHROUGH.md** — Frontend code
- **07_DATABASE_GUIDE.md** — Database schema and migrations
- **08_TESTING_GUIDE.md** — How to write and run tests
