# Project Index & Navigation Guide

**Last Updated**: 2026-07-23  
**Project Status**: ✅ Complete (Phases 1-9)

---

## 📑 Quick Navigation

### Phase Documentation (in order)

| Phase | Title | Summary File | Review File | Status |
|-------|-------|--------------|------------|--------|
| 1 | Project Setup | [PHASE_1_SUMMARY.md](PHASE_1_SUMMARY.md) | N/A | ✅ Complete |
| 2 | Database Implementation | [PHASE_2_SUMMARY.md](PHASE_2_SUMMARY.md) | [PHASE_2_FINAL_VERIFICATION.md](PHASE_2_FINAL_VERIFICATION.md) | ✅ Complete |
| 3 | Authentication & Authorization | [PHASE_3_SUMMARY.md](PHASE_3_SUMMARY.md) | [PHASE_3_FINAL_STATUS.md](PHASE_3_FINAL_STATUS.md) | ✅ Complete |
| 4 | Backend APIs (Project/Task CRUD) | [PHASE_4_SUMMARY.md](PHASE_4_SUMMARY.md) | [PROJECT_REVIEW_PHASE_4.md](PROJECT_REVIEW_PHASE_4.md) | ✅ Complete |
| 5 | Search & Filtering | [PHASE_5_SUMMARY.md](PHASE_5_SUMMARY.md) | [TASK_REVIEW_PHASE_5.md](TASK_REVIEW_PHASE_5.md) | ✅ Complete |
| 6 | Frontend Dashboard | [PHASE_6_SUMMARY.md](PHASE_6_SUMMARY.md) | [SEARCH_FILTER_REVIEW_PHASE_6.md](SEARCH_FILTER_REVIEW_PHASE_6.md) | ✅ Complete |
| 7 | WebSocket Notifications | [PHASE_7_SUMMARY.md](PHASE_7_SUMMARY.md) | [WEBSOCKET_REVIEW_PHASE_7.md](WEBSOCKET_REVIEW_PHASE_7.md) | ✅ Complete |
| 8 | Frontend Polish & Responsive Design | [PHASE_8_SUMMARY.md](PHASE_8_SUMMARY.md) | [UI_REVIEW_PHASE_8.md](UI_REVIEW_PHASE_8.md) | ✅ Complete |
| 9 | Automated Testing Suite | [PHASE_9_SUMMARY.md](PHASE_9_SUMMARY.md) | [TEST_REVIEW_PHASE_9.md](TEST_REVIEW_PHASE_9.md) | ✅ Complete |
| 10 | Documentation | [README_PHASE_10.md](README_PHASE_10.md) | [PROJECT_INDEX.md](#phase-10-documentation-phase-10) | 🔄 In Progress |

---

## 🗂️ Documentation Organization

### Getting Started

**Start here for new developers:**
1. [README_PHASE_10.md](README_PHASE_10.md) - Complete project overview, setup, and API reference
2. [DEVELOPMENT.md](DEVELOPMENT.md) - Development guidelines and workflows
3. [SPECIFICATION_REVIEW.md](SPECIFICATION_REVIEW.md) - Comprehensive specification overview

### Specifications (Complete Product Definition)

Located in `docs/specs/`:

| Document | Purpose | Audience |
|----------|---------|----------|
| [01-product-specification.md](docs/specs/01-product-specification.md) | Product vision, goals, scope | Product managers, stakeholders |
| [02-domain-model.md](docs/specs/02-domain-model.md) | Business domain concepts | All stakeholders |
| [03-data-model.md](docs/specs/03-data-model.md) | Database schema & relationships | Developers, DBAs |
| [04-user-stories.md](docs/specs/04-user-stories.md) | User requirements & acceptance criteria | QA, product, developers |
| [05-api-contract.md](docs/specs/05-api-contract.md) | REST API endpoint specifications | Frontend & backend developers |
| [06-authentication.md](docs/specs/06-authentication.md) | OAuth flow & security | Security team, backend developers |
| [07-websocket-spec.md](docs/specs/07-websocket-spec.md) | Real-time notification protocol | Backend & frontend developers |
| [08-ui-spec.md](docs/specs/08-ui-spec.md) | UI components & responsive design | Frontend developers, designers |
| [09-test-spec.md](docs/specs/09-test-spec.md) | Test strategy & coverage targets | QA, developers |
| [10-implementation-plan.md](docs/specs/10-implementation-plan.md) | Phase-by-phase implementation roadmap | Project managers, developers |

### Phase Summaries (What Was Built)

Each phase summary details:
- What was implemented
- Code changes and locations
- Testing approach
- Known issues and resolutions

**Read in order:**
1. [PHASE_1_SUMMARY.md](PHASE_1_SUMMARY.md) - Repository structure, tooling setup
2. [PHASE_2_SUMMARY.md](PHASE_2_SUMMARY.md) - Database schema, Prisma setup
3. [PHASE_3_SUMMARY.md](PHASE_3_SUMMARY.md) - OAuth, authentication, authorization
4. [PHASE_4_SUMMARY.md](PHASE_4_SUMMARY.md) - Project/task APIs
5. [PHASE_5_SUMMARY.md](PHASE_5_SUMMARY.md) - Search and filtering
6. [PHASE_6_SUMMARY.md](PHASE_6_SUMMARY.md) - Frontend dashboard pages
7. [PHASE_7_SUMMARY.md](PHASE_7_SUMMARY.md) - WebSocket notifications
8. [PHASE_8_SUMMARY.md](PHASE_8_SUMMARY.md) - Responsive design, polish
9. [PHASE_9_SUMMARY.md](PHASE_9_SUMMARY.md) - Test suite implementation

### Review Documents (Verification & Approval)

Each review verifies the phase is production-ready:

| Phase | Review Document | Status |
|-------|-----------------|--------|
| 2 | [PHASE_2_FINAL_VERIFICATION.md](PHASE_2_FINAL_VERIFICATION.md) | ✅ PASS |
| 3 | [PHASE_3_FINAL_STATUS.md](PHASE_3_FINAL_STATUS.md) | ✅ PASS |
| 4 | [PROJECT_REVIEW_PHASE_4.md](PROJECT_REVIEW_PHASE_4.md) | ✅ PASS |
| 5 | [TASK_REVIEW_PHASE_5.md](TASK_REVIEW_PHASE_5.md) | ✅ PASS |
| 6 | [SEARCH_FILTER_REVIEW_PHASE_6.md](SEARCH_FILTER_REVIEW_PHASE_6.md) | ✅ PASS |
| 7 | [WEBSOCKET_REVIEW_PHASE_7.md](WEBSOCKET_REVIEW_PHASE_7.md) | ✅ PASS |
| 8 | [UI_REVIEW_PHASE_8.md](UI_REVIEW_PHASE_8.md) | ✅ PASS |
| 9 | [TEST_REVIEW_PHASE_9.md](TEST_REVIEW_PHASE_9.md) | ✅ PASS |

---

## 🏗️ Architecture Documents

### High-Level Architecture

- [08_HIGH_LEVEL_ARCHITECTURE.md](08_HIGH_LEVEL_ARCHITECTURE.md) - System overview and component interactions

### Database

Located in `backend/docs/`:

- [DATABASE_SCHEMA.md](backend/docs/DATABASE_SCHEMA.md) - Detailed schema documentation
- [DATABASE_SETUP.md](backend/docs/DATABASE_SETUP.md) - Setup and migration procedures

### Security

- [PHASE_3_SECURITY_AUDIT_REVIEW.md](PHASE_3_SECURITY_QA_REVIEW.md) - Security assessment
- [SECURITY_FIXES_CHECKLIST.md](SECURITY_FIXES_CHECKLIST.md) - Security checklist and fixes

---

## 👥 Stakeholder Documents

### Product Management

- [01_PRODUCT_VISION.md](01_PRODUCT_VISION.md) - Vision and goals
- [02_BUSINESS_GOALS.md](02_BUSINESS_GOALS.md) - Business objectives
- [04_FUNCTIONAL_SCOPE.md](04_FUNCTIONAL_SCOPE.md) - Feature scope
- [09_DEVELOPMENT_MILESTONES.md](09_DEVELOPMENT_MILESTONES.md) - Timeline and milestones

### Technical Leadership

- [03_ACTORS.md](03_ACTORS.md) - User personas and roles
- [05_NON_FUNCTIONAL_REQUIREMENTS.md](05_NON_FUNCTIONAL_REQUIREMENTS.md) - Performance, scalability
- [07_RISKS.md](07_RISKS.md) - Risk assessment and mitigation
- [08_HIGH_LEVEL_ARCHITECTURE.md](08_HIGH_LEVEL_ARCHITECTURE.md) - System design

---

## 📂 Source Code Reference

### Backend Structure

```
apps/backend/src/
├── auth/                      # OAuth & authentication
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   ├── auth.module.ts
│   ├── dto/
│   │   ├── oauth-callback.dto.ts
│   │   ├── oauth-user-info.dto.ts
│   │   └── auth-response.dto.ts
│   └── auth.service.spec.ts   # Unit tests
│
├── project/                   # Project management
│   ├── project.controller.ts
│   ├── project.service.ts
│   ├── project.module.ts
│   ├── dto/
│   │   ├── create-project.dto.ts
│   │   ├── update-project.dto.ts
│   │   └── project-response.dto.ts
│   └── project.service.spec.ts
│
├── task/                      # Task management
│   ├── task.controller.ts
│   ├── task.service.ts
│   ├── task.module.ts
│   ├── task-search.service.ts
│   ├── dto/
│   │   ├── create-task.dto.ts
│   │   ├── update-task.dto.ts
│   │   ├── task-response.dto.ts
│   │   └── task-query.dto.ts
│   ├── task.service.spec.ts
│   └── task-search.service.spec.ts
│
├── notification/              # WebSocket notifications
│   ├── notification.gateway.ts
│   ├── notification.service.ts
│   ├── notification.module.ts
│   ├── dto/
│   │   └── notification-message.dto.ts
│   └── notification.service.spec.ts
│
├── prisma/                    # Database
│   └── prisma.service.ts
│
├── health/                    # Health checks
│   ├── health.controller.ts
│   ├── health.service.ts
│   └── health.module.ts
│
├── test/                      # Integration & E2E tests
│   ├── auth.spec.ts
│   ├── project.spec.ts
│   ├── task.spec.ts
│   ├── authorization.spec.ts
│   └── websocket.spec.ts
│
├── app.module.ts
└── main.ts
```

### Frontend Structure

```
apps/frontend/
├── app/
│   ├── dashboard/
│   │   ├── layout.tsx         # Main dashboard layout
│   │   ├── page.tsx           # Dashboard home
│   │   ├── projects/
│   │   │   ├── page.tsx       # Projects list & create
│   │   │   └── [projectId]/
│   │   │       └── page.tsx   # Project tasks
│   │   └── tasks/
│   │       └── page.tsx       # All tasks view
│   ├── auth/
│   │   └── callback/          # OAuth callback handlers
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Landing page
│   └── ...
│
├── components/
│   ├── Sidebar.tsx
│   ├── NotificationPanel.tsx
│   └── ...
│
├── hooks/
│   ├── useWebSocket.ts
│   ├── useSearch.ts
│   └── ...
│
├── e2e/
│   └── tests.spec.ts          # Playwright E2E tests
│
├── next.config.ts
├── tailwind.config.ts
└── ...
```

### Database

```
apps/backend/prisma/
├── schema.prisma              # Data model definition
└── migrations/
    ├── 001_init/
    ├── 002_add_columns/
    └── ...
```

---

## 🧪 Testing Reference

### Test Files Location

**Backend Integration Tests** (`apps/backend/src/test/`):
- `auth.spec.ts` - Authentication (8 tests)
- `project.spec.ts` - Project CRUD (10 tests)
- `task.spec.ts` - Task CRUD (15 tests)
- `authorization.spec.ts` - Multi-user isolation (13 tests)
- `websocket.spec.ts` - Real-time notifications (12 tests)

**Backend Unit Tests**:
- `apps/backend/src/auth/auth.service.spec.ts`
- `apps/backend/src/project/project.service.spec.ts`
- `apps/backend/src/task/task.service.spec.ts`
- `apps/backend/src/task/task-search.service.spec.ts`
- `apps/backend/src/notification/notification.service.spec.ts`
- `apps/backend/src/user/user.service.spec.ts`

**Frontend E2E Tests** (`apps/frontend/e2e/`):
- `tests.spec.ts` - 72 Playwright scenarios

### Running Tests

```bash
# All tests
pnpm test

# Backend only
pnpm backend:test

# Frontend E2E only
pnpm frontend:test:e2e

# Specific test file
pnpm backend:test apps/backend/src/test/auth.spec.ts

# With coverage
pnpm backend:test --coverage

# In watch mode
pnpm backend:test --watch
```

### Test Coverage Summary

- **Total Tests**: 130+
- **Backend Coverage**: ~90% (services, controllers, gateways)
- **Frontend Coverage**: ~80% (components, pages, interactions)
- **Authorization Tests**: 13 scenarios covering multi-user isolation
- **WebSocket Tests**: 12 scenarios covering notifications
- **Security Tests**: Input validation, XSS prevention, SQL injection protection

---

## 🔍 Key Files by Feature

### Authentication

| Feature | Backend | Frontend | Tests |
|---------|---------|----------|-------|
| Google OAuth | `auth/auth.controller.ts` | `app/auth/callback/google/route.ts` | `test/auth.spec.ts` |
| GitHub OAuth | `auth/auth.controller.ts` | `app/auth/callback/github/route.ts` | `test/auth.spec.ts` |
| Session Management | `auth/auth.service.ts` | N/A | `test/auth.spec.ts` |
| Authorization | `auth/auth.module.ts` (Guard) | N/A | `test/authorization.spec.ts` |

### Projects

| Feature | Backend | Frontend | Tests |
|---------|---------|----------|-------|
| Create | `project/project.controller.ts` | `dashboard/projects/page.tsx` | `test/project.spec.ts` |
| Read | `project/project.service.ts` | `dashboard/projects/page.tsx` | `test/project.spec.ts` |
| Update | `project/project.controller.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/project.spec.ts` |
| Delete | `project/project.controller.ts` | `dashboard/projects/page.tsx` | `test/project.spec.ts` |
| List | `project/project.service.ts` | `dashboard/projects/page.tsx` | `test/project.spec.ts` |

### Tasks

| Feature | Backend | Frontend | Tests |
|---------|---------|----------|-------|
| Create | `task/task.controller.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/task.spec.ts` |
| Read | `task/task.service.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/task.spec.ts` |
| Update | `task/task.controller.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/task.spec.ts` |
| Delete | `task/task.controller.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/task.spec.ts` |
| Search | `task/task-search.service.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/task.spec.ts` |
| Filter | `task/task.controller.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/task.spec.ts` |
| Status Update | `task/task.controller.ts` | `dashboard/projects/[projectId]/page.tsx` | `test/task.spec.ts` |

### Notifications

| Feature | Backend | Frontend | Tests |
|---------|---------|----------|-------|
| WebSocket Connection | `notification/notification.gateway.ts` | `hooks/useWebSocket.ts` | `test/websocket.spec.ts` |
| Overdue Notifications | `notification/notification.service.ts` | `dashboard/layout.tsx` | `test/websocket.spec.ts` |
| Due Soon Notifications | `notification/notification.service.ts` | `dashboard/layout.tsx` | `test/websocket.spec.ts` |
| Notification Panel | N/A | `components/NotificationPanel.tsx` | `e2e/tests.spec.ts` |
| ACK/Dismiss | `notification/notification.gateway.ts` | `components/NotificationPanel.tsx` | `test/websocket.spec.ts` |

---

## 📊 Traceability Index

### User Stories → Implementation

See [TRACEABILITY_MATRIX.md](TRACEABILITY_MATRIX.md) for complete traceability mapping:
- User stories to acceptance criteria
- Acceptance criteria to test cases
- Test cases to implementation files
- Implementation to documentation

---

## 🚀 Quick Reference Commands

### Development

```bash
pnpm install              # Install dependencies
pnpm dev                  # Start all dev servers
pnpm backend:dev          # Backend only
pnpm frontend:dev         # Frontend only
pnpm docker:up            # Start Docker services
pnpm docker:down          # Stop Docker services
```

### Testing

```bash
pnpm test                 # All tests
pnpm backend:test         # Backend tests
pnpm frontend:test:e2e    # Frontend E2E
pnpm backend:test --coverage  # Coverage report
```

### Building

```bash
pnpm build                # Build all packages
pnpm backend:build        # Build backend
pnpm frontend:build       # Build frontend
```

### Database

```bash
pnpm backend:prisma:migrate  # Create migrations
pnpm backend:prisma:seed     # Seed database
pnpm backend:prisma:reset    # Reset database (dev only)
```

---

## 📞 Contact & Support

### Documentation Issues

If documentation is unclear or missing:
1. Check the phase summary for that feature
2. Review the specification document
3. Look at test files for usage examples

### Code Issues

If code isn't working:
1. Check the troubleshooting section in [README_PHASE_10.md](README_PHASE_10.md)
2. Review the phase review document for known issues
3. Check test files for expected behavior

### Architecture Questions

For architectural questions:
1. Review [08_HIGH_LEVEL_ARCHITECTURE.md](08_HIGH_LEVEL_ARCHITECTURE.md)
2. Check relevant phase summary (especially phase 3-4)
3. Review specification documents for design rationale

---

## ✅ Project Completion Status

| Phase | Feature | Status | Documentation |
|-------|---------|--------|-----------------|
| 1 | Project Setup | ✅ | [PHASE_1_SUMMARY.md](PHASE_1_SUMMARY.md) |
| 2 | Database | ✅ | [PHASE_2_SUMMARY.md](PHASE_2_SUMMARY.md) |
| 3 | Authentication & Auth | ✅ | [PHASE_3_SUMMARY.md](PHASE_3_SUMMARY.md) |
| 4 | Backend APIs | ✅ | [PHASE_4_SUMMARY.md](PHASE_4_SUMMARY.md) |
| 5 | Search & Filter | ✅ | [PHASE_5_SUMMARY.md](PHASE_5_SUMMARY.md) |
| 6 | Frontend Dashboard | ✅ | [PHASE_6_SUMMARY.md](PHASE_6_SUMMARY.md) |
| 7 | WebSocket Notifications | ✅ | [PHASE_7_SUMMARY.md](PHASE_7_SUMMARY.md) |
| 8 | Frontend Polish | ✅ | [PHASE_8_SUMMARY.md](PHASE_8_SUMMARY.md) |
| 9 | Automated Tests | ✅ | [PHASE_9_SUMMARY.md](PHASE_9_SUMMARY.md) |
| 10 | Documentation | 🔄 | [README_PHASE_10.md](README_PHASE_10.md) |

---

**Last Updated**: 2026-07-23  
**All Phases Complete & Production-Ready**

