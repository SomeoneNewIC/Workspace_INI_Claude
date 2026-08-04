# Non-Functional Requirements

## Performance Requirements

### Response Time Requirements

| Operation | Target (p95) | Maximum (p99) | Rationale |
|-----------|:----------:|:----------:|-----------|
| Create Task | 300ms | 800ms | User expects immediate feedback |
| Retrieve Task List (50 items) | 200ms | 500ms | Core operation, frequent |
| Delete Task | 300ms | 800ms | Common operation |
| Complete Task Toggle | 300ms | 800ms | High frequency, must feel responsive |
| Search/Filter (50 items) | 200ms | 400ms | User expects snappy search |
| Real-time Sync (Socket.IO) | 500ms | 1000ms | Cross-device sync is critical feature |
| Page Load (Dashboard) | 1.5s | 2.5s | First meaningful paint |
| Asset Load (JS/CSS bundle) | 800ms | 1200ms | Modern browsers, fast networks |

### Database Query Performance

- Single task retrieval: < 50ms
- List query with 1 filter: < 150ms
- List query with 5 filters: < 250ms
- Search across 10k tasks: < 300ms
- All operations use indexed queries (no full table scans)

### Resource Usage

- Frontend bundle size: ≤ 250KB (gzipped)
- Initial HTML: ≤ 50KB
- No render blocking resources > 100KB
- Memory usage (client): ≤ 100MB for typical user (1000 tasks)
- Memory usage (server): ≤ 50MB per concurrent user connection

---

## Scalability Requirements

### Concurrent Users

- **MVP Launch**: 100 concurrent connections
- **Quarter 1**: 500 concurrent connections
- **Year 1**: 2,000 concurrent connections

### Data Growth

- **Per User Task Limit**: 10,000 tasks (soft limit, warn at 5,000)
- **Task History/Audit**: Not stored in MVP (delete = permanent)
- **Media Attachments**: Not supported in MVP
- **Database Growth**: 1KB per task (metadata + indices)

### Storage Strategy

- PostgreSQL with replication for reliability
- No archival strategy in MVP (all tasks kept)
- Backup: Daily automated backups, 30-day retention
- Disaster Recovery: RTO 1 hour, RPO 15 minutes

---

## Availability & Reliability

### Uptime SLA

- **Target**: 99.5% availability in MVP (142 minutes downtime/month acceptable)
- **Maintenance Windows**: Sunday 2-4 AM UTC (max 2 hours/week)
- **Planned Downtime**: Scheduled 1 week in advance, max 4 hours/month

### Error Handling

- **4xx Errors**: Clear user-facing error messages
- **5xx Errors**: Generic message + error ID for support, logged for investigation
- **Graceful Degradation**: Read-only mode if writes fail; queued for retry
- **Circuit Breaker**: Disable features (not core task ops) if dependencies fail

### Disaster Recovery

- **Automated Backups**: PostgreSQL dumps every 6 hours
- **Backup Verification**: Weekly restore test to staging
- **Failover**: Manual failover to standby within 1 hour
- **Data Loss**: Maximum 6-hour window for unrecovered data
- **MTTR** (Mean Time To Recovery): < 60 minutes for critical outages

---

## Security Requirements

### Authentication & Authorization

- **Authentication Method**: OAuth 2.0 (Google, GitHub)
- **Session Duration**: 30 days inactivity timeout
- **Session Storage**: Secure HTTP-only cookies (SameSite=Strict)
- **Authorization Model**: User can only access their own tasks
- **RBAC**: Single user role; no role hierarchy in MVP

### Data Protection

- **Transport Security**: TLS 1.3+ for all communications
- **Database Encryption**: Encrypted at rest using PostgreSQL pgcrypto
- **Field Encryption**: Sensitive fields (email, OAuth tokens) encrypted
- **Password Security**: Not applicable (OAuth only, no passwords)
- **Secret Management**: Environment variables for API keys, Vault for secrets
- **CORS**: Restrictive policy; only frontend origin allowed

### Privacy & Compliance

- **Data Ownership**: Users own their task data
- **Data Deletion**: User can delete account; all tasks deleted within 24 hours
- **GDPR Compliance**: Right to export, right to delete implemented
- **Privacy Policy**: Published before MVP release
- **Terms of Service**: Published before MVP release
- **No Tracking**: No third-party analytics, no tracking pixels
- **Cookie Consent**: OAuth session cookie only, no consent required

### Input Validation & Sanitization

- **Title**: 1-200 characters, no script injection vectors
- **Description**: ≤ 500 characters, sanitized to prevent XSS
- **Tags**: 1-50 characters each, alphanumeric + hyphens
- **Due Date**: Valid ISO date, no dates > 10 years in future
- **Priority**: Enum (Low, Medium, High) only
- **All Inputs**: Server-side validation required; client-side for UX

### SQL Injection Prevention

- **Query Builder**: Use Prisma ORM (parameterized queries)
- **No Raw SQL**: Except for migrations (reviewed)
- **Prepared Statements**: All database queries

### OWASP Top 10 Mitigations

1. **Broken Access Control**: User-scoped queries, verified on server
2. **Cryptographic Failures**: TLS 1.3+, encrypted at rest
3. **Injection**: Parameterized queries, input validation
4. **Insecure Design**: Privacy-first architecture, minimal data collection
5. **Security Misconfiguration**: Infrastructure as code, security checklist
6. **Vulnerable Components**: Regular npm audit, dependency updates
7. **Authentication Failure**: OAuth 2.0, 30-day session timeout
8. **Software/Data Integrity**: Signed API responses, integrity checks
9. **Logging & Monitoring**: Central logging, alerting on suspicious activity
10. **SSRF**: No external resource fetching in MVP

---

## Usability & Accessibility

### Usability Standards

- **Time to First Task**: ≤ 3 minutes for new user
- **Task Creation Time**: ≤ 10 seconds for experienced user
- **Findability**: Any feature discoverable in ≤ 3 clicks
- **Error Recovery**: User can undo or recover from mistakes
- **Consistency**: Consistent UI patterns across application

### Accessibility (WCAG 2.1 Level AA)

#### Visual

- Contrast Ratio: ≥ 4.5:1 for normal text, ≥ 3:1 for large text
- Color Not Only Indicator: Status also shown via text/icon
- Zoom Support: Page readable at 200% zoom
- Responsive Text: Readable without horizontal scroll at 200% zoom

#### Keyboard Navigation

- All functionality keyboard accessible
- Focus visible (≥ 3px outline)
- Tab order logical and predictable
- No keyboard trap
- Shortcuts available: Ctrl+N (new), Delete (remove), Enter (confirm)

#### Screen Reader Support

- All images have alt text or aria-hidden="true"
- Form labels associated with inputs
- Headings use semantic hierarchy (h1, h2, h3)
- ARIA live regions for real-time updates
- Landmarks: nav, main, contentinfo properly marked
- Skip to main content link available

#### Motor Control

- Touch targets ≥ 44x44px on mobile
- No time-dependent interactions
- Alternative to drag-and-drop provided
- Error prevention for destructive actions

#### Cognitive

- Simple, consistent language
- Clear instructions for complex operations
- Confirmation before destructive actions
- Helpful error messages
- Logical information architecture

---

## Maintainability & Code Quality

### Code Standards

- **Language**: TypeScript (strict mode enabled)
- **Linting**: ESLint with Airbnb config + custom rules
- **Formatting**: Prettier (enforced via pre-commit hook)
- **Type Coverage**: 95%+ of code typed, no `any` allowed
- **Comments**: Only for non-obvious logic, no redundant comments
- **Naming**: Self-documenting variable/function names

### Testing Requirements

| Test Type | Coverage | Target |
|-----------|:--------:|:-------:|
| Unit Tests | Backend APIs, utilities | 80% |
| Integration Tests | Database queries, API endpoints | 70% |
| E2E Tests | Critical user workflows | Core 10 workflows |
| Visual Regression | Component library | All shadc/ui components |

- **Test Execution**: All tests pass before merge
- **Performance Tests**: API response time tracked in CI
- **Accessibility Tests**: Automated WCAG checks on pull requests

### CI/CD Pipeline

- **Build**: Successful on all commits
- **Linting**: Pass on all commits
- **Type Check**: Pass on all commits
- **Tests**: Pass on all commits
- **Coverage**: Report on all commits
- **Security Scan**: Weekly dependency audit + monthly SAST

### Documentation

- **README**: Setup, architecture overview, contribution guide
- **API Documentation**: OpenAPI/Swagger spec for all endpoints
- **Database Schema**: ERD and migration history
- **Deployment Guide**: Step-by-step production deployment
- **Runbook**: Common operational tasks and troubleshooting

---

## Browser & Device Support

### Browser Support

| Browser | Version | Desktop | Mobile |
|---------|:-------:|:-------:|:-------:|
| Chrome | Latest 2 | ✓ | ✓ |
| Firefox | Latest 2 | ✓ | ✓ |
| Safari | Latest 2 | ✓ | ✓ |
| Edge | Latest 2 | ✓ | ✗ |
| Mobile Safari | iOS 14+ | - | ✓ |
| Chrome Mobile | Latest | - | ✓ |

### Device Support

- **Desktop**: 1024x768 and larger
- **Tablet**: iPad (768x1024) and larger
- **Mobile**: iPhone 12+ (375px), Android (320px+)
- **Screen Readers**: NVDA, JAWS, VoiceOver

---

## Infrastructure & Deployment

### Hosting Requirements

- **Frontend**: Vercel (Next.js native), CDN with global coverage
- **Backend**: AWS EC2 (2x t3.large for redundancy) or containerized
- **Database**: AWS RDS PostgreSQL (multi-AZ)
- **Cache**: Redis for session management, rate limiting
- **DNS**: Route53 with health checks
- **SSL/TLS**: Certificate auto-renewal (Let's Encrypt or AWS)

### Environment Management

- **Development**: Local database, hot reload
- **Staging**: Production-like, separate data
- **Production**: HA setup, automated backups, monitoring

### Monitoring & Observability

- **Logging**: Structured JSON logs, centralized in ELK/Datadog
- **Metrics**: Application metrics (request rate, errors, latency)
- **Tracing**: Distributed tracing for request flow
- **Alerting**: PagerDuty integration for critical issues
- **Dashboard**: Real-time health status visible to team

---

## Compatibility & Integration

### Third-Party Service Requirements

- **Google OAuth**: OAuth 2.0 client ID/secret management
- **GitHub OAuth**: OAuth 2.0 client ID/secret management
- **Email**: Optional (future feature), Sendgrid or AWS SES
- **Analytics**: Optional (future feature), privacy-respecting tool (not Google Analytics)

### External API Reliability

- **Google OAuth**: 99.9% availability SLA
- **GitHub OAuth**: 99.9% availability SLA
- **Application Graceful Degradation**: Continues with cached tokens if provider unavailable

---

## Compliance & Legal

### Data Residency

- **MVP**: All data in single region (us-east-1)
- **GDPR**: Compliant with privacy requirements
- **No HIPAA/PCI**: Not handling protected health info or payment data

### Audit & Logging

- **Access Logs**: User authentication events logged
- **Change Logs**: Task modification events logged
- **Retention**: 90 days for access logs, 365 days for change logs
- **Immutable Logs**: Cannot be modified once written

---

## Localization & Internationalization (Out of MVP)

- **Language**: English only in MVP
- **Future**: Spanish, French, German planned for v1.1
- **Date/Time**: Uses user's system locale
- **Currency**: Not applicable (MVP)

---

## SLA Summary

| Metric | Target | Consequence |
|--------|:------:|-------------|
| Uptime | 99.5% | Incident review if < 99% |
| Response Time (p95) | 500ms | Investigation required if sustained > 1s |
| Data Loss | Zero | All hands incident response |
| Security Breach | Zero | Public disclosure within 72 hours |
| Mean Time to Recovery | 60 minutes | Incident post-mortem if > 2 hours |

