# Personal To-Do Manager MVP

A simple, fast, and real-time task management application with WebSocket synchronization across devices.

**Status**: Phase 1 (Project Setup) - Ready for Phase 2  
**Technology Stack**: NestJS · Next.js · PostgreSQL · Redis · Socket.IO

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.17.0
- **pnpm** >= 8.0.0 (recommended) or npm/yarn
- **Docker** & **Docker Compose** (for local development)

### Development Setup

1. **Clone and install**:
   ```bash
   git clone <repo>
   cd INI_ToDoManager
   pnpm install
   ```

2. **Start services** (PostgreSQL + Redis):
   ```bash
   docker-compose up -d
   ```

3. **Configure environment**:
   ```bash
   cp apps/backend/.env.example apps/backend/.env.local
   cp apps/frontend/.env.example apps/frontend/.env.local
   ```

4. **Run development servers**:

   **Terminal 1 - Backend** (http://localhost:3001):
   ```bash
   pnpm backend:dev
   ```

   **Terminal 2 - Frontend** (http://localhost:3000):
   ```bash
   pnpm frontend:dev
   ```

5. **Verify setup**:
   - Health check: http://localhost:3001/health
   - Frontend: http://localhost:3000

## 📁 Project Structure

```
INI_ToDoManager/
├── apps/
│   ├── backend/       # NestJS API
│   └── frontend/      # Next.js App Router
├── shared/types/      # Shared TypeScript types
├── docs/specs/        # Specification documents
└── docker-compose.yml # Local dev services
```

## 🛠️ Available Commands

```bash
pnpm dev              # Start all dev servers
pnpm build            # Build all packages
pnpm test             # Run all tests
pnpm lint             # Lint all packages
pnpm backend:dev      # Backend development
pnpm frontend:dev     # Frontend development
pnpm docker:up        # Start Docker services
pnpm docker:down      # Stop Docker services
```

## 📚 Specifications

All specifications are in `docs/specs/` - see **SPECIFICATION_REVIEW.md** for complete overview.

## 📝 Setup Guide

See **DEVELOPMENT.md** for comprehensive setup and development guidelines.

---

**Next**: Phase 2 (Database Setup)
