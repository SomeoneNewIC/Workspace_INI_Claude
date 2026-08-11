# 2. Repository Map — File Organization & Purpose

**For:** Understanding where everything is  
**Time to Read:** 10 minutes

---

## Root Directory

```
INI_ToDoManager_V2/
├── .git/                           # Git repository (root only — NEVER create .git elsewhere)
├── pnpm-workspace.yaml             # Monorepo configuration
├── package.json                    # Root dependencies
├── tsconfig.json                   # TypeScript configuration
├── docker-compose.yml              # Local dev environment (PostgreSQL, Redis)
├── .env.example                    # Environment variable template
├── README.md                        # Quick start guide
├── CLAUDE.md                        # Repository rules (CRITICAL — read this!)
│
├── apps/                           # Application packages
├── packages/                       # Shared packages
├── docs/                           # Documentation
└── .claude/                        # Claude Code settings (local only)
```

---

## Backend: `apps/backend/`

**Purpose:** NestJS API server (port 3001)

### Directory Structure

```
apps/backend/
├── src/
│   ├── auth/                       # Authentication (JWT)
│   │   ├── jwt.guard.ts            # ⭐ JWT verification (CRITICAL)
│   │   ├── jwt.strategy.ts         # Token extraction
│   │   └── auth.module.ts          # Auth module definition
│   │
│   ├── project/                    # Project management
│   │   ├── project.service.ts      # Business logic (CRUD)
│   │   ├── project.controller.ts   # HTTP endpoints (POST, GET, PATCH, DELETE)
│   │   ├── project.service.spec.ts # Unit tests
│   │   ├── dto/                    # Data transfer objects (input validation)
│   │   │   ├── create-project.dto.ts
│   │   │   ├── update-project.dto.ts
│   │   │   └── project-response.dto.ts
│   │   └── project.module.ts
│   │
│   ├── task/                       # Task management (MOST COMPLEX)
│   │   ├── task.service.ts         # ⭐ Task CRUD + workflow validation (CRITICAL)
│   │   ├── task.controller.ts      # HTTP endpoints
│   │   ├── task.service.spec.ts    # Unit tests
│   │   ├── dto/
│   │   │   ├── create-task.dto.ts
│   │   │   ├── update-task.dto.ts
│   │   │   └── task-response.dto.ts
│   │   └── task.module.ts
│   │
│   ├── notification/               # Real-time notifications
│   │   ├── notification.gateway.ts # ⭐ WebSocket server (CRITICAL)
│   │   ├── notification.service.ts # Notification CRUD
│   │   ├── notification.service.spec.ts
│   │   ├── dto/
│   │   │   └── notification-response.dto.ts
│   │   └── notification.module.ts
│   │
│   ├── search/                     # Search & filtering
│   │   ├── task-search.service.ts  # Full-text search logic
│   │   ├── task-search.service.spec.ts
│   │   ├── search.controller.ts    # /api/search endpoints
│   │   └── search.module.ts
│   │
│   ├── database/                   # Prisma integration
│   │   └── database.module.ts      # Provides PrismaService
│   │
│   ├── app.module.ts               # ⭐ Root module (imports all modules) (CRITICAL)
│   ├── main.ts                     # ⭐ Entry point (port, CORS config) (CRITICAL)
│   └── common/
│       ├── filters/
│       │   └── exception.filter.ts # Error handling
│       ├── interceptors/           # Cross-cutting concerns
│       └── guards/                 # Additional guards (if any)
│
├── prisma/                         # Database
│   ├── schema.prisma               # ⭐ Database schema (CRITICAL — defines all tables)
│   ├── migrations/                 # Schema version history
│   │   ├── migration_lock.toml
│   │   └── [timestamp]_*           # Each migration is a schema change
│   └── seed.ts                     # (Optional) Initial data script
│
├── test/                           # E2E tests (if separate from spec.ts)
│   └── app.e2e-spec.ts
│
├── package.json                    # Backend dependencies
├── tsconfig.json                   # TypeScript config for backend
├── jest.config.js                  # Test configuration
└── .env.example                    # Example environment variables

```

### Critical Backend Files (Start Here)

| File | Why Critical | What to Know |
|------|-------------|-------------|
| `src/main.ts` | Entry point | Port 3001, CORS setup, global prefix `/api` |
| `src/app.module.ts` | Root module | Imports all feature modules |
| `src/auth/jwt.guard.ts` | Authentication | Every protected endpoint goes through here |
| `src/task/task.service.ts` | Core business logic | Status workflow, multi-tenancy enforcement |
| `src/notification/notification.gateway.ts` | Real-time | WebSocket per-user isolation |
| `prisma/schema.prisma` | Database schema | All tables, fields, indices defined here |

### Backend API Endpoints

```
POST   /api/projects              # Create project
GET    /api/projects              # List user's projects
GET    /api/projects/:id          # Get one project
PATCH  /api/projects/:id          # Update project
DELETE /api/projects/:id          # Delete (soft) project

POST   /api/tasks                 # Create task
GET    /api/tasks                 # List user's tasks
GET    /api/tasks/:id             # Get one task
PATCH  /api/tasks/:id             # Update task/status
DELETE /api/tasks/:id             # Delete (soft) task

GET    /api/search/tasks?q=...    # Full-text search
GET    /api/search/filter         # Filter by status/priority

GET    /api/notifications         # List notifications
PATCH  /api/notifications/:id     # Mark as read
DELETE /api/notifications/:id     # Delete notification
```

---

## Frontend: `apps/frontend/`

**Purpose:** Next.js React UI (port 3000)

### Directory Structure

```
apps/frontend/
├── src/
│   ├── components/                 # Reusable React components
│   │   ├── ProjectForm.tsx         # Create/edit project form
│   │   ├── TaskForm.tsx            # Create/edit task form
│   │   ├── TaskList.tsx            # Display tasks
│   │   ├── ProjectList.tsx         # Display projects
│   │   ├── Navbar.tsx              # Navigation header
│   │   └── Sidebar.tsx             # Sidebar navigation
│   │
│   ├── pages/                      # Next.js routes (auto-routing)
│   │   ├── index.tsx               # Home page (/)
│   │   ├── dashboard.tsx           # Dashboard (/dashboard)
│   │   ├── projects/
│   │   │   ├── index.tsx           # Projects list (/projects)
│   │   │   └── [id].tsx            # Project detail (/projects/:id)
│   │   ├── tasks/
│   │   │   ├── index.tsx           # Tasks list (/tasks)
│   │   │   └── [id].tsx            # Task detail (/tasks/:id)
│   │   └── _app.tsx                # Root component wrapper
│   │
│   ├── hooks/                      # Custom React hooks
│   │   ├── useProjects.ts          # Fetch/manage projects
│   │   ├── useTasks.ts             # Fetch/manage tasks
│   │   ├── useNotifications.ts     # WebSocket notifications
│   │   └── useAuth.ts              # Authentication state
│   │
│   ├── services/                   # API client
│   │   ├── api.ts                  # HTTP client (axios/fetch)
│   │   ├── projectApi.ts           # Project API calls
│   │   ├── taskApi.ts              # Task API calls
│   │   ├── searchApi.ts            # Search API calls
│   │   └── notificationApi.ts      # Notification API calls
│   │
│   ├── context/                    # React Context (global state)
│   │   ├── AuthContext.tsx         # User authentication state
│   │   └── NotificationContext.tsx # Notification state
│   │
│   ├── styles/                     # TailwindCSS configuration
│   │   └── globals.css             # Global styles
│   │
│   └── types.ts                    # TypeScript types (local to frontend)
│
├── public/                         # Static assets
│   ├── favicon.ico
│   └── logo.png
│
├── package.json                    # Frontend dependencies
├── tsconfig.json                   # TypeScript config for frontend
├── next.config.js                  # Next.js configuration
└── tailwind.config.js              # TailwindCSS configuration
```

### Critical Frontend Files

| File | Why Critical |
|------|-------------|
| `src/pages/_app.tsx` | Root component, global providers |
| `src/pages/dashboard.tsx` | Main user interface |
| `src/services/api.ts` | HTTP communication with backend |
| `src/hooks/useAuth.ts` | Authentication state management |
| `src/hooks/useNotifications.ts` | WebSocket subscription |

---

## Shared Package: `packages/shared/`

**Purpose:** TypeScript types shared between frontend and backend

```
packages/shared/
├── src/
│   ├── types.ts                    # ⭐ Shared interfaces (CRITICAL)
│   │   # Examples:
│   │   # - Project, Task, Notification types
│   │   # - CreateProjectDto, UpdateTaskDto
│   │   # - API response types
│   │
│   └── constants.ts                # Shared constants
│       # Examples:
│       # - Task status enums: "PENDING", "IN_PROGRESS", "COMPLETED"
│       # - Task priority: "HIGH", "MEDIUM", "LOW"
│
├── package.json
└── tsconfig.json
```

**Why shared package?**
- Frontend and backend use same TypeScript types
- Prevents mismatches (frontend sends string, backend expects number)
- Single source of truth for data structures

---

## Database: `apps/backend/prisma/`

**Purpose:** Database schema and migrations

```
apps/backend/prisma/
├── schema.prisma                   # ⭐ CRITICAL — Read this carefully
│                                    # Defines User, Project, Task, Notification tables
│
└── migrations/
    ├── migration_lock.toml
    ├── 20240101000000_init/        # Initial schema
    │   └── migration.sql
    ├── 20240101000001_add_field/   # Later changes
    │   └── migration.sql
    └── ...                         # One folder per schema change
```

**What is a migration?**
- Versioned history of schema changes
- Each migration: one schema change (add field, create table, etc.)
- Applied sequentially when database initialized
- Reversible (can rollback if needed)

---

## Documentation: `docs/`

```
docs/
├── REVIEW_PACKAGE/                 # External audit documentation
│   ├── README.md
│   ├── 01_EXECUTIVE_BRIEF.md
│   ├── 02_PROJECT_STORY.md
│   ├── 03_ARCHITECTURE_REVIEW.md
│   ├── 04_TECHNICAL_DECISION_RECORD.md
│   └── 05_DELIVERED_FUNCTIONALITY.md
│
├── HANDOVER/                       # This folder! Onboarding docs
│   ├── 01_PROJECT_OVERVIEW.md      # You are here
│   ├── 02_REPOSITORY_MAP.md        # (current file)
│   ├── 03_DATA_FLOW.md
│   ├── 04_AUTHENTICATION_FLOW.md
│   ├── 05_BACKEND_WALKTHROUGH.md
│   ├── 06_FRONTEND_WALKTHROUGH.md
│   ├── 07_DATABASE_GUIDE.md
│   ├── 08_TESTING_GUIDE.md
│   ├── 09_DEPLOYMENT_GUIDE.md
│   ├── 10_DEBUGGING_GUIDE.md
│   └── 11_FAQ.md
│
└── PHASES/                         # Phase-by-phase development history
    ├── 01_FOUNDATION/
    ├── 02_DATABASE_ARCHITECTURE/
    ├── 03_AUTHENTICATION/
    ├── 04_PROJECT_MANAGEMENT/
    ├── 05_SEARCH_FILTERING/
    ├── 06_FRONTEND_DASHBOARD/
    ├── 07_WEBSOCKETS/
    ├── 08_POLISH_RESPONSIVE/
    ├── 09_TESTING/
    ├── 10_DEPLOYMENT/
    └── 11_WORKFLOW_ENHANCEMENT/
```

---

## Configuration Files

### Root Level

| File | Purpose |
|------|---------|
| `pnpm-workspace.yaml` | Monorepo configuration (which packages are in workspace) |
| `package.json` | Root dependencies (shared by all packages) |
| `tsconfig.json` | Root TypeScript config |
| `docker-compose.yml` | Local dev environment (PostgreSQL, Redis) |
| `.env.example` | Template for environment variables |
| `CLAUDE.md` | ⭐ Repository rules (CRITICAL — READ THIS) |

### Backend (`apps/backend/`)

| File | Purpose |
|------|---------|
| `package.json` | Backend-specific dependencies (NestJS, Prisma, etc.) |
| `tsconfig.json` | Backend TypeScript config (strict mode) |
| `jest.config.js` | Test runner configuration |
| `src/main.ts` | Server entry point (port, CORS, middleware) |

### Frontend (`apps/frontend/`)

| File | Purpose |
|------|---------|
| `package.json` | Frontend-specific dependencies (React, TailwindCSS, etc.) |
| `tsconfig.json` | Frontend TypeScript config |
| `next.config.js` | Next.js build configuration |
| `tailwind.config.js` | TailwindCSS customization |

---

## Environment Variables

**Location:** `.env.example` at root

**Key Variables:**

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/todomanager

# Frontend
FRONTEND_URL=http://localhost:3000

# Backend
PORT=3001
JWT_SECRET=your-secret-key-here
NODE_ENV=development

# Redis
REDIS_URL=redis://localhost:6379
```

**How to use:**
```bash
# Copy template
cp .env.example .env

# Edit .env with your local values
# Load when running: source .env
```

---

## Common Mistakes

❌ **Mistake 1: Not reading CLAUDE.md**
- CLAUDE.md contains critical repository rules
- Rules about monorepo structure, .git location, validation steps
- Must be followed before claiming work complete

❌ **Mistake 2: Creating .git in subdirectories**
```bash
# WRONG: Only root should have .git
cd apps/backend && git init

# RIGHT: One .git at repository root
# Verify: ls -la .git should exist only at root
```

❌ **Mistake 3: Modifying files outside INI_ToDoManager_V2/**
- CLAUDE.md rule: Never modify files outside this directory
- All changes must be within `INI_ToDoManager_V2/`

❌ **Mistake 4: Not understanding monorepo layout**
- `apps/backend`, `apps/frontend`, `packages/shared` are separate packages
- They share root `node_modules` via pnpm workspaces
- Each has own `package.json` and `tsconfig.json`

❌ **Mistake 5: Forgetting to check shared types**
- New API contract? Update `packages/shared/src/types.ts` first
- Frontend and backend must agree on data structure
- Mismatch = runtime errors

---

## Quick File Lookup

**"How do I understand X?"**

| I want to understand... | Read this file |
|----------------------|----------------|
| User authentication flow | `apps/backend/src/auth/jwt.guard.ts` |
| Task creation process | `apps/backend/src/task/task.service.ts` |
| Status workflow validation | `apps/backend/src/task/task.service.ts` (isValidStatusTransition method) |
| Real-time notifications | `apps/backend/src/notification/notification.gateway.ts` |
| Database schema | `apps/backend/prisma/schema.prisma` |
| Frontend data fetching | `apps/frontend/src/services/api.ts` |
| API types | `packages/shared/src/types.ts` |
| Environment setup | `docker-compose.yml` |
| Repository rules | `CLAUDE.md` |

---

## Repository Statistics

```
Total files: ~150+
TypeScript files: ~100+
Test files: 13 .spec.ts files
Backend modules: 6 (auth, project, task, notification, search, database)
Frontend pages: ~10
Shared types: 20+ interfaces
Database tables: 4 (User, Project, Task, Notification)
```

---

## Next Steps

1. **Clone the repo** (if not already done)
2. **Read CLAUDE.md** (critical rules)
3. **Read 03_DATA_FLOW.md** (how data moves)
4. **Read 04_AUTHENTICATION_FLOW.md** (user login)
5. **Read 05_BACKEND_WALKTHROUGH.md** (backend code)
6. **Read 06_FRONTEND_WALKTHROUGH.md** (frontend code)
