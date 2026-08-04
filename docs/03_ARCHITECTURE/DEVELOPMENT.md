# Development Setup & Guidelines

## Prerequisites Installation

### macOS
```bash
# Install Homebrew if not installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js (18.17.0 or later)
brew install node@18

# Install pnpm
npm install -g pnpm

# Install Docker Desktop
brew install --cask docker
```

### Linux (Ubuntu/Debian)
```bash
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install pnpm
npm install -g pnpm

# Install Docker
sudo apt-get install -y docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker $USER
```

### Windows
1. Download and install **Node.js 18.17.0+** from https://nodejs.org/
2. Install **pnpm**: `npm install -g pnpm`
3. Download and install **Docker Desktop** from https://www.docker.com/products/docker-desktop
4. (Optional) Install **WSL 2** for better Docker performance

## Initial Setup

### 1. Clone Repository
```bash
git clone <repository-url>
cd INI_ToDoManager
```

### 2. Install Dependencies
```bash
pnpm install
```

This installs dependencies for all workspaces (backend, frontend, shared).

### 3. Setup Environment Files

#### Backend
```bash
cd apps/backend
cp .env.example .env.local
# Edit .env.local with your configuration
cd ../..
```

#### Frontend
```bash
cd apps/frontend
cp .env.example .env.local
# Edit .env.local with your configuration
cd ../..
```

**Important OAuth Configuration**:

**Google OAuth**:
1. Go to https://console.cloud.google.com/
2. Create new project
3. Enable "Google+ API"
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URIs:
   - `http://localhost:3001/auth/oauth/google/callback` (backend)
   - `http://localhost:3000/auth/callback` (frontend)
6. Copy Client ID and Secret to `.env.local` files

**GitHub OAuth**:
1. Go to https://github.com/settings/developers
2. Create new OAuth App
3. Set Authorization callback URL:
   - `http://localhost:3001/auth/oauth/github/callback` (backend)
4. Copy Client ID and Secret to `.env.local` files

### 4. Start Docker Services
```bash
docker-compose up -d
```

This starts:
- PostgreSQL (port 5432)
- Redis (port 6379)

Verify services are running:
```bash
docker-compose ps
```

### 5. Start Development Servers

**Terminal 1 - Backend**:
```bash
pnpm backend:dev
# Server runs on http://localhost:3001
# Health check: http://localhost:3001/health
```

**Terminal 2 - Frontend**:
```bash
pnpm frontend:dev
# App runs on http://localhost:3000
```

**Terminal 3 - Type checking** (optional):
```bash
pnpm type-check
# Runs in watch mode, reports TypeScript errors
```

## Development Commands

### Code Quality
```bash
# Run ESLint on all packages
pnpm lint

# Fix linting issues
pnpm lint --fix

# Format code with Prettier
pnpm format

# Type check
pnpm type-check
```

### Testing
```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Generate coverage report
pnpm test:cov

# Backend tests only
pnpm backend:test

# Frontend tests only
pnpm frontend:test

# E2E tests only
pnpm frontend:test:e2e
```

### Building
```bash
# Build all packages
pnpm build

# Build backend
pnpm backend:build

# Build frontend
pnpm frontend:build
```

## Git Workflow

### Branch Naming
```
feat/<feature-name>          # New feature
fix/<bug-name>               # Bug fix
refactor/<component-name>    # Code refactoring
docs/<doc-name>              # Documentation
chore/<task-name>            # Build, CI/CD, dependencies
test/<test-name>             # Tests only
```

### Commit Messages
Use conventional commit format:
```
feat: add user authentication
fix: resolve task filtering bug
docs: update API documentation
test: add task creation tests
```

### Pre-commit Checks
Before committing:
```bash
pnpm lint              # Check code quality
pnpm type-check        # Type validation
pnpm test              # Run tests
git add .              # Stage changes
git commit -m "..."    # Commit with message
```

## IDE Setup

### VS Code (Recommended)

**Extensions**:
1. ESLint
2. Prettier - Code formatter
3. TypeScript Vue Plugin
4. REST Client
5. Thunder Client (API testing)

**Settings** (`.vscode/settings.json`):
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "eslint.validate": ["typescript", "typescriptreact"],
  "search.exclude": {
    "**/node_modules": true,
    ".next": true,
    "dist": true
  }
}
```

### WebStorm

1. Enable "Run prettier on save" in **Settings > Tools > Prettier**
2. Enable ESLint in **Settings > Languages & Frameworks > JavaScript > Code Quality Tools > ESLint**
3. Configure Code Style: **Settings > Editor > Code Style**

## Debugging

### Backend Debugging

**Using VS Code**:
1. Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "NestJS Debug",
      "program": "${workspaceFolder}/apps/backend/node_modules/.bin/nest",
      "args": ["start", "--watch", "--debug"],
      "runtimeArgs": ["--nolazy"],
      "protocol": "inspector",
      "port": 9229,
      "cwd": "${workspaceFolder}/apps/backend"
    }
  ]
}
```

2. Start debugging: F5

**Using Chrome DevTools**:
```bash
node --inspect-brk ./node_modules/.bin/nest start
# Open chrome://inspect in Chrome
```

### Frontend Debugging

1. Open DevTools: F12
2. Use React DevTools extension
3. Use Network tab to inspect API calls
4. Use Console for logging

## Database Management

### Prisma Commands
```bash
# Create new migration
pnpm backend:migration create --name migration_name

# Run pending migrations
pnpm migrate

# Generate Prisma client
pnpm backend:generate

# Open Prisma Studio (visual DB explorer)
pnpm backend:studio

# Reset database (careful!)
pnpm backend:reset
```

### Direct Database Access
```bash
# Connect to PostgreSQL
PGPASSWORD=postgres psql -U postgres -h localhost -d todomanager_dev

# Connect to Redis
redis-cli
```

## Performance Tips

### Frontend
- Use React DevTools Profiler to identify slow components
- Use Network tab to check bundle size
- Use Lighthouse for performance audits
- Enable code splitting for large components

### Backend
- Use NestJS profiler for hot paths
- Monitor response times in logs
- Use database query profiler
- Check Redis hit rates

## Troubleshooting

### Port Conflicts
```bash
# macOS/Linux - Find and kill process on port
lsof -i :3000  # Frontend
lsof -i :3001  # Backend
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis

# Kill process
kill -9 <PID>

# Windows - Use netstat
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Docker Issues
```bash
# Restart all services
docker-compose restart

# Remove and recreate
docker-compose down -v
docker-compose up -d

# View logs
docker-compose logs -f

# Reset database
docker-compose down -v  # Removes volumes
docker-compose up -d
```

### Module Resolution Issues
```bash
# Clear node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Clear cache
pnpm store prune
```

### TypeScript Errors
```bash
# Regenerate TypeScript cache
pnpm type-check
```

## Best Practices

### Code Organization
- Keep components small and focused
- Use custom hooks for logic reuse
- Organize by feature, not by file type
- Use barrel exports (index.ts) for clean imports

### Git Practices
- Commit frequently with descriptive messages
- Push to feature branches regularly
- Create PRs early for feedback
- Keep PRs focused on single feature

### Testing Practices
- Write tests as you code
- Aim for >80% code coverage
- Test behaviors, not implementations
- Use descriptive test names

### Performance Practices
- Monitor bundle size regularly
- Use lazy loading for routes
- Implement proper caching strategies
- Profile before optimizing

## Useful Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
- [Socket.IO Documentation](https://socket.io/docs/)

## Getting Help

1. **Check existing documentation** in `docs/specs/`
2. **Search GitHub issues** for similar problems
3. **Ask team members** in Slack/Discord
4. **Create detailed issue** with steps to reproduce
5. **Check VS Code diagnostics** (often helpful for TypeScript errors)

---

**Last Updated**: 2026-07-23
