# Phase 3: Authentication Setup & Testing Guide

## Prerequisites

Ensure Phases 1 and 2 are complete:
- [ ] `backend/package.json` exists with all dependencies
- [ ] `backend/src/index.ts` exists and imports routes
- [ ] PostgreSQL running (docker-compose up)
- [ ] Redis running (docker-compose up)
- [ ] Database tables created (prisma migrate dev)
- [ ] Prisma client generated (prisma generate)

## Environment Setup

### 1. Get OAuth Credentials

#### Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project or select existing
3. Navigate to "APIs & Services" → "Credentials"
4. Click "Create Credentials" → "OAuth Client ID"
5. Choose "Web application"
6. Add Authorized redirect URIs:
   - `http://localhost:3000/auth/oauth/google/callback` (development)
   - `https://yourdomain.com/auth/oauth/google/callback` (production)
7. Save Client ID and Client Secret

#### GitHub OAuth Credentials

1. Go to [GitHub Settings → Developer settings → OAuth Apps](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in:
   - Application name: "To-Do Manager Dev"
   - Homepage URL: `http://localhost:3001` (frontend)
   - Authorization callback URL: `http://localhost:3000/auth/oauth/github/callback`
4. Generate Client Secret
5. Save Client ID and Client Secret

### 2. Create `.env.local` File

```bash
# OAuth Credentials (Google)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# OAuth Credentials (GitHub)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Application URLs
API_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3001

# Session Configuration
SESSION_SECRET=your-secure-random-string-min-32-chars
SESSION_TTL_DAYS=30

# Database (from Phase 2)
DATABASE_URL=postgresql://user:password@localhost:5432/todo_db
REDIS_URL=redis://localhost:6379

# Node
NODE_ENV=development
PORT=3000
```

### 3. Install Dependencies

```bash
cd backend
npm install
```

This will install the newly added `cookie-parser` and `axios` packages.

### 4. Start Backend Server

```bash
npm run dev
```

Expected output:
```
OAuth configuration errors: []
Server running on http://localhost:3000
Environment: development
```

If OAuth validation fails, check `.env.local` for missing or invalid variables.

## Manual Testing

### Test 1: Google Login Flow

**Using curl or Postman**:

```bash
# 1. Generate login URL
curl -i http://localhost:3000/auth/login?provider=google

# Expected response: 302 Redirect to Google auth URL
# Example:
# https://accounts.google.com/o/oauth2/v2/auth?
#   client_id=...
#   redirect_uri=http://localhost:3000/auth/oauth/google/callback
#   response_type=code
#   scope=openid%20profile%20email
#   state=<uuid>
#   access_type=offline
#   prompt=consent
```

**Using browser**:

1. Open `http://localhost:3000/auth/login?provider=google`
2. You'll be redirected to Google login
3. Sign in with a test Google account
4. Authorize the application
5. You'll be redirected to `http://localhost:3001/dashboard?session=<token>`
6. Session cookie should be set in browser DevTools

### Test 2: GitHub Login Flow

**Using browser**:

1. Open `http://localhost:3000/auth/login?provider=github`
2. Sign in with GitHub
3. Authorize the application
4. Redirected to frontend dashboard with session

### Test 3: Verify Session Cookie

**In browser DevTools (F12)**:

1. Go to Application → Cookies → localhost:3000
2. Look for cookie named `sessionToken`
3. Verify properties:
   - HttpOnly: ✓ (should be checked)
   - Secure: ✓ in production (empty in development)
   - SameSite: Strict
   - Max-Age: 2592000 (30 days in seconds)

### Test 4: Get User Profile

**Using curl**:

```bash
# After completing OAuth flow, get session token from cookie
curl -i -b "sessionToken=<your-session-token>" http://localhost:3000/auth/me

# Expected response (200):
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "displayName": "User Name",
    "avatarUrl": "https://...",
    "authProvider": "google"
  },
  "session": {
    "createdAt": 1234567890000,
    "expiresAt": 1237159890000,
    "lastActivity": 1234567890000
  }
}
```

### Test 5: Logout

**Using curl**:

```bash
# Logout
curl -X POST -b "sessionToken=<your-session-token>" http://localhost:3000/auth/logout

# Expected response (200):
{ "message": "Logged out successfully" }

# Session cookie should now be cleared
```

### Test 6: Email Collision Detection

**Scenario**: User logs in with Google (email: user@example.com), then tries GitHub with same email

**Expected behavior**:

1. First login (Google): User created successfully
2. Second login (GitHub): Browser redirected to `http://localhost:3001/login?error=Email%20user%40example.com%20is%20already%20associated%20with%20google%20OAuth`

**Verify in database**:

```sql
-- Check users table
SELECT id, email, authProvider, providerUserId FROM public.user;

-- Should show ONE user with google provider
-- GitHub login should be rejected before user creation
```

### Test 7: CSRF State Token Validation

**Scenario**: Manually craft callback URL with invalid state

```bash
# Invalid state (doesn't exist or expired)
curl -i "http://localhost:3000/auth/oauth/google/callback?code=fake&state=invalid-state-uuid"

# Expected response (302): Redirect to frontend login with error
# Location: http://localhost:3001/login?error=Invalid%20or%20expired%20state%20token
```

### Test 8: Invalid Authorization Code

**Scenario**: Exchange code that doesn't exist or already used

```bash
# Invalid code
curl -i "http://localhost:3000/auth/oauth/google/callback?code=invalid-code&state=<valid-state>"

# Expected response (302): Redirect to frontend login with error
# Location: http://localhost:3001/login?error=...
```

## Database Verification

After OAuth login, verify user created:

```sql
-- Connect to PostgreSQL
psql postgresql://user:password@localhost:5432/todo_db

-- Check users table
SELECT 
  id,
  email,
  authProvider,
  providerUserId,
  created_at
FROM public.user
ORDER BY created_at DESC;

-- Should show logged-in user with:
-- - authProvider: 'google' or 'github'
-- - providerUserId: provider-specific ID
-- - email: OAuth email
```

## Redis Verification

Check sessions in Redis:

```bash
# Connect to Redis CLI
redis-cli

# List all sessions
KEYS "session:*"

# Get session data
GET "session:<session-uuid>"

# Should return JSON:
{
  "userId": "...",
  "email": "user@example.com",
  "authProvider": "google",
  "createdAt": 1234567890000,
  "expiresAt": 1237159890000,
  "lastActivity": 1234567890000
}

# Check TTL (should be ~2592000 seconds = 30 days)
TTL "session:<session-uuid>"
```

## Troubleshooting

### OAuth Configuration Error at Startup

**Error**: 
```
OAuth configuration errors: [GOOGLE_CLIENT_ID not configured, ...]
```

**Fix**: Verify `.env.local` has all required variables:
```bash
grep -E "GOOGLE|GITHUB|SESSION_SECRET|API_URL|FRONTEND_URL" .env.local
```

### Google Login Redirects to Error

**Error**: "Invalid client" or "Redirect URI mismatch"

**Fix**: 
1. Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in `.env.local`
2. In Google Cloud Console, check "Authorized redirect URIs" includes `http://localhost:3000/auth/oauth/google/callback`
3. Check API_URL in `.env.local` matches expected URL

### GitHub Login Shows "Unauthorized"

**Error**: "The redirect_uri MUST match the registered callback URL for this application"

**Fix**:
1. Verify GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in `.env.local`
2. In GitHub OAuth App settings, check "Authorization callback URL" is exactly `http://localhost:3000/auth/oauth/github/callback`
3. Regenerate Personal Access Token if in doubt

### Session Expires Immediately

**Error**: GET /auth/me returns 401 right after login

**Fix**:
1. Check Redis is running: `redis-cli ping` (should return PONG)
2. Check SESSION_TTL_DAYS in `.env.local` (should be positive number)
3. Check server logs for Redis connection errors
4. Verify Redis URL: `redis://localhost:6379`

### Cookie Not Being Set

**Error**: sessionToken cookie not appearing in browser

**Fix**:
1. In **development** (HTTP): Cookie should work
2. In **production** (HTTPS): Secure flag requires HTTPS
3. Check `NODE_ENV` is correct (affects Secure flag)
4. Verify `FRONTEND_URL` uses same domain as API (localhost vs 127.0.0.1)
5. Check CORS credentials: `credentials: true`

### Email Collision Not Preventing Login

**Error**: Same email creates two user accounts (Google + GitHub)

**Verify**:
1. Database constraint exists: `UNIQUE(authProvider, providerUserId)`
2. Prisma schema correct: `@@unique([authProvider, providerUserId])`
3. Migrations applied: `npx prisma migrate deploy`

**Fix**: Reset database and re-migrate:
```bash
npx prisma migrate reset
npx prisma db push
npx prisma db seed
```

## Performance Notes

- **Session creation**: O(1) Redis write
- **Session retrieval**: O(1) Redis get
- **Session refresh**: O(1) Redis setex
- **User creation**: O(n) for email collision check + O(1) insert
- **State token validation**: O(1) Redis get/del
- **OAuth token exchange**: Network bound (~100-500ms)

## Security Checklist

- [ ] GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are secret (not in git)
- [ ] GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET are secret
- [ ] SESSION_SECRET is cryptographically random (min 32 chars)
- [ ] NODE_ENV=production in production (enables Secure flag)
- [ ] HTTPS enabled in production
- [ ] Callback URLs match exactly (http vs https)
- [ ] REDIS_URL points to secure Redis instance
- [ ] DATABASE_URL has strong password
- [ ] No debug logs in production (remove console.log)
- [ ] OAuth code verified before use (no accidental exchange)
- [ ] State token validated (prevents CSRF)
- [ ] Email collision checked (prevents account takeover)

## Next Steps (Phase 4)

Phase 3 (Authentication) complete. Ready for:
- Phase 4: Project APIs (CRUD endpoints)
- Phase 5: Task APIs (CRUD endpoints)
- Phase 6: Search & Filters
- Phase 7: WebSockets
- Phase 8: Frontend React components
- Phase 9: Integration testing
