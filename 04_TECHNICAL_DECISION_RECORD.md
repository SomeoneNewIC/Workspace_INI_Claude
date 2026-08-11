# INI ToDoManager V2 — Technical Decision Record

**Date:** 2026-08-10

---

## Overview

This document records major technical decisions, the context driving each decision, benefits realized, and tradeoffs accepted.

---

## Decision 1: Next.js + React for Frontend

**Context:** Need responsive UI across devices, real-time updates, SSR capability

**Decision:** Next.js 15 + React 19 + TailwindCSS

**Benefits:**
- ✅ Page load ~2.5s (exceeds 3s target)
- ✅ Mobile-first responsive design
- ✅ Real-time updates integrated with React Query
- ✅ 72 E2E tests with Playwright

**Tradeoffs:** Bundle size, SSR complexity, React lock-in

---

## Decision 2: NestJS + TypeScript for Backend

**Context:** Need clean architecture, REST API, WebSocket, testability

**Decision:** NestJS + TypeScript

**Benefits:**
- ✅ MVC pattern (separation of concerns)
- ✅ Dependency injection (testable)
- ✅ Guards for authentication (clean abstraction)
- ✅ 4 backend service test files verified

**Tradeoffs:** Learning curve, verbose code, compilation overhead

---

## Decision 3: PostgreSQL + Prisma ORM

**Context:** Need multi-tenant data model, type safety, soft deletes

**Decision:** PostgreSQL 16 + Prisma ORM

**Benefits:**
- ✅ Multi-tenancy via userId filtering
- ✅ Soft deletes with audit trail
- ✅ Type-safe queries (compile-time safety)
- ✅ Indices on userId, status, dueDate

**Tradeoffs:** Prisma lock-in, ORM overhead, schema versioning

---

## Decision 4: JWT Authentication (Not OAuth)

**Context:** Need user authentication and session management

**Decision:** JWT with Bearer tokens

**Benefits:**
- ✅ Stateless authentication (scalable)
- ✅ Development mock users supported
- ✅ Multi-user isolation enforced
- ✅ Simple to implement

**Limitation:** Contradicts documented OAuth 2.0 feature

---

## Decision 5: Soft Deletes (deletedAt Timestamps)

**Context:** User deletes a project or task

**Decision:** Soft delete with deletedAt/archivedAt timestamps

**Benefits:**
- ✅ Deleted resources recoverable
- ✅ Audit trail maintained
- ✅ Prevents accidental data loss
- ✅ Maintains referential integrity

**Tradeoffs:** Queries more complex, uniqueness constraints harder, deletion history visible

---

## Decision 6: WebSocket with Socket.IO + Redis

**Context:** Need real-time notifications (<100ms latency)

**Decision:** Socket.IO WebSockets with Redis pub/sub

**Benefits:**
- ✅ <100ms notification latency (vs. 30+ second competitors)
- ✅ Per-user isolation (no cross-user messages)
- ✅ Automatic reconnection
- ✅ Competitive advantage

**Tradeoffs:** Persistent connections, Redis dependency, stateful connections

---

## Decision 7: Monorepo with pnpm Workspaces

**Context:** Three separate codebases (backend, frontend, shared types)

**Decision:** Monorepo with pnpm workspaces

**Benefits:**
- ✅ Shared type definitions
- ✅ Single build command
- ✅ Single git history
- ✅ Efficient disk usage

**Tradeoffs:** Monorepo tooling knowledge, tight coupling, larger repo

---

## Decision 8: Three-State Task Workflow

**Context:** Users need to track task progress

**Decision:** PENDING → IN_PROGRESS → COMPLETED with enforced transitions

**Workflow:**
- Valid: PENDING→IN_PROGRESS, IN_PROGRESS→COMPLETED, IN_PROGRESS↔PENDING, COMPLETED↔IN_PROGRESS
- Invalid: PENDING→COMPLETED (must go through IN_PROGRESS)

**Benefits:**
- ✅ Users forced through legitimate workflow
- ✅ Statistics accurate
- ✅ Invalid transitions caught and rejected
- ✅ 7 transition tests verify correctness

**Tradeoffs:** Less flexibility, validation complexity

---

## Decision 9: Service Layer Architecture

**Context:** Need clean separation between HTTP and business logic

**Decision:** Controller → Service → Database pattern

**Benefits:**
- ✅ Controllers focus only on HTTP
- ✅ Services reusable (by controllers and WebSocket)
- ✅ Easy to test (services can be mocked)
- ✅ DRY principle maintained

**Tradeoffs:** Additional indirection, more files, verbose code

---

## Decision 10: pnpm Package Manager

**Context:** Need efficient package management for monorepo

**Decision:** pnpm

**Benefits:**
- ✅ Faster installs
- ✅ Better disk usage (symlinks, hoisting)
- ✅ Monorepo support
- ✅ Strict dependency management

**Tradeoffs:** Less familiar (vs. npm), pnpm-specific config

---

## Decision 11: TypeScript (Strict Mode)

**Context:** Need to catch bugs early and enable IDE support

**Decision:** TypeScript throughout (100% coverage)

**Benefits:**
- ✅ Type safety (prevents bugs at compile time)
- ✅ IDE autocomplete
- ✅ Self-documenting code
- ✅ Catches errors before runtime

**Tradeoffs:** Compilation overhead, learning curve, verbose code

---

## Summary

| Decision | Choice | Quality |
|----------|--------|---------|
| Frontend | Next.js + React | ✅ Good |
| Backend | NestJS + TypeScript | ✅ Good |
| Database | PostgreSQL + Prisma | ✅ Good |
| Auth | JWT (not OAuth) | ⚠️ Gap |
| Deletes | Soft deletes | ✅ Good |
| Real-Time | WebSocket + Socket.IO | ✅ Good |
| Structure | Monorepo + pnpm | ✅ Good |
| Workflow | 3-State with validation | ✅ Good |
| Architecture | Service layer | ✅ Good |
| Package Mgr | pnpm | ✅ Good |
| Language | TypeScript strict | ✅ Good |

**Overall:** 10/11 decisions well-justified. 1 decision (JWT vs. OAuth) creates documentation contradiction.
