# Project Handover Guide: Personal To-Do Manager MVP

**Document Version**: 1.0  
**Date**: 2026-07-23  
**Status**: ✅ Production Ready  
**Audience**: Operations Team, DevOps, New Team Members, On-Call Engineers

---

## 🎯 Purpose

This document provides operational continuity guidance for handover scenarios, including:
- New team member onboarding
- On-call engineer transitions
- Emergency operational procedures
- Escalation protocols
- System access and credential management

---

## Part 1: System Access & Credentials

### Database Access

**Production Database**
- **Host**: `todomanager-db.prod` (or AWS RDS endpoint)
- **Port**: `5432`
- **Database**: `todomanager_prod`
- **Username**: `todomanager_admin`
- **Connection String**: `postgresql://todomanager_admin:@todomanager-db.prod:5432/todomanager_prod`
- **Backup Location**: `/backups/postgres/todomanager/`
- **Backup Schedule**: Daily at 02:00 UTC, retained for 30 days

**Development Database**
- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `todomanager_dev`
- **Docker Command**: `docker-compose up -d postgres`

### OAuth Credentials

**Google OAuth**
- **Credentials Location**: Production secrets manager (1Password, Vault, AWS Secrets Manager)
- **Client ID**: Stored in `GOOGLE_CLIENT_ID` environment variable
- **Client Secret**: Stored in `GOOGLE_CLIENT_SECRET` environment variable
- **Redirect URI**: `https://todomanager.prod/api/auth/callback/google`
- **Provider URL**: https://console.cloud.google.com/
- **Credential Admin**: [Designated team member name]

**GitHub OAuth**
- **Credentials Location**: Production secrets manager
- **Client ID**: Stored in `GITHUB_CLIENT_ID` environment variable
- **Client Secret**: Stored in `GITHUB_CLIENT_SECRET` environment variable
- **Redirect URI**: `https://todomanager.prod/api/auth/callback/github`
- **Provider URL**: https://github.com/settings/applications
- **Credential Admin**: [Designated team member name]

### Session Management

**Session Secret**
- **Location**: `SESSION_SECRET` in production environment
- **Minimum Length**: 32 characters
- **Rotation**: Quarterly
- **Last Rotated**: [Date]
- **Next Rotation**: [Date]
- **Rotation Procedure**: Update `SESSION_SECRET`, restart backend services, no user re-login required (sessions use stateless encryption)

### Deployment Credentials

**Docker Registry**
- **Registry**: [Docker Hub / Private registry]
- **Username**: Stored in secrets manager
- **Password**: Stored in secrets manager
- **Image**: `todomanager/backend:latest`
- **Pull Command**: `docker pull todomanager/backend:latest`

**SSH Access**
- **Production Servers**: Access via bastion host or jump box
- **Key Location**: Secured key management system
- **Login User**: `todomanager-deployer`
- **Sudo Access**: Limited to specific deployment commands
- **SSH Config**: See deployment playbooks repository

### API Keys & Monitoring

**Health Check Endpoints**
- **Backend Health**: `GET https://todomanager.prod/health`
- **Expected Response**: `{ "status": "ok" }`
- **Expected Status Code**: `200`

**Monitoring & Logging**
- **Log Aggregation**: Datadog / ELK Stack / CloudWatch
- **Metrics**: Prometheus / CloudWatch / New Relic
- **Uptime Monitoring**: Pingdom / Status Page
- **Alert Contacts**: [Team Slack channel, PagerDuty, Email distribution]

---

## Part 2: Operational Procedures

### 2.1 Complete System Startup Sequence

#### Step 1: Database Startup (5 minutes)

```bash
# Production (AWS RDS)
# Verify RDS instance is running via AWS Console
aws rds describe-db-instances --db-instance-identifier todomanager-prod

# Development (Docker)
cd INI_ToDoManager
docker-compose up -d postgres redis
docker-compose ps
# Wait for: postgres RUNNING, redis RUNNING
```

#### Step 2: Backend Startup (3-5 minutes)

```bash
# Navigate to backend
cd apps/backend

# Install dependencies (if not already done)
pnpm install

# Configure environment variables
# Verify .env.local contains all required variables:
# - DATABASE_URL
# - SESSION_SECRET
# - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET
# - GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET
# - API_PORT (3001)
# - NODE_ENV

# Run migrations
npx prisma migrate deploy

# Start development server
pnpm dev
# Expected: "Server running on http://localhost:3001"
# Expected: "Database connected"
# Expected: "WebSocket server initialized"

# Verify health check
curl http://localhost:3001/health
# Expected response: { "status": "ok" }
```

#### Step 3: Frontend Startup (3-5 minutes)

```bash
# Navigate to frontend
cd apps/frontend

# Install dependencies (if not already done)
pnpm install

# Configure environment variables
# Verify .env.local contains:
# - NEXT_PUBLIC_API_URL (http://localhost:3001)
# - NEXT_PUBLIC_WS_URL (http://localhost:3001)
# - NEXT_PUBLIC_ENV (development)

# Start development server
pnpm dev
# Expected: "compiled successfully"
# Expected: "ready on http://localhost:3000"

# Test in browser
open http://localhost:3000
# Expected: Redirect to Google/GitHub login if not authenticated
```

#### Step 4: Verification Checklist

- ✅ Backend running on http://localhost:3001
- ✅ Frontend running on http://localhost:3000
- ✅ Database connected and accessible
- ✅ Health check returns 200 OK
- ✅ Browser can access dashboard
- ✅ WebSocket connected (check Network tab in DevTools)
- ✅ Can authenticate with Google or GitHub OAuth

**Startup Time**: ~15 minutes total

---

### 2.2 Backup & Restore Procedures

#### Backup Strategy

**Backup Frequency**: Daily at 02:00 UTC  
**Retention Period**: 30 days  
**Storage Location**: AWS S3 / Azure Blob Storage / Offsite NAS  
**Backup Type**: Full PostgreSQL dump + binary backup

#### Create On-Demand Backup

```bash
# PostgreSQL logical backup
pg_dump -h todomanager-db.prod -U todomanager_admin -F custom \
  -f "/backups/todomanager_$(date +%Y%m%d_%H%M%S).dump" todomanager_prod

# Verify backup
file /backups/todomanager_20260723_140000.dump
# Expected: PostgreSQL custom archive file

# Upload to S3
aws s3 cp /backups/todomanager_20260723_140000.dump \
  s3://todomanager-backups/postgres/ --storage-class GLACIER
```

#### Restore from Backup

**WARNING**: Restore operations are destructive. Verify backup filename and timestamp before proceeding.

```bash
# List available backups
aws s3 ls s3://todomanager-backups/postgres/

# Download backup (if remote)
aws s3 cp s3://todomanager-backups/postgres/todomanager_20260723_140000.dump \
  /tmp/todomanager_restore.dump

# Restore to target database
# WARNING: This will destroy all existing data in the target database!
pg_restore -h todomanager-db.prod -U todomanager_admin \
  -d todomanager_prod -c /tmp/todomanager_restore.dump

# Verify restore
psql -h todomanager-db.prod -U todomanager_admin -d todomanager_prod \
  -c "SELECT COUNT(*) as table_count FROM information_schema.tables WHERE table_schema='public';"

# Restart backend to clear any stale connections
systemctl restart todomanager-backend
```

#### Backup Verification

```bash
# Weekly backup verification (run every Friday)
# 1. Download latest backup
# 2. Restore to staging database
# 3. Run automated tests
# 4. Verify data integrity
# 5. Delete staging database
```

---

### 2.3 Scaling Procedures

#### Horizontal Scaling (Adding More Backend Instances)

**Current Architecture**: 1 backend instance (single point of failure)  
**Phase 11+ Roadmap**: Multi-instance with load balancer

**To Add Backend Instance**:

```bash
# 1. Provision new EC2 / VM instance
# 2. Install Node.js, Docker, dependencies
# 3. Deploy backend container
docker run -d \
  --name todomanager-backend-2 \
  -p 3002:3001 \
  --env-file .env.prod \
  todomanager/backend:latest

# 4. Register with load balancer
# 5. Run health checks
curl http://new-instance:3002/health

# 6. Configure auto-scaling rules (if using Kubernetes/ECS)
```

#### Vertical Scaling (Increasing Instance Resources)

**Current**: 2 CPU, 4 GB RAM (development)  
**Recommended for 100 concurrent users**: 4 CPU, 8 GB RAM  
**Recommended for 1000 concurrent users**: 8 CPU, 16 GB RAM

**Scaling Steps**:
1. Set up new instance with increased resources
2. Deploy current backend version
3. Run smoke tests
4. Update load balancer to point to new instance
5. Monitor for 24 hours
6. Decommission old instance if stable

#### Database Scaling

**Current**: Managed PostgreSQL on single instance  
**For High Availability**: Implement read replicas
- Primary (write): Production database
- Replica (read): Read-only instance for queries
- Failover: Automatic promotion of replica if primary fails

**RDS Setup**:
```bash
# Create read replica
aws rds create-db-instance-read-replica \
  --db-instance-identifier todomanager-prod-replica \
  --source-db-identifier todomanager-prod \
  --db-instance-class db.t3.small
```

---

### 2.4 Deployment Procedures

#### Standard Deployment Flow

```bash
# 1. Pull latest code
git clone https://github.com/organization/INI_ToDoManager.git
cd INI_ToDoManager
git checkout main

# 2. Run tests (must pass before deployment)
pnpm test
# Expected: 167/167 tests passing

# 3. Build Docker image
docker build -f apps/backend/Dockerfile -t todomanager/backend:1.0.0 apps/backend/
docker build -f apps/frontend/Dockerfile -t todomanager/frontend:1.0.0 apps/frontend/

# 4. Push to registry
docker push todomanager/backend:1.0.0
docker push todomanager/frontend:1.0.0

# 5. Deploy to production
# Via Kubernetes
kubectl apply -f deployment/backend-deployment.yaml
kubectl apply -f deployment/frontend-deployment.yaml

# Or via Docker Compose
docker-compose -f docker-compose.prod.yml up -d

# 6. Verify deployment
curl https://todomanager.prod/health
# Expected: { "status": "ok" }

# 7. Run smoke tests
pnpm test:e2e
# Expected: All tests pass

# 8. Monitor logs for 10 minutes
kubectl logs -f deployment/todomanager-backend
```

#### Rollback Procedure

**If deployment fails**: Rollback to previous version within 5 minutes

```bash
# 1. Identify previous version
docker images todomanager/backend | head -5

# 2. Revert to previous image
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d -f docker-compose.prod.stable.yml

# Or via Kubernetes
kubectl rollout undo deployment/todomanager-backend
kubectl rollout status deployment/todomanager-backend

# 3. Verify rollback
curl https://todomanager.prod/health

# 4. Notify team
# Post to #incidents channel with: rollback timestamp, reason, impact
```

---

## Part 3: Monitoring & Alerting Setup

### 3.1 Key Metrics to Monitor

**Application Metrics**:
- API response time (target: <200ms p95)
- Request throughput (requests per second)
- Error rate (target: <0.1%)
- WebSocket connections (active)
- Task search latency (target: <300ms)

**Database Metrics**:
- Connection count (should not approach max connections)
- Query latency (p95 < 100ms for normal queries)
- Disk usage (alert if > 80%)
- Transaction queue depth
- Lock wait time

**System Metrics**:
- CPU usage (alert if > 80%)
- Memory usage (alert if > 85%)
- Disk I/O (alert if > 80%)
- Network I/O

### 3.2 Alert Thresholds

| Alert | Threshold | Severity | Action |
|-------|-----------|----------|--------|
| API Response Time | p95 > 500ms | Warning | Check database, run queries |
| Error Rate | > 1% | Critical | Immediate investigation |
| Database Down | Connection refused | Critical | Page on-call engineer |
| WebSocket Disconnect | > 10% users | Warning | Check network, backend logs |
| CPU Usage | > 80% | Warning | Check for resource leaks |
| Disk Usage | > 90% | Critical | Emergency backup + cleanup |
| Session Failures | > 5/min | Warning | Check OAuth provider status |

### 3.3 Alerting Channels

**Critical (P1) Alerts**:
- PagerDuty (immediate notification to on-call engineer)
- SMS to designated engineer
- Slack #incidents channel

**Warning (P2) Alerts**:
- Slack #monitoring channel
- Email to team distribution list

**Info Alerts**:
- Slack #logs channel

---

## Part 4: Incident Response Procedures

### 4.1 Common Issues & Solutions

#### Issue: "Service Unavailable" (502 Bad Gateway)

**Symptoms**: Users cannot access application, HTTP 502 errors  
**Root Causes**: Backend crashed, network issue, database unreachable  
**Recovery Steps**:

```bash
# 1. Check backend health
curl http://backend-server:3001/health
# If connection refused: backend is down

# 2. Check if process is running
ps aux | grep "node"
# If not found: start backend
cd apps/backend && pnpm dev

# 3. Check database connectivity
psql -h $DATABASE_URL -c "SELECT 1"
# If connection refused: check database service
docker-compose ps postgres

# 4. Check logs
docker logs todomanager-backend
# Look for error patterns

# 5. Restart backend
systemctl restart todomanager-backend
docker restart todomanager-backend
# Or manually restart in terminal

# 6. Verify recovery
curl http://backend-server:3001/health
# Expected: 200 OK
```

**Escalation**: If unresolved after 5 minutes, page on-call database engineer

---

#### Issue: "High Database Lock Wait Time"

**Symptoms**: Queries slow, timeouts occurring  
**Cause**: Long-running transaction holding locks  
**Recovery Steps**:

```bash
# 1. Identify blocking queries
psql -h $DATABASE_URL -c "
  SELECT pid, usename, application_name, query, state, query_start
  FROM pg_stat_activity
  WHERE state != 'idle'
  ORDER BY query_start DESC;"

# 2. Identify blocking transaction
psql -h $DATABASE_URL -c "
  SELECT blocked_locks.pid AS blocked_pid,
         blocked_activity.usename AS blocked_user,
         blocking_locks.pid AS blocking_pid,
         blocking_activity.usename AS blocking_user,
         blocked_activity.query AS blocked_statement,
         blocking_activity.query AS blocking_statement
  FROM pg_catalog.pg_locks blocked_locks
  JOIN pg_catalog.pg_stat_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
  JOIN pg_catalog.pg_locks blocking_locks ON blocking_locks.locktype = blocked_locks.locktype
  WHERE NOT blocked_locks.granted AND blocking_locks.granted;"

# 3. Kill blocking transaction (if safe)
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE pid = <blocking_pid>;

# 4. Verify recovery
# Queries should complete normally
```

---

#### Issue: "Out of Memory" (OOM Killer)

**Symptoms**: Backend process crashes, erratic behavior  
**Cause**: Memory leak or high load  
**Recovery Steps**:

```bash
# 1. Check memory usage
free -h
ps aux --sort=-%mem | head -10

# 2. If Node process consuming > 80% RAM:
# Restart backend
systemctl restart todomanager-backend

# 3. If memory still high after restart:
# Check for memory leak in application logs
docker logs todomanager-backend | grep -i "memory\|leak"

# 4. For long-term: upgrade instance RAM or investigate memory leak
# Profile application
node --max-old-space-size=4096 apps/backend/dist/main.js
```

---

#### Issue: "WebSocket Connection Failures"

**Symptoms**: Real-time notifications not working, connection refused errors  
**Cause**: WebSocket port blocked, backend not listening  
**Recovery Steps**:

```bash
# 1. Verify backend is running
curl http://backend:3001/health

# 2. Check if WebSocket port is open
netstat -tuln | grep 3001
# Expected: LISTEN on 0.0.0.0:3001

# 3. Check firewall rules
sudo iptables -L -n | grep 3001
# May need to open port: sudo ufw allow 3001

# 4. Test WebSocket connection
wscat -c ws://backend:3001/socket.io/?EIO=4&transport=websocket

# 5. Check CORS configuration in backend
# Verify frontend URL is whitelisted in WS_ALLOWED_ORIGINS

# 6. Restart backend if needed
systemctl restart todomanager-backend
```

---

#### Issue: "OAuth Login Failing"

**Symptoms**: "Callback URL mismatch" or "Invalid credentials"  
**Cause**: Misconfigured OAuth app, expired credentials  
**Recovery Steps**:

```bash
# 1. Verify credentials in .env.local
grep GOOGLE_CLIENT_ID .env.local
grep GITHUB_CLIENT_ID .env.local

# 2. Verify callback URLs match OAuth provider configuration
# Google: https://console.cloud.google.com/apis/credentials
# Expected: https://todomanager.prod/api/auth/callback/google
# GitHub: https://github.com/settings/applications
# Expected: https://todomanager.prod/api/auth/callback/github

# 3. If URLs don't match, update OAuth app configuration
# (This requires access to OAuth provider console)

# 4. Test with curl
curl -X POST http://localhost:3001/auth/google \
  -H "Content-Type: application/json" \
  -d '{"googleId":"test","email":"test@example.com"}'

# 5. If still failing, restart backend to reload env variables
systemctl restart todomanager-backend
```

---

### 4.2 Escalation Path

**Level 1 - Self Service (1st responder)**:
- Check health endpoints
- Restart services
- Review recent logs
- **Escalate if**: Issue persists > 5 minutes

**Level 2 - Backend Engineer (on-call)**:
- Database investigation
- Application profiling
- Code review for regressions
- **Escalate if**: Requires architecture changes or external services

**Level 3 - Senior SRE / Infrastructure**:
- Network issues
- Cloud provider issues
- Database failover / recovery
- **Escalate if**: Multiple services affected, data loss risk

**Level 4 - Project Manager / Leadership**:
- Communication to stakeholders
- Incident post-mortem
- Customer notification
- Budget/resource decisions

---

## Part 5: On-Call Runbook (Quick Reference)

### Quick Diagnosis

**Step 1: Is the service responding?**
```bash
curl https://todomanager.prod/health
```

**If 200 OK**: Application is up, check specific feature  
**If timeout/refused**: Service is down, restart backend  
**If 5xx error**: Application error, check logs

---

**Step 2: What error are users seeing?**
- 502 Bad Gateway → Backend crashed
- 401 Unauthorized → Auth issue
- 500 Internal Server Error → Application bug
- Connection refused → Network/firewall

---

**Step 3: Check logs**
```bash
tail -100 /var/log/todomanager/backend.log | grep -i error
docker logs todomanager-backend | tail -50
```

---

**Step 4: Restart if needed**
```bash
systemctl restart todomanager-backend
docker restart todomanager-backend
```

---

**Step 5: If unresolved after 10 minutes, page L2 engineer**

---

### Critical Contacts

| Role | Name | Phone | Email | Slack |
|------|------|-------|-------|-------|
| On-Call L1 | [Name] | [Phone] | [Email] | @on-call-l1 |
| On-Call L2 (Backend) | [Name] | [Phone] | [Email] | @on-call-l2-backend |
| On-Call L3 (SRE) | [Name] | [Phone] | [Email] | @on-call-l3-sre |
| DB Administrator | [Name] | [Phone] | [Email] | @db-admin |
| Project Lead | [Name] | [Phone] | [Email] | @project-lead |

---

**Escalation Procedure**:
1. Start in #incidents Slack channel
2. Post: "Incident started: [brief description]"
3. Wait 2 minutes for L1 acknowledgment
4. If no response, page on-call engineer
5. Continue investigation in thread

---

## Part 6: Service Dependencies

### External Services

| Service | Purpose | Provider | SLA | Fallback |
|---------|---------|----------|-----|----------|
| Google OAuth | User authentication | Google Cloud | 99.95% | GitHub OAuth |
| GitHub OAuth | User authentication | GitHub | 99.95% | Google OAuth |
| DNS | Domain resolution | Route 53 / CloudFlare | 99.99% | None (critical) |
| CDN | Static asset delivery | CloudFront / CloudFlare | 99.99% | Direct origin |

### Database Dependencies

| Dependency | Version | Critical | Alternative |
|------------|---------|----------|-------------|
| PostgreSQL | 14+ | Yes | None (data layer) |
| Redis | 6+ | No | In-memory sessions (degraded) |
| Node.js | 18.17+ | Yes | None |

### Port & Network Requirements

```
Client (Port 443)
    ↓ HTTPS
Frontend (Port 3000)
    ↓ HTTPS/WSS (Port 443)
Backend (Port 3001)
    ↓ TCP
PostgreSQL (Port 5432)
Redis (Port 6379)
```

---

## Part 7: Compliance & Security

### Data Retention Policy

- **User Accounts**: Retained indefinitely (user can request deletion)
- **Projects**: Deleted when user deletes account
- **Tasks**: Deleted when user deletes account or task is deleted
- **Notifications**: Retained 30 days, then archived
- **Audit Logs**: Retained 90 days for security review
- **Session Data**: Redis TTL 24 hours

### Sensitive Data Handling

**NEVER**:
- Log user passwords, tokens, or OAuth credentials
- Store credentials in code repositories
- Share production database dumps with non-authorized personnel
- Commit `.env.local` files to version control

**ALWAYS**:
- Use secrets manager for production credentials
- Encrypt data in transit (HTTPS/WSS)
- Use parameterized queries (prevent SQL injection)
- Validate all user input
- Rotate secrets quarterly
- Audit access logs monthly

### Compliance Checklist

- ✅ GDPR: User data can be exported/deleted
- ✅ Encryption: TLS 1.2+ for all connections
- ✅ Authentication: OAuth 2.0, no hardcoded credentials
- ✅ Authorization: Multi-user data isolation verified
- ✅ Backup: Daily backups retained 30 days
- ✅ Audit Trail: All OAuth logins logged
- ✅ Privacy Policy: Available on website

---

## Part 8: Change Management

### Approval Workflow

**For Production Changes**:

1. **Request**: Create JIRA ticket or GitHub issue
2. **Review**: Code review + approval (2 reviewers minimum)
3. **Testing**: Automated tests must pass (100% coverage)
4. **Approval**: Product owner / Tech lead approval
5. **Scheduling**: Schedule deployment window
6. **Notification**: Notify stakeholders
7. **Deployment**: Execute deployment with rollback plan
8. **Verification**: Run smoke tests
9. **Documentation**: Update deployment log

### Deployment Windows

**Maintenance Windows** (Planned):
- Weekdays: 2:00 AM - 4:00 AM UTC (avoid peak hours)
- Emergency: 24/7 for critical security patches

**Blackout Dates** (No deployments):
- Friday evening (avoid weekend incidents)
- Major holidays
- End of month (financial reporting period)

### Communication Template

```
Subject: Scheduled Maintenance - Personal To-Do Manager

Maintenance Window: [DATE] [TIME-TIME] UTC
Expected Impact: [Specify: "No downtime" or "X minutes of unavailability"]
Changes: [Brief description]
Rollback Plan: [How we'll recover if issues occur]

We appreciate your patience.
```

---

## Part 9: Success Metrics & SLO

### Service Level Objectives (SLO)

| Metric | Target | Measurement | Alert Threshold |
|--------|--------|-------------|------------------|
| Availability | 99.5% | Uptime % per month | < 99% for 1 hour |
| Response Time (p95) | < 200ms | API endpoints | > 500ms sustained |
| Error Rate | < 0.5% | 5xx errors | > 1% sustained |
| WebSocket Uptime | 99% | Real-time connection | < 95% for 10 min |

### Monthly Review

**1st Friday of each month**:
1. Review SLO metrics
2. Identify incidents
3. Plan improvements
4. Update documentation
5. Stakeholder communication

---

## Appendix: Quick Reference Commands

```bash
# Backend startup
cd apps/backend && pnpm dev

# Frontend startup
cd apps/frontend && pnpm dev

# Run all tests
pnpm test

# Check health
curl http://localhost:3001/health

# Database connection
psql -h localhost -U postgres -d todomanager

# Docker status
docker-compose ps

# Backend logs
docker logs todomanager-backend -f

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9

# Restart all services
docker-compose restart
```

---

**Document Version**: 1.0  
**Last Updated**: 2026-07-23  
**Next Review Date**: 2026-09-23  
**Owner**: [DevOps/SRE Team]
