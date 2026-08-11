# 4. Authentication Flow — Step-by-Step JWT

**For:** Understanding how users authenticate and access protected endpoints  
**Prerequisites:** 01_PROJECT_OVERVIEW.md, 03_DATA_FLOW.md  
**Time to Read:** 12 minutes

---

## What: JWT Authentication Overview

**JWT** = JSON Web Token. A stateless way to prove identity.

**Process:**
1. User logs in → Backend issues JWT
2. User sends JWT with every request
3. Backend verifies JWT → Grants access
4. If JWT invalid or expired → Denied

**Why JWT?**
- ✅ Stateless (no session storage needed)
- ✅ Scalable (works with multiple servers)
- ✅ Works with microservices
- ✅ Mobile-friendly (easy to store on device)

---

## JWT Token Anatomy

A JWT has 3 parts separated by dots: `header.payload.signature`

**Example token:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
eyJzdWIiOiJ1c2VyLTQ1NiIsImlhdCI6MTcwNTMxNjIwMCwiZXhwIjoxNzA1NDAyNjAwfQ.
3_h9n7k2L5m1pQ9w8rT3uV6aB2cD4eF5gH6jK7lM8nO
```

### Part 1: Header (Algorithm & Type)
```json
{
  "alg": "HS256",    // Signing algorithm (HMAC with SHA-256)
  "typ": "JWT"       // Type is JWT
}
```

### Part 2: Payload (Claims—the actual data)
```json
{
  "sub": "user-456",           // Subject (user ID)
  "iat": 1705316200,           // Issued at (timestamp)
  "exp": 1705402600            // Expiration (timestamp = iat + 24 hours)
}
```

### Part 3: Signature (Proof of authenticity)
```
HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  secretKey
)
```

**Signature proves:**
- Token was issued by this server (only server knows secret key)
- Token hasn't been tampered with (payload wasn't modified)
- Payload is authentic

---

## Flow: User Login

### Step 1: User submits credentials (Frontend)

**File:** `apps/frontend/src/pages/login.tsx`

```typescript
const handleLogin = async (email, password) => {
  const response = await fetch('http://localhost:3001/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const { token } = await response.json();
  
  // Store token in localStorage or sessionStorage
  localStorage.setItem('jwt', token);
  
  // Redirect to dashboard
  router.push('/dashboard');
};
```

**Network:**
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "securepassword123"
}
```

### Step 2: Backend verifies credentials

**File:** `apps/backend/src/auth/auth.controller.ts`

```typescript
@Post('login')
async login(@Body() loginDto: LoginDto) {
  // 1. Find user in database
  const user = await this.prisma.user.findUnique({
    where: { email: loginDto.email }
  });
  
  if (!user) {
    throw new UnauthorizedException('Invalid credentials');
  }
  
  // 2. Verify password (bcrypt comparison)
  const isPasswordValid = await bcrypt.compare(
    loginDto.password,
    user.hashedPassword
  );
  
  if (!isPasswordValid) {
    throw new UnauthorizedException('Invalid credentials');
  }
  
  // 3. Create JWT
  const token = this.generateJwt(user.id);
  
  return { token };
}
```

### Step 3: Backend generates JWT

**File:** `apps/backend/src/auth/jwt.strategy.ts`

```typescript
private generateJwt(userId: string): string {
  const payload = {
    sub: userId,                    // Subject (user ID)
    iat: Math.floor(Date.now() / 1000),  // Issued now
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60)  // Expires in 24h
  };
  
  // Sign with JWT_SECRET
  const token = jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { algorithm: 'HS256' }
  );
  
  return token;
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLTQ1NiIsImlhdCI6MTcwNTMxNjIwMCwiZXhwIjoxNzA1NDAyNjAwfQ.3_h9n7k2L5m1pQ9w8rT3uV6aB2cD4eF5gH6jK7lM8nO"
}
```

### Step 4: Frontend stores token

```typescript
// Stored in browser's localStorage
localStorage.setItem('jwt', token);

// Later, when making API requests:
const headers = {
  'Authorization': `Bearer ${localStorage.getItem('jwt')}`
};
```

---

## Flow: Protected API Request

### Step 1: Frontend sends request with token

```typescript
// GET /api/tasks (protected endpoint)
const response = await fetch('http://localhost:3001/api/tasks', {
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
});
```

**Network:**
```
GET /api/tasks HTTP/1.1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 2: Backend receives request

Request arrives at a protected endpoint decorated with `@UseGuards(JwtGuard)`.

**File:** `apps/backend/src/task/task.controller.ts`

```typescript
@Get()
@UseGuards(JwtGuard)  // ← Check JWT before running method
async listTasks(@Req() req) {
  const userId = req.user.id;  // ← userId extracted from JWT
  return this.taskService.listTasks(userId);
}
```

### Step 3: JwtGuard validates token

**File:** `apps/backend/src/auth/jwt.guard.ts` (CRITICAL FILE)

```typescript
@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    
    // 1. Extract token from Authorization header
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }
    
    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid token format');
    }
    
    // 2. Verify token signature and expiration
    try {
      const payload = jwt.verify(
        token,
        process.env.JWT_SECRET,  // ← Secret used to sign the token
        { algorithms: ['HS256'] }
      );
      
      // 3. If valid, attach to request
      request.user = { id: payload.sub };  // ← Now available in controller
      
      return true;  // ← Allow request to proceed
      
    } catch (error) {
      // 4. If invalid (wrong signature, expired, malformed)
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

**Guard validates:**
- ✅ Token format (Bearer scheme)
- ✅ Token signature (wasn't tampered with)
- ✅ Token not expired
- ✅ JWT_SECRET matches (server that issued token)

### Step 4: Guard allows or denies

**If token valid:**
```typescript
request.user = { id: 'user-456' };  // userId available to controller
return true;  // Proceed to controller
```

**If token invalid:**
```typescript
throw new UnauthorizedException('Invalid token');
// Returns 401 Unauthorized to client
// Controller never runs
```

### Step 5: Controller uses userId

```typescript
@Get()
@UseGuards(JwtGuard)
async listTasks(@Req() req) {
  const userId = req.user.id;  // ← 'user-456' from JWT
  
  // Service can now safely use this userId
  return this.taskService.listTasks(userId);
}
```

**Service enforces multi-tenancy:**

```typescript
async listTasks(userId: string) {
  // Only return tasks belonging to this user
  return this.prisma.task.findMany({
    where: { userId }  // ← Filtered by userId
  });
}
```

### Step 6: Response sent

```json
[
  { "id": "task-789", "title": "Design API", "userId": "user-456", ... },
  { "id": "task-790", "title": "Write tests", "userId": "user-456", ... }
]
```

---

## Development Mode: Mock Authentication

**Problem:** In development, we don't want to log in every time

**Solution:** Development mode accepts mock users

**File:** `apps/backend/src/auth/jwt.guard.ts`

```typescript
@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // In development, allow test tokens
    if (process.env.NODE_ENV === 'development') {
      const request = context.switchToHttp().getRequest();
      const authHeader = request.headers.authorization;
      
      if (authHeader === 'Bearer test-token') {
        request.user = { id: 'dev-user-123' };  // Mock userId
        return true;
      }
    }
    
    // Otherwise verify real JWT
    return this.verifyRealToken(request);
  }
}
```

**Usage in development:**

```bash
# Terminal: Start backend
pnpm dev

# In browser console or API client:
fetch('http://localhost:3001/api/tasks', {
  headers: {
    'Authorization': 'Bearer test-token'
  }
})
```

---

## Token Lifecycle

### Token Created
```
Login → Backend issues JWT with exp: now + 24 hours
```

### Token Used
```
Every API request → Send token in Authorization header
→ Backend verifies signature & expiration
→ If valid: proceed
→ If expired: return 401 Unauthorized
```

### Token Expires
```
After 24 hours → Token cannot be verified
→ Backend returns 401 Unauthorized
→ Frontend should redirect to login
```

**Current limitation:** No token refresh (sessions never expire in app)
- See docs for Phase 12 enhancements

---

## Critical Files Summary

| File | Purpose | What to Know |
|------|---------|-------------|
| `apps/backend/src/auth/jwt.guard.ts` | Guard that validates JWT | Runs on every protected endpoint |
| `apps/backend/src/auth/jwt.strategy.ts` | Generates JWT tokens | Called after login verification |
| `apps/backend/src/auth/auth.controller.ts` | Login endpoint | Issues JWT to authenticated users |
| `apps/frontend/src/pages/login.tsx` | Login form | Stores JWT in localStorage |
| `apps/frontend/src/services/api.ts` | API client | Attaches JWT to all requests |

---

## Common Mistakes

### Mistake 1: Sending token without Bearer prefix
```typescript
// WRONG
headers: { 'Authorization': 'eyJhbGciOiJ...' }

// RIGHT
headers: { 'Authorization': 'Bearer eyJhbGciOiJ...' }
```

### Mistake 2: Forgetting to use @UseGuards
```typescript
// WRONG: No guard, endpoint is public!
@Get('/api/tasks')
async listTasks(@Req() req) {
  // req.user is undefined!
}

// RIGHT: Guard protects endpoint
@Get('/api/tasks')
@UseGuards(JwtGuard)
async listTasks(@Req() req) {
  const userId = req.user.id;  // ← Now available
}
```

### Mistake 3: Using JWT payload without verification
```typescript
// WRONG: Doesn't verify signature
const payload = JSON.parse(atob(token.split('.')[1]));
const userId = payload.sub;  // Attacker can forge!

// RIGHT: Use jwt.verify() which checks signature
const payload = jwt.verify(token, JWT_SECRET);
const userId = payload.sub;  // Guaranteed authentic
```

### Mistake 4: Hardcoding JWT_SECRET
```typescript
// WRONG
const secret = 'my-secret-key';  // In source code!

// RIGHT
const secret = process.env.JWT_SECRET;  // From env variable
```

### Mistake 5: Not handling token expiration
```typescript
// WRONG: App silently fails
fetch('/api/tasks', { headers: { 'Authorization': `Bearer ${token}` } });

// RIGHT: Catch 401 and redirect to login
if (response.status === 401) {
  localStorage.removeItem('jwt');
  router.push('/login');
}
```

---

## Security Considerations

### ✅ What's Protected

- All data is userId-filtered (multi-tenancy enforced)
- JWT signature prevents tampering (only server can sign)
- Token expires after 24 hours
- Password hashed with bcrypt (salted)

### ⚠️ What's NOT Protected (Phase 12 enhancements needed)

- ❌ Rate limiting (no protection against brute force)
- ❌ Session timeout (sessions never expire—login once, access forever)
- ❌ Token refresh (can't revoke token early)

---

## HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | OK | Token valid, request succeeded |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid request format |
| 401 | Unauthorized | No token or invalid token |
| 403 | Forbidden | Token valid but user lacks permission |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Invalid status transition, duplicate name |

---

## Debugging Authentication Issues

### Issue: 401 Unauthorized on all requests

**Causes:**
1. Token not sent → Check `Authorization` header
2. Token malformed → Should be `Bearer <token>`
3. Token expired → Check `exp` in JWT payload
4. Wrong JWT_SECRET → Backend using different secret

**Debug:**
```bash
# 1. Inspect token
# Go to jwt.io and paste your token
# Verify exp (expiration timestamp)

# 2. Check environment variable
echo $JWT_SECRET

# 3. Check header format
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3001/api/tasks
```

### Issue: req.user is undefined in controller

**Cause:** Forgot `@UseGuards(JwtGuard)`

**Fix:**
```typescript
@Get()
@UseGuards(JwtGuard)  // ← Add this
async listTasks(@Req() req) {
  console.log(req.user.id);  // Now available
}
```

---

## Next Steps

- **05_BACKEND_WALKTHROUGH.md** — See authentication in context
- **10_DEBUGGING_GUIDE.md** — More troubleshooting
