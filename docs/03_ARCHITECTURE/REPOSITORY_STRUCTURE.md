# Repository Structure - INI ToDoManager V2

## Overview

This document describes the organizational structure of the INI ToDoManager V2 repository, designed for a scalable monorepo architecture using pnpm workspaces.

## Directory Hierarchy

```
INI_ToDoManager_V2/
│
├── apps/                          # Application packages
│   ├── backend/                   # Backend API service
│   │   ├── src/                   # Source code
│   │   ├── test/                  # Test files
│   │   ├── prisma/                # Database schemas and migrations
│   │   ├── package.json
│   │   └── [build config files]
│   │
│   └── frontend/                  # Frontend web application
│       ├── app/                   # Application entry points and layouts
│       ├── components/            # Reusable React components
│       ├── hooks/                 # Custom React hooks
│       ├── lib/                   # Utility functions and helpers
│       ├── public/                # Static assets
│       ├── package.json
│       └── [build config files]
│
├── packages/                      # Shared packages
│   └── shared/                    # Shared utilities, types, and constants
│       ├── src/                   # Source code
│       ├── package.json
│       └── [build config files]
│
├── docs/                          # Project documentation
│   ├── 00_PLANNING/               # Project planning documents
│   │   └── PROJECT_CHARTER.md
│   ├── 01_SPECIFICATIONS/         # Functional and technical specifications
│   ├── 02_PHASES/                 # Phase-specific documentation
│   ├── 03_ARCHITECTURE/           # Architecture and design documents
│   │   └── REPOSITORY_STRUCTURE.md
│   ├── 04_QUALITY/                # Quality assurance and testing docs
│   ├── 05_OPERATIONS/             # Operations and deployment docs
│   ├── 06_DELIVERY/               # Delivery and release docs
│   └── 07_PRESENTATION_PACKAGE/   # Presentation materials
│
├── package.json                   # Root workspace configuration
├── pnpm-workspace.yaml            # pnpm workspace definition
├── .gitignore                     # Git ignore rules
├── .prettierrc                    # Code formatting configuration
├── README.md                      # Project readme
└── CLAUDE.md                      # Repository rules and guidelines
```

## Key Directories

### /apps/backend
Backend API service for the ToDoManager application.

- **src/**: Main source code
- **test/**: Test files and test fixtures
- **prisma/**: Prisma ORM configuration, schema definitions, and migrations

### /apps/frontend
Frontend web application using React or similar framework.

- **app/**: Page components and layouts
- **components/**: Reusable UI components
- **hooks/**: Custom React hooks
- **lib/**: Utility functions and helper modules
- **public/**: Static files (images, fonts, etc.)

### /packages/shared
Shared code used by both backend and frontend.

- **src/**: Shared types, interfaces, constants, and utility functions

### /docs
Organized documentation following a 7-phase structure.

Each phase directory contains relevant documentation for that stage of development.

## Workspace Configuration

### pnpm-workspace.yaml
Defines the workspace structure:
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

### Root package.json
Workspace-level package.json defines:
- Workspace metadata
- Root-level scripts: `install`, `build`, `test`, `dev`
- All commands run recursively across all packages

## File Naming Conventions

- **Configuration files**: lowercase with hyphens (e.g., `.prettierrc`)
- **Source files**: camelCase (JavaScript) or snake_case (schema files)
- **Documentation**: UPPER_SNAKE_CASE.md

## Build and Distribution

- **Compiled output**: Each package outputs to `dist/` or `build/`
- **Type definitions**: Generated TypeScript definitions included in distribution
- **Source maps**: Included for debugging in development

## Scope Restrictions

Per CLAUDE.md:
- Claude may only modify files inside `INI_ToDoManager_V2/`
- No modifications to parent directories (`../`, `../../`, other repos)

## Monorepo Benefits

1. **Shared Dependencies**: Single node_modules directory reduces disk space
2. **Consistent Tooling**: Unified build, test, and formatting configuration
3. **Type Safety**: Shared types across frontend and backend
4. **Atomic Changes**: Single commit for coordinated changes across packages
5. **Code Reuse**: Shared utilities in `packages/shared`

## Next Steps

As development progresses, each workspace will contain language-specific configuration files (tsconfig.json, vitest.config.ts, etc.) appropriate to its role.
