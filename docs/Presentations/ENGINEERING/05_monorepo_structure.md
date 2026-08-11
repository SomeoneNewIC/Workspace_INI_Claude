# SLIDE 5: Monorepo Structure

## Objective
Explain why we chose monorepo, how it's organized, and how dependencies work

## Content

**Directory Structure:**

```
INI_ToDoManager_V2/           # Root repository
├── .git/                      # Single git repository (root only)
├── pnpm-workspace.yaml        # Monorepo configuration
├── package.json               # Root package (shared dependencies)
├── apps/
│   ├── backend/               # NestJS API server
│   │   ├── src/
│   │   ├── prisma/
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── frontend/              # Next.js web app
│       ├── src/
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/                # Shared TypeScript types
│       ├── src/
│       ├── package.json
│       └── tsconfig.json
└── docs/
    ├── PHASES/
    ├── HANDOVER/
    └── REVIEW_PACKAGE/
```

**Package Structure:**

| Package | Purpose | Dependencies |
|---------|---------|--------------|
| **root** | Shared deps, build config | pnpm, TypeScript, linting |
| **apps/backend** | NestJS API | NestJS, Prisma, PostgreSQL drivers |
| **apps/frontend** | Next.js UI | React, Next.js, TailwindCSS, React Query |
| **packages/shared** | Shared types | TypeScript (types only) |

**pnpm Workspace Configuration:**

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

**Build Output:**
```
dist/
├── apps/
│   ├── backend/
│   └── frontend/
└── packages/
    └── shared/
```

---

## Speaker Notes

**Why Monorepo (2 minutes):**
"We chose a monorepo structure—all code in one repository—because of shared types. The frontend and backend both use TypeScript interfaces. If we had separate repositories, keeping types in sync would be a nightmare. With monorepo, they're in one place: packages/shared. The frontend imports Task type from shared. The backend imports the same Task type. They can't diverge."

"Other benefits: synchronized releases (all packages versioned together), single git history (one commit covers all changes), single build and test pipeline (one pnpm install, one pnpm build, one pnpm test)."

**Structure (1 minute):**
"Organization is simple. apps/ holds the applications—backend and frontend. packages/ holds reusable libraries—currently just shared types. The root has workspace configuration (pnpm-workspace.yaml) that tells pnpm how to manage dependencies."

**How It Works (1 minute):**
"When you run pnpm install, it installs dependencies for all packages. When you run pnpm build, it builds backend, frontend, and shared. TypeScript path aliases let you import from shared: `import { Task } from '@ini-todomanager/shared'`. No relative paths, clean imports."

**Key Point (30 seconds):**
"One critical rule we follow: .git is only at the root. Never in subdirectories. Why? Because nested Git repositories break CI/CD, version control, and tooling. We verify this early in development."

**Transition:**
"Let me show you why this structure makes sense by looking at the benefits."

---

**Time:** 5 minutes
