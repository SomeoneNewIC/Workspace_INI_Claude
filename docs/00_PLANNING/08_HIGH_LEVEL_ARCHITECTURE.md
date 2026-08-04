# High-Level Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        END USERS (Web & Mobile)                 │
└─────────────────────┬───────────────────────────────────────────┘
                      │ HTTPS + WebSocket
                      │
┌─────────────────────┴───────────────────────────────────────────┐
│                      CDN / EDGE (Vercel)                        │
│                   (Frontend Distribution)                        │
└─────────────────────┬───────────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
   ┌─────────┐  ┌──────────┐  ┌──────────┐
   │ Google  │  │ GitHub   │  │  AWS     │
   │ OAuth   │  │ OAuth    │  │  API GW  │
   │         │  │          │  │ (Lambda) │
   └─────────┘  └──────────┘  └──────────┘
        │             │             │
        └─────────────┼─────────────┘
                      │ HTTPS
                      │
        ┌─────────────▼─────────────┐
        │   Load Balancer (NLB)     │
        │  (AWS / Vercel)           │
        └─────────────┬─────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
   ┌─────────┐  ┌────────┐  ┌─────────┐
   │NestJS   │  │NestJS  │  │NestJS   │
   │API#1    │  │API#2   │  │API#3    │
   │(HA)     │  │(HA)    │  │(HA)     │
   └────┬────┘  └────┬───┘  └────┬────┘
        │             │            │
        └─────────────┼────────────┘
                      │ TCP/Unix
        ┌─────────────▼──────────────┐
        │   Redis Cache Cluster      │
        │ (Session, Task Cache)      │
        │ (6-node, 3GB each)         │
        └─────────────┬──────────────┘
                      │
        ┌─────────────▼──────────────┐
        │  PostgreSQL (RDS)          │
        │  Primary (Multi-AZ)        │
        │  + Standby Replica         │
        └────────────────────────────┘
                      │
        ┌─────────────▼──────────────┐
        │   S3 / Persistent Storage  │
        │  (Backups, Logs)           │
        └────────────────────────────┘
```

---

## Architecture Components

### 1. Frontend Layer

**Technology**: Next.js 15 (React) + TypeScript + TailwindCSS + shadcn/ui

**Responsibilities**:
- Server-side rendering (SSR) for fast initial load
- Client-side state management (TanStack Query)
- Real-time WebSocket client (Socket.IO)
- OAuth 2.0 client handling
- Responsive UI (mobile, tablet, desktop)

**Key Features**:
- Static asset hosting on CDN (Vercel)
- Optimized images with next/image
- Code splitting and lazy loading
- TypeScript for type safety

**Deployment**: Vercel (serverless Next.js platform)
- Automatic deployments from main branch
- Preview deployments for PRs
- Edge caching for static assets

---

### 2. API Gateway

**Technology**: AWS API Gateway + Lambda / Vercel Edge Functions

**Responsibilities**:
- Request routing to backend services
- Rate limiting (100 req/min per user)
- Authentication token validation
- Request logging and monitoring

**Features**:
- WAF (Web Application Firewall) enabled
- DDoS protection
- CORS headers configured
- Request/response transformation

---

### 3. Backend API

**Technology**: NestJS + TypeScript

**Architecture**: Modular, layered architecture

```
NestJS Application
├── Auth Module
│   ├── Controllers (login, logout, callback)
│   ├── Services (OAuth, session management)
│   └── Guards (JWT, local auth)
│
├── Tasks Module
│   ├── Controllers (CRUD endpoints)
│   ├── Services (business logic)
│   ├── Repositories (DB queries)
│   ├── DTOs (data validation)
│   └── Decorators (authorization)
│
├── Realtime Module
│   ├── Gateway (Socket.IO server)
│   ├── Services (broadcast logic)
│   └── Events (task sync events)
│
├── Shared Module
│   ├── Guards (common auth)
│   ├── Pipes (validation)
│   ├── Interceptors (logging, error handling)
│   ├── Filters (exception handling)
│   └── Utils (helpers)
│
└── Database Module
    ├── Prisma ORM configuration
    └── Database migrations
```

**Key Endpoints**:
- `POST /auth/oauth/google` - Google OAuth callback
- `POST /auth/oauth/github` - GitHub OAuth callback
- `POST /auth/logout` - User logout
- `GET /tasks` - Retrieve user's tasks with filters
- `POST /tasks` - Create new task
- `PATCH /tasks/:id` - Update task
- `DELETE /tasks/:id` - Delete task
- `POST /tasks/:id/complete` - Mark complete
- `WebSocket /socket.io` - Real-time sync

**Performance Characteristics**:
- Response time target: p95 < 500ms
- Database connection pooling: 20-50 connections
- Request timeout: 30 seconds
- Memory per instance: 512MB - 1GB

**Scaling Strategy**:
- Stateless API instances (enables horizontal scaling)
- Auto-scale: CPU > 70% triggers +1 instance
- Max instances: 10 for MVP (scale to 50+ in v2.0)

---

### 4. Real-Time Synchronization

**Technology**: Socket.IO on top of WebSockets

**Architecture**:
- Single Socket.IO server (co-located with NestJS)
- Redis adapter for multi-server broadcasting
- Automatic reconnection (exponential backoff)
- Message compression enabled

**Event Flow**:

```
Client A (Device 1)
    │
    ├─ Complete Task #5
    │   └─ POST /tasks/5/complete
    │       └─ Server receives, updates DB
    │           └─ Emits Socket.IO event: task:completed
    │               ├─ Redis broadcasts to all servers
    │               └─ All servers broadcast to connected clients
    │
    ├─ Socket listens for task:completed
    │   └─ Updates UI optimistically (already showed completed)
    │   └─ Confirms sync visually (green indicator)
    │
    └─ Other clients receive event via Socket.IO
        └─ Update task status to completed
        └─ Sync indicator changes to green
```

**Event Types**:
- `task:created` - New task created
- `task:updated` - Task modified
- `task:completed` - Task marked complete
- `task:incomplete` - Task marked incomplete
- `task:deleted` - Task removed
- `sync:status` - Connection status changed

**Latency Targets**:
- Device A to Device B: < 500ms (p95)
- Event broadcast to all clients: < 1000ms (p99)

---

### 5. Data Layer

**Technology**: PostgreSQL 14+ (RDS Multi-AZ)

**Schema Overview**:

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  provider_id VARCHAR(50) NOT NULL, -- "google" or "github"
  provider_user_id VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  avatar_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(provider_id, provider_user_id)
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  priority ENUM ('LOW', 'MEDIUM', 'HIGH') DEFAULT 'MEDIUM',
  due_date DATE,
  status ENUM ('PENDING', 'COMPLETED') DEFAULT 'PENDING',
  tags JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  deleted_at TIMESTAMP
);

-- Indices for query optimization
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_user_status ON tasks(user_id, status);
CREATE INDEX idx_tasks_user_due_date ON tasks(user_id, due_date);
CREATE INDEX idx_tasks_user_priority ON tasks(user_id, priority);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);
```

**Database Characteristics**:
- Automatic backups every 6 hours
- Multi-AZ failover (RTO: 1 minute)
- 30-day backup retention
- Encryption at rest (AWS KMS)
- Connection pooling via pgBouncer (1000 max connections)

**Query Patterns**:
- Single task: < 50ms
- List tasks (50 items, 3 filters): < 250ms
- Search across 10k tasks: < 300ms

---

### 6. Caching Layer

**Technology**: Redis 6+ (ElastiCache)

**Purpose**:
- Session storage (auth tokens, user state)
- Task list cache (30-second TTL)
- Rate limiting counters
- Real-time sync message buffering

**Cache Strategy**:

| Key | TTL | Purpose |
|-----|-----|---------|
| `session:{sessionId}` | 30 days | User session data |
| `user:{userId}:tasks` | 30 seconds | Cached task list |
| `user:{userId}:completed` | 30 seconds | Completion rate calculation |
| `oauth:state:{state}` | 10 minutes | OAuth state verification |
| `ratelimit:{userId}` | 1 minute | Request rate limiting |

**Cache Invalidation**:
- Task created → Invalidate `user:tasks`
- Task updated → Invalidate `user:tasks` + `user:completed`
- Task deleted → Invalidate `user:tasks` + `user:completed`
- Session updated → Refresh TTL

---

### 7. Authentication & Authorization

**OAuth 2.0 Flow**:

```
1. User clicks "Sign in with Google"
        ↓
2. Frontend redirects to Google consent URL
   (client_id, redirect_uri, scope, state)
        ↓
3. Google OAuth server handles authentication
        ↓
4. Google redirects to backend callback
   (code, state)
        ↓
5. Backend validates state (CSRF protection)
        ↓
6. Backend exchanges code for tokens
   (code → access_token, id_token)
        ↓
7. Backend fetches user profile from Google
        ↓
8. Backend creates/updates user in DB
        ↓
9. Backend creates session (Redis)
        ↓
10. Backend sets secure session cookie
   (HttpOnly, SameSite=Strict, Secure)
        ↓
11. Frontend redirected to dashboard
        ↓
12. All subsequent requests include session cookie
```

**Security**:
- CSRF tokens on all state-changing operations
- PKCE (Proof Key for Code Exchange) for mobile (future)
- Session cookies: HttpOnly, SameSite=Strict, Secure
- JWT alternative: Bearer tokens for API clients (future)
- Rate limiting: 5 failed login attempts → 5-minute lockout

---

### 8. Infrastructure

**AWS Services**:
- **Compute**: EC2 (t3.large) or Lambda (serverless NestJS)
- **Load Balancing**: NLB (Network Load Balancer)
- **Database**: RDS PostgreSQL (Multi-AZ)
- **Cache**: ElastiCache Redis
- **Storage**: S3 (backups, logs)
- **CDN**: CloudFront + Vercel Edge
- **Monitoring**: CloudWatch, Datadog
- **DNS**: Route53

**Alternative: Containerized Deployment**:
- Docker containers for NestJS API
- ECS or Kubernetes for orchestration
- ECR for container registry
- Fargate for serverless containers

**Environment Management**:

| Env | Purpose | Database | Redis | API Instances |
|-----|---------|----------|-------|---------------|
| dev | Development | local | local | 1 |
| staging | Testing | RDS (small) | ElastiCache (1GB) | 1 |
| prod | Production | RDS (Multi-AZ) | ElastiCache (6GB) | 2-10 |

---

## Data Flow Diagrams

### Create Task Flow

```
User Action: "Create Task"
    │
    ├─ Frontend (Next.js)
    │   ├─ Validate input (client-side)
    │   ├─ Show loading state
    │   ├─ POST /api/tasks (JSON)
    │   │
    │   ├─ Backend (NestJS)
    │   │   ├─ Authenticate request (cookie)
    │   │   ├─ Validate input (server-side)
    │   │   ├─ Sanitize title/description (XSS prevention)
    │   │   ├─ INSERT into tasks table
    │   │   ├─ Invalidate Redis cache
    │   │   ├─ Emit Socket.IO event: task:created
    │   │   │   └─ Redis broadcasts to all servers
    │   │   │       └─ All clients receive event
    │   │   └─ Return task JSON (201 Created)
    │   │
    │   ├─ Receive response
    │   ├─ Add task to local state (TanStack Query)
    │   ├─ Hide loading state
    │   ├─ Show success toast
    │   └─ Close create form

Client B (Other Device):
    ├─ Socket.IO listener receives task:created event
    ├─ Update local task list
    ├─ Show green sync indicator
    └─ Task appears in list immediately
```

### Complete Task Flow

```
User Action: "Mark Complete"
    │
    ├─ Frontend (Optimistic Update)
    │   ├─ Update UI immediately (checkbox checked, strikethrough)
    │   ├─ POST /tasks/:id/complete
    │   │
    │   ├─ Backend (NestJS)
    │   │   ├─ Update task.status = COMPLETED
    │   │   ├─ Set completed_at = NOW()
    │   │   ├─ Invalidate cache
    │   │   ├─ Emit Socket.IO event: task:completed
    │   │   └─ Return updated task
    │   │
    │   ├─ Receive response
    │   ├─ Confirm optimistic update was correct
    │   ├─ Show green sync indicator
    │   └─ Update completion rate widget

Client B:
    ├─ Receive task:completed event
    ├─ Mark task as completed
    └─ Update completion rate
```

### Real-Time Sync Flow

```
Timeline:
---------
t=0ms:   Client A completes task
         POST /tasks/5/complete (sent)

t=50ms:  Backend receives, processes
         Emit task:completed via Socket.IO

t=100ms: Redis broadcasts event to all servers

t=150ms: Client B receives Socket.IO message
         Updates UI: task marked complete

t=200ms: Client A receives response (201)
         Shows green "Synced" indicator

p95 Latency: < 500ms (A to B visible update)
```

---

## Deployment Architecture

### Development Environment
- Local Next.js dev server (port 3000)
- Local NestJS dev server (port 3001)
- Local PostgreSQL (Docker)
- Local Redis (Docker)
- Automatic hot reload on code changes

### Staging Environment
- Vercel PR preview deployments
- RDS PostgreSQL instance (small, shared)
- Redis instance (small, 1GB)
- Same code as main branch
- Full test coverage validation before deploy

### Production Environment
- **Frontend**: Vercel (global CDN, auto-scaling)
- **Backend**: AWS (EC2 + NLB, auto-scaling 2-10 instances)
- **Database**: RDS Multi-AZ (primary + standby)
- **Cache**: ElastiCache Redis (3-node cluster for HA)
- **Monitoring**: Datadog + CloudWatch
- **Backup**: Daily automated backups (30-day retention)

---

## Security Architecture

### Transport Security
- HTTPS/TLS 1.3+ for all communications
- WSS (WebSocket Secure) for real-time sync
- HSTS header for 1 year

### Application Security
- OAuth 2.0 with PKCE (future)
- CSRF tokens on state-changing operations
- Input validation and sanitization
- XSS prevention (React escaping + CSP)
- SQL injection prevention (Prisma ORM)

### Data Security
- PostgreSQL encryption at rest (AWS KMS)
- Session tokens encrypted in Redis
- No sensitive data in logs
- PII encryption for storage (future)

### Access Control
- User-scoped queries (cannot access other user's tasks)
- Authorization decorator on endpoints
- Row-level security in database (future)

---

## Scaling Strategy

### Current (MVP - 1k users)
- 2 backend instances (HA)
- Single PostgreSQL (Multi-AZ)
- Single Redis (6GB)
- CDN for static assets

### Quarter 1 (10k users)
- Auto-scale: 2-5 backend instances
- RDS with read replicas (future)
- Redis cluster (3 nodes)
- Regional deployment (future)

### Year 1 (100k+ users)
- 10+ backend instances (global distribution)
- Database sharding by user_id (future)
- Redis cluster (multi-region)
- Edge computing for APIs (future)

---

## Monitoring & Observability

**Metrics Tracked**:
- API response time (p50, p95, p99)
- Error rate (4xx, 5xx)
- Database query time
- Cache hit/miss ratio
- WebSocket connection count
- User session count
- Task count growth

**Alerting**:
- Response time p95 > 1s
- Error rate > 1%
- Database CPU > 80%
- Disk usage > 80%
- No backups in 24 hours
- OAuth provider error rate > 5%

**Dashboards**:
- Real-time application health
- User activity over time
- Performance metrics
- Error tracking and debugging

---

## Disaster Recovery

**RTO (Recovery Time Objective)**: 1 hour
**RPO (Recovery Point Objective)**: 6 hours

**Backup Strategy**:
- Daily automated RDS backups
- 30-day retention policy
- Weekly test restore to staging
- Cross-region backup replication (future)

**Failover Process**:
1. Detect primary database failure (health check)
2. Promote RDS standby to primary (automatic, < 2 minutes)
3. Verify application connectivity
4. Manual testing of read/write operations
5. Resume normal operations

---

## Trade-Offs & Rationale

| Decision | Alternative | Rationale |
|----------|-------------|-----------|
| Next.js | Vue.js, Angular | Better SSR, Vercel deployment, React ecosystem |
| NestJS | Express, FastAPI | Type-safety, built-in features, enterprise-ready |
| PostgreSQL | MongoDB, Firebase | Relational data, ACID compliance, cost efficiency |
| Socket.IO | GraphQL Subscriptions | Simpler for real-time tasks, lower latency |
| AWS EC2 | Heroku, DigitalOcean | Cost efficiency at scale, mature services |
| Redis | Memcached | Richer data structures, persistence, clustering |

---

## Future Enhancements (v2.0+)

- GraphQL API for flexible client queries
- API gateway with Kong for advanced routing
- Elasticsearch for full-text search
- Kafka for event streaming and analytics
- Machine learning for task recommendations
- Mobile native apps (iOS/Android)
- Offline-first architecture with service workers
- Multi-region deployment and failover

