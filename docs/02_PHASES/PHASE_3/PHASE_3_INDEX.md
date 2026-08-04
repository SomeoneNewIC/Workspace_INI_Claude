# Phase 3: Authentication - Complete Index

## Overview

Phase 3 implements complete OAuth 2.0 authentication with Google and GitHub providers, session management via Redis, and Express routes for login, logout, and user profile operations.

**Specification**: `docs/specs/06-authentication.md`
**Status**: ✅ Complete
**Files**: 9 files created/updated

## File Structure

```
backend/
├── src/
│   ├── types/
│   │   └── session.ts                 # Session and OAuth types
│   ├── auth/
│   │   ├── oauth-config.ts            # OAuth provider configuration
│   │   ├── session-manager.ts         # Redis session CRUD
│   │   ├── google-provider.ts         # Google OAuth 2.0 flow
│   │   └── github-provider.ts         # GitHub OAuth 2.0 flow
│   ├── services/
│   │   └── user-service.ts            # Prisma user operations
│   ├── middleware/
│   │   └── auth-middleware.ts         # Session validation middleware
│   ├── routes/
│   │   └── auth-routes.ts             # 5 authentication endpoints
│   └── index.ts                       # Express app with routes
├── package.json                       # Updated with dependencies
├── tests/
│   └── auth.integration.test.ts       # Integration tests
└── docs/
    └── PHASE_3_AUTH_SETUP.md          # Setup and testing guide
```

## Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

Installs:
- `cookie-parser@^1.4.6` - Cookie parsing
- `axios@^1.6.2` - HTTP client for OAuth

### 2. Configure Environment

Create `backend/.env.local`:
```bash
# OAuth Credentials
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret

# URLs
API_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001

# Session
SESSION_SECRET=your-random-secret
SESSION_TTL_DAYS=30

# External Services
DATABASE_URL=postgresql://user:password@localhost:5432/todo_db
REDIS_URL=redis://localhost:6379

# Node
NODE_ENV=development
PORT=3000
```

Get credentials from:
- Google: https://console.cloud.google.com/ → APIs & Services → Credentials
- GitHub: https://github.com/settings/developers → OAuth Apps

### 3. Start Backend
```bash
npm run dev
```

Expected:
```
OAuth configuration errors: []
Server running on http://localhost:3000
```

### 4. Test Login
```bash
# Google login
open http://localhost:3000/auth/login?provider=google

# GitHub login
open http://localhost:3000/auth/login?provider=github
```

## Endpoints

### `GET /auth/login?provider=google|github`
**Purpose**: Initiate OAuth flow
**Response**: 302 redirect to provider auth URL
**Error**: 400 if provider missing/invalid

### `GET /auth/oauth/google/callback?code=...&state=...`
**Purpose**: Handle Google OAuth callback
**Flow**: 
1. Validate state token (CSRF)
2. Exchange code for access token
3. Fetch user profile
4. Find/create user in database
5. Create session (Redis)
6. Set cookie
7. Redirect to frontend dashboard
**Error**: Redirects to login with error message

### `GET /auth/oauth/github/callback?code=...&state=...`
**Purpose**: Handle GitHub OAuth callback
**Flow**: Same as Google with GitHub provider
**Note**: Includes email fallback (GitHub's /user endpoint may not include email)

### `POST /auth/logout`
**Purpose**: Destroy session
**Auth**: Required (401 if not authenticated)
**Response**: `{ message: "Logged out successfully" }`
**Cookie**: Cleared

### `GET /auth/me`
**Purpose**: Get authenticated user profile
**Auth**: Required (401 if not authenticated)
**Response**: User profile + session metadata
**Side Effect**: Refreshes session TTL (rolling window)

## Key Features

### Security
✅ **CSRF Protection**: State tokens (15-min TTL, one-time use)
✅ **HttpOnly Cookies**: Session token inaccessible to JavaScript
✅ **Secure Cookies**: Enforced in production (HTTPS only)
✅ **SameSite=Strict**: Prevents cross-site cookie sending
✅ **Email Collision Detection**: Prevents account takeover
✅ **Provider Identity**: (authProvider, providerUserId) uniqueness

### Session Management
- **Storage**: Redis with 30-day TTL
- **Rolling Window**: Refreshed on activity (GET /auth/me)
- **Expiration**: Automatic after 30 days of inactivity

### User Data
Stored per OAuth login:
- `authProvider` - "google" | "github"
- `providerUserId` - Provider-specific ID
- `email` - Email from provider
- `displayName` - Name from provider (optional)
- `avatarUrl` - Avatar from provider (optional)

### Email Handling
**Google**: Direct from /userinfo endpoint
**GitHub**: Direct from /user endpoint; falls back to /user/emails if missing

### Error Handling
- Invalid provider → 400
- Invalid state → 400 with redirect
- Invalid code → Redirect with error
- Email collision → Redirect with error
- Missing auth → 401

## Middleware Chain

```
Request
  ↓
helmet (security headers)
  ↓
cors (cross-origin)
  ↓
json/urlencoded (body parsing)
  ↓
cookieParser (cookie parsing)
  ↓
validateSession (attach session/user to req)
  ↓
routes
  ├── GET /auth/login
  ├── GET /auth/oauth/{google,github}/callback
  ├── POST /auth/logout (requireAuth)
  └── GET /auth/me (requireAuth)
  ↓
errorHandler
```

## Database

Users table:
```sql
CREATE TABLE public.user (
  id UUID PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  authProvider VARCHAR(50) NOT NULL,
  providerUserId VARCHAR(255) NOT NULL,
  displayName VARCHAR(255),
  avatarUrl TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(authProvider, providerUserId)
);
```

Queried by:
- `findFirst({ where: { authProvider, providerUserId } })` - Existing user
- `findFirst({ where: { email, NOT: { authProvider } } })` - Collision check

## Redis

Session storage:
```
Key: session:{sessionToken}
Value: JSON stringified SessionData
TTL: 2592000 (30 days)
```

State tokens:
```
Key: oauth_state:{state}
Value: "true"
TTL: 900 (15 minutes)
```

Authorization codes:
```
Key: used_code:{code}
Value: "true"
TTL: 600 (10 minutes)
```

## Types

### SessionData
```typescript
interface SessionData {
  userId: string;
  email: string;
  authProvider: 'google' | 'github';
  displayName?: string;
  avatarUrl?: string;
  createdAt: number;
  expiresAt: number;
  lastActivity: number;
}
```

### GoogleProfile / GitHubProfile
```typescript
interface OAuthProfile {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
}
```

### UserData
```typescript
interface UserData {
  email: string;
  authProvider: 'google' | 'github';
  providerUserId: string;
  displayName?: string;
  avatarUrl?: string;
}
```

## OAuth Flows

### Google OAuth 2.0
```
1. Backend → Frontend: Redirect to /auth/login?provider=google
2. Frontend → Google: Redirect to authorization endpoint
3. Google → User: "App wants access to email/profile"
4. User → Google: Approve/Deny
5. Google → Backend: POST code to /auth/oauth/google/callback
6. Backend → Google: POST code + client_secret → get access_token
7. Backend → Google: GET /userinfo with access_token
8. Backend → Frontend: Set cookie + redirect to dashboard
```

### GitHub OAuth 2.0
```
Same flow, but:
- GitHub authorization endpoint
- GitHub token endpoint
- GitHub /user + /user/emails endpoints
- Scope: read:user, user:email
```

## CSRF Protection

```
1. GET /auth/login → Generate state token (UUID)
2. Store in Redis: oauth_state:{state} → "true" (TTL: 15 min)
3. Include state in OAuth redirect URL
4. OAuth provider includes state in callback
5. Backend validates: Redis contains oauth_state:{state}
6. If valid, delete state (one-time use)
7. If invalid/expired, reject request
```

## Email Collision Protection

```
User 1: OAuth login with Google (email: user@example.com)
        Created: user record with authProvider=google

User 2: OAuth login with GitHub (email: user@example.com)
        Query: Is email already in database?
        Yes → Is authProvider different?
        Yes → THROW ERROR: "Email already associated with google OAuth"
        
Result: Only ONE user created with authProvider=google
        GitHub login rejected
        Prevents account takeover
```

## Testing

Run tests:
```bash
npm run test:integration -- auth.integration.test.ts
```

Manual tests: See `PHASE_3_AUTH_SETUP.md`

## Documentation

- `PHASE_3_SUMMARY.md` - Complete overview and architecture
- `backend/docs/PHASE_3_AUTH_SETUP.md` - Setup, configuration, troubleshooting
- `backend/tests/auth.integration.test.ts` - Test suite

## Dependencies Added

```json
{
  "dependencies": {
    "cookie-parser": "^1.4.6",
    "axios": "^1.6.2"
  }
}
```

Existing (already in Phase 1):
- express, cors, helmet, dotenv
- pg, redis, @prisma/client
- uuid, zod

## Environment Variables

| Variable | Required | Example |
|----------|----------|---------|
| GOOGLE_CLIENT_ID | Yes | 123.apps.googleusercontent.com |
| GOOGLE_CLIENT_SECRET | Yes | gcs_xxx |
| GITHUB_CLIENT_ID | Yes | Ov23liXxxx |
| GITHUB_CLIENT_SECRET | Yes | github_pat_xxx |
| SESSION_SECRET | Yes | random-32-char-string |
| SESSION_TTL_DAYS | No | 30 |
| API_URL | No | http://localhost:3000 |
| FRONTEND_URL | No | http://localhost:3001 |
| DATABASE_URL | Yes | postgresql://... |
| REDIS_URL | Yes | redis://localhost:6379 |
| NODE_ENV | No | development |
| PORT | No | 3000 |

## Validation

At app startup, `validateOAuthConfig()` checks:
- ✓ GOOGLE_CLIENT_ID set
- ✓ GOOGLE_CLIENT_SECRET set
- ✓ GITHUB_CLIENT_ID set
- ✓ GITHUB_CLIENT_SECRET set
- ✓ SESSION_SECRET set

Throws error in production if any missing.
Logs warnings in development.

## What's Next

Phase 3 is complete. Next phases:

### Phase 4: Project APIs
- GET /projects
- POST /projects
- PUT /projects/:id
- DELETE /projects/:id
- Ownership enforcement (user_id filtering)

### Phase 5: Task APIs
- GET /tasks
- POST /tasks
- PUT /tasks/:id
- DELETE /tasks/:id
- Task-Project associations

### Phase 6: Search & Filters
- GET /tasks/search?q=...
- GET /tasks/filter?priority=...
- Full-text search on TSVECTOR

### Phase 7: WebSockets
- Real-time notifications
- OVERDUE, DUE_SOON notification types

### Phase 8: Frontend
- React components
- Login/logout UI
- Dashboard, project, task pages

### Phase 9: Testing
- Integration tests
- E2E tests
- Performance tests

## Architecture Decisions

| Decision | Reason |
|----------|--------|
| OAuth providers | Standard for modern apps; no password storage |
| Redis sessions | Fast, TTL support, distributed |
| (provider, id) tuple | Prevents duplicate accounts from same provider |
| Email collision check | Prevents account takeover across providers |
| State tokens | CSRF protection for OAuth flow |
| Rolling window TTL | Active users never timeout |
| HttpOnly cookies | Prevents XSS token theft |
| SameSite=Strict | Prevents CSRF form submissions |

## Troubleshooting

See `backend/docs/PHASE_3_AUTH_SETUP.md` for:
- OAuth credential setup
- Configuration errors
- Cookie issues
- Session expiration
- Email collision
- Performance optimization

## Summary

**Phase 3 completes:**
- ✅ Google OAuth 2.0 login/logout
- ✅ GitHub OAuth 2.0 login/logout
- ✅ Session management (Redis)
- ✅ User creation/lookup (Prisma)
- ✅ CSRF protection (state tokens)
- ✅ Email collision detection
- ✅ Rolling window TTL
- ✅ 5 API endpoints
- ✅ Authentication middleware
- ✅ Comprehensive documentation

**Lines of code**: ~1000 (authentication logic + routes + types)

**Ready for**: Phase 4 (Project APIs)
