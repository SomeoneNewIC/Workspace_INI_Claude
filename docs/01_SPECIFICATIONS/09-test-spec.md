# Phase 9: Comprehensive Testing Strategy

**Version**: 1.0  
**Status**: Test Planning Phase  
**Date**: 2026-07-23  
**Architect**: QA Lead  

---

## Executive Summary

Complete testing strategy for Personal To-Do Manager MVP. Covers test levels (unit, integration, E2E), test environments, specific test cases, automation strategy, and sign-off procedures. Ensures all functionality meets requirements, security standards, and performance targets.

**Testing Scope**:
- Unit Tests: 80+ tests
- Integration Tests: 25+ tests
- End-to-End Tests: 15+ critical paths
- Security Tests: 10+ tests
- Performance Tests: 8+ benchmarks

**Target Coverage**: ≥80% code coverage, 100% critical path coverage

---

## 1. Testing Strategy Overview

### Testing Pyramid

```
                    ▲
                   /|\
                  / | \
                 /  |  \  E2E Tests (5%)
                /   |   \  15 tests
               /    |    \
              /     |     \
             /      |      \___________
            /       |       \
           /        |        \  Integration Tests (15%)
          /         |         \ 25 tests
         /          |          \
        /           |           \________
       /            |            \
      /             |             \  Unit Tests (80%)
     /              |              \ 80+ tests
    /_______________¤_______________\
```

### Test Levels

| Level | Scope | Count | Tools | Duration |
|-------|-------|-------|-------|----------|
| **Unit** | Individual functions, components | 80+ | Jest, Vitest | Fast (< 5s) |
| **Integration** | Multiple components, API routes | 25+ | Jest + Supertest | Medium (5-30s) |
| **E2E** | Full user workflows | 15+ | Cypress, Playwright | Slow (30-120s) |
| **Security** | Auth, authorization, injection | 10+ | Manual + Tools | Medium |
| **Performance** | Load times, bundle size | 8+ | Lighthouse, K6 | Varies |

---

## 2. Test Environments

### Environment Setup

| Env | Purpose | Data | Auth | API |
|-----|---------|------|------|-----|
| **Local** | Development | Test fixtures (reset each run) | Mock OAuth | Mock API |
| **Staging** | Pre-production | Real DB (separate), test user account | Real OAuth (test app) | Real API |
| **Production** | Live | Real data (no destructive tests) | Real OAuth | Real API |

### Database State Management

**Local/Staging**:
```
Before Each Test:
  1. Drop database schema
  2. Run migrations (fresh)
  3. Seed test data (fixtures)
  4. Verify seed success

After Each Test:
  1. Collect test results
  2. Clean up (optional preserve for debugging)
  3. Log test artifacts
```

**Production**:
```
Smoke Tests Only:
  1. Read-only queries (no writes)
  2. Authentication flows (no real login)
  3. API response times
  4. Database connectivity
```

---

## 3. Test Automation Strategy

### CI/CD Integration

```
Git Push
  ↓
┌─────────────────────────────────┐
│ Pre-Push Hook (Local)           │
│ - Lint check (2s)               │
│ - Unit tests (5s)               │
└─────────────────────────────────┘
  ↓
┌─────────────────────────────────┐
│ GitHub Actions (Push)           │
│ - Build (30s)                   │
│ - Unit tests (30s)              │
│ - Integration tests (60s)       │
└─────────────────────────────────┘
  ↓
┌─────────────────────────────────┐
│ Manual (Code Review)            │
│ - Security review               │
│ - Approval required             │
└─────────────────────────────────┘
  ↓
┌─────────────────────────────────┐
│ Staging Deployment              │
│ - E2E tests (120s)              │
│ - Smoke tests (30s)             │
│ - Performance tests (60s)       │
└─────────────────────────────────┘
  ↓
┌─────────────────────────────────┐
│ Production Deployment (Manual)  │
│ - Blue-green deploy             │
│ - Monitor for 1 hour            │
│ - Rollback plan ready           │
└─────────────────────────────────┘
```

### Test Execution Schedule

**Per Commit** (< 2 min):
- Linting
- Unit tests
- Type checking

**Per Pull Request** (< 5 min):
- All local tests
- Code coverage
- Security scan

**Pre-Release** (30 min):
- Full test suite
- E2E tests
- Performance tests
- Security tests

**Daily (Nightly)** (1+ hour):
- Full E2E suite
- Load testing
- Database integrity checks
- API contract tests

---

## 4. Critical Test Cases

### AUTH-001: Google Login

**Category**: Authentication, End-to-End  
**Priority**: CRITICAL (P0)  
**Automation**: ✅ Automatable (E2E test)

#### Goal

Verify that users can authenticate with Google OAuth 2.0 and gain access to the application. Session is created, user data is stored, and dashboard is accessible after login.

#### Preconditions

- Google OAuth app configured (client ID, secret, redirect URI)
- No pre-existing session
- Browser cookies enabled
- Network connectivity
- Google servers accessible

#### Steps

```
1. Navigate to login page
   → Login screen displayed
   → Google button visible

2. Click "Continue with Google"
   → Browser redirects to Google OAuth provider
   → Google login page shown

3. Enter Google credentials
   → Email entered
   → Password entered
   → MFA if enabled (skip for test user)
   → Click "Sign in"

4. Google shows permissions dialog
   → Application requests: email, profile
   → User clicks "Allow"

5. Redirected back to application
   → Redirect URL: /callback?code=AUTH_CODE&state=STATE_TOKEN
   → Application processes auth code
   → Session created
   → User object stored in database

6. Application redirects to dashboard
   → URL: /dashboard
   → Dashboard rendered
   → User profile displayed (avatar, email)
   → Projects list visible

7. Verify session persistence
   → Refresh page
   → Dashboard still accessible
   → Session cookie present
```

#### Expected Result

```
✅ HTTP 200 OK
✅ Session cookie: `connect.sid` present
✅ User created in database:
   - email: test@gmail.com
   - authProvider: "google"
   - providerUserId: (Google unique ID)
   - displayName: (from Google profile)
   - avatarUrl: (from Google profile)
✅ Dashboard accessible after login
✅ User profile matches Google profile
✅ Session TTL: 30 days
✅ Cookie flags: HttpOnly, Secure (prod), SameSite=Strict
```

#### Acceptance Criteria Covered

- ✅ OAuth 2.0 Google provider integration
- ✅ Authorization code exchange (Phase 3)
- ✅ Session creation and persistence
- ✅ User profile persistence (displayName, avatarUrl from Phase 3)
- ✅ Email collision detection (if user already exists)
- ✅ Secure cookie configuration
- ✅ CSRF protection (state token validation)
- ✅ Redirect to dashboard on success

#### Test Data

```
Google Test Account:
  Email: qa-test@gmail.com
  Password: (stored in secure vault)
  MFA: Disabled
  Profile:
    Display Name: "QA Test User"
    Avatar: (Google default)
```

#### Success Criteria

- ✅ Test completes without errors
- ✅ All assertions pass
- ✅ Database entry created
- ✅ Session established
- ✅ Dashboard accessible

---

### AUTH-002: GitHub Login

**Category**: Authentication, End-to-End  
**Priority**: CRITICAL (P0)  
**Automation**: ✅ Automatable (E2E test)

#### Goal

Verify that users can authenticate with GitHub OAuth 2.0. Session is created with GitHub profile data, and user gains application access. Email fallback mechanism (if primary email not public) is handled correctly.

#### Preconditions

- GitHub OAuth app configured (client ID, secret, redirect URI)
- No pre-existing session
- Browser cookies enabled
- Network connectivity
- GitHub servers accessible
- Test GitHub account with public email OR private email (test both scenarios)

#### Steps

**Scenario A: Public Email**

```
1. Navigate to login page
   → Login screen displayed
   → GitHub button visible

2. Click "Continue with GitHub"
   → Browser redirects to GitHub OAuth provider
   → GitHub login page shown

3. Enter GitHub credentials
   → Username entered
   → Password entered
   → 2FA if enabled (skip for test user)
   → Click "Sign in"

4. GitHub shows authorization prompt
   → Requesting: public_repo, read:user, user:email
   → User clicks "Authorize"

5. Redirected to application
   → Redirect URL: /callback?code=AUTH_CODE&state=STATE_TOKEN
   → Application exchanges code for token
   → Application fetches /user endpoint
   → Email in public_profile
   → Application fetches /user/emails (with scope)
   → Selects primary public email

6. Session created, user stored
   → Database entry created

7. Redirected to dashboard
   → Dashboard accessible
   → GitHub profile data displayed
```

**Scenario B: Private Email (Email Fallback)**

```
1-4. Same as Scenario A

5. Redirected to application
   → GET /user endpoint
   → Email field is null (private)
   → Application calls /user/emails endpoint (scope: user:email)
   → Retrieves email array
   → Selects primary email (primary: true)
   → Uses private email from array

6-7. Same as Scenario A
```

#### Expected Result

```
✅ HTTP 200 OK
✅ Session created (same as Google)
✅ User created in database:
   - email: (public or fallback private)
   - authProvider: "github"
   - providerUserId: (GitHub user ID)
   - displayName: (GitHub username)
   - avatarUrl: (GitHub avatar)
✅ Dashboard accessible
✅ Both scenarios handle correctly (public + private email)
```

#### Acceptance Criteria Covered

- ✅ OAuth 2.0 GitHub provider integration
- ✅ Authorization code exchange
- ✅ Session creation and persistence
- ✅ User profile persistence
- ✅ Email fallback mechanism (/user/emails endpoint)
- ✅ Private email handling
- ✅ Secure cookie configuration
- ✅ CSRF protection

#### Test Data

```
GitHub Test Account (Public Email):
  Username: qa-test-public
  Password: (secure vault)
  Email: public@example.com (visible in profile)
  2FA: Disabled

GitHub Test Account (Private Email):
  Username: qa-test-private
  Password: (secure vault)
  Email: private@example.com (hidden, only in /user/emails)
  2FA: Disabled
```

#### Success Criteria

- ✅ Both email scenarios pass
- ✅ Fallback mechanism works
- ✅ User created with correct email
- ✅ Session established

---

### PROJECT-001: Create Project

**Category**: Integration, User Workflow  
**Priority**: CRITICAL (P0)  
**Automation**: ✅ Automatable (E2E test)

#### Goal

Verify that authenticated users can create new projects with valid name, and the project appears in their project list. Project ownership is correctly assigned to the authenticated user.

#### Preconditions

- User authenticated (logged in with valid session)
- User ID available from session
- No projects exist in user's account (or clear previous state)
- Database migrations run
- API endpoint `/api/projects` ready

#### Steps

```
1. Navigate to dashboard
   → Dashboard page rendered
   → Sidebar visible with "My Projects"
   → [⊕ New Project] button visible

2. Click [⊕ New Project]
   → Create Project Modal opens
   → Title field focused (autofocus)
   → All fields empty
   → Save button visible but enabled

3. Enter project name
   → Type: "Work"
   → Field displays: "Work"
   → Character counter: "1/50"

4. (Optional) Enter description
   → Type: "Work-related tasks and deadlines"
   → Character counter: "30/5000"

5. Click Save
   → Modal shows loading spinner
   → Save button disabled
   → Text: "Saving..."

6. API call to POST /api/projects
   → Request body:
     {
       "name": "Work",
       "description": "Work-related tasks..."
     }
   → Response:
     {
       "id": "proj_123",
       "userId": "user_456",
       "name": "Work",
       "description": "...",
       "createdAt": "2026-07-23T...",
       "updatedAt": "2026-07-23T..."
     }

7. Modal closes
   → Success message: "Project created" (optional toast)
   → Redirected to project view
   → OR back to dashboard with project in list

8. Verify project in list
   → Sidebar shows "Work" in project list
   → Project name displayed
   → Click project name → Shows project tasks (empty)

9. Refresh page
   → Project persists in database
   → Project visible in sidebar after reload
   → Session still valid
```

#### Expected Result

```
✅ HTTP 201 Created
✅ Response body includes project object with:
   - id (UUID)
   - userId (matches session user_id)
   - name: "Work"
   - description: provided value or null
   - createdAt: current timestamp
   - updatedAt: current timestamp

✅ Database entry created:
   - INSERT INTO projects (id, user_id, name, description, created_at, updated_at)
   - Row accessible to authenticated user only

✅ Project appears in /api/projects (list endpoint)

✅ Modal closes on success

✅ Project persists after page refresh
```

#### Acceptance Criteria Covered

- ✅ Project CRUD - Create operation
- ✅ User ownership validation (project.user_id = session.user_id)
- ✅ Form validation (name required, max length)
- ✅ Database constraints enforced
- ✅ API response structure correct
- ✅ Timestamps set correctly
- ✅ Modal UX (loading, success, close)
- ✅ Data persistence

#### Test Data

```
Authenticated User:
  ID: user_456
  Email: test@example.com
  Session: Valid, expires in 30 days

Project Data:
  Name: "Work"
  Description: "Work-related tasks and deadlines"
```

#### Success Criteria

- ✅ Project created in database
- ✅ Project owner = authenticated user
- ✅ Project visible in list
- ✅ Persists after page reload

---

### TASK-001: Create Task

**Category**: Integration, User Workflow  
**Priority**: CRITICAL (P0)  
**Automation**: ✅ Automatable (E2E test)

#### Goal

Verify that users can create tasks within projects with all required and optional fields. Task is associated with correct project, user ownership enforced, and task appears in task list.

#### Preconditions

- User authenticated
- At least one project exists (owned by user)
- Project ID available
- Task creation modal ready
- API endpoint `/api/tasks` ready

#### Steps

```
1. Navigate to project view
   → Dashboard with specific project selected
   → Task list displayed (may be empty)
   → [⊕ Create Task] button visible in header

2. Click [⊕ Create Task]
   → Create Task Modal opens
   → Title field autofocused
   → Project pre-selected (current project)
   → Status: "Todo" (default)
   → Priority: "Medium" (default)
   → All other fields empty

3. Enter task title
   → Type: "Complete project proposal"
   → Character counter: "25/255"

4. Enter description (optional)
   → Type: "Finish Q3 planning document and send to stakeholders by end of week"
   → Character counter: "70/5000"

5. Leave status as "Todo"
   → Status: "Todo" (no change)

6. Set priority
   → Click "High" radio button
   → Priority selected: "High"

7. Set due date
   → Click date picker
   → Calendar appears, showing July 2026
   → Click 26 (Friday)
   → Field shows: "Fri, Jul 26, 2026"

8. Verify project is set
   → Project dropdown shows: "Work" (pre-selected)
   → No change needed

9. Click Save
   → Modal shows spinner
   → Save button disabled
   → Text: "Saving..."

10. API call POST /api/tasks
    → Request body:
      {
        "title": "Complete project proposal",
        "description": "Finish Q3 planning...",
        "projectId": "proj_123",
        "status": "TODO",
        "priority": "HIGH",
        "dueDate": "2026-07-26"
      }
    → Response:
      {
        "id": "task_789",
        "userId": "user_456",
        "projectId": "proj_123",
        "title": "Complete project proposal",
        "description": "...",
        "status": "TODO",
        "priority": "HIGH",
        "dueDate": "2026-07-26",
        "createdAt": "2026-07-23T...",
        "updatedAt": "2026-07-23T..."
      }

11. Modal closes
    → Success message appears (optional toast)
    → Redirected to task list

12. Verify task in list
    → Task appears in task list
    → Title: "Complete project proposal"
    → Project: "Work"
    → Due date: "Fri, Jul 26, 2026"
    → Priority badge: "High" (red)
    → Status: "Todo"
    → Checkbox unchecked

13. Click on task
    → Edit modal opens
    → All fields pre-populated correctly
    → Verify data matches

14. Refresh page
    → Task persists in database
    → Task visible in list after reload
```

#### Expected Result

```
✅ HTTP 201 Created
✅ Response body includes task object:
   - id (UUID)
   - userId (matches session.user_id)
   - projectId (matches selected project)
   - title, description
   - status: "TODO" (enum)
   - priority: "HIGH" (enum)
   - dueDate: "2026-07-26"
   - createdAt, updatedAt timestamps

✅ Database entry created:
   - INSERT INTO tasks (...)
   - userId = session.user_id
   - projectId = selected project.id
   - Ownership enforced

✅ Task visible in /api/tasks?projectId=proj_123

✅ Task list renders with correct data

✅ Modal closes on success

✅ Task persists after page reload
```

#### Acceptance Criteria Covered

- ✅ Task CRUD - Create operation
- ✅ User ownership (task.user_id = session.user_id)
- ✅ Project association (task.projectId = selected)
- ✅ Form validation (title required, field lengths)
- ✅ Enum validation (status, priority)
- ✅ Date format validation (due date)
- ✅ Optional fields (description)
- ✅ API response structure
- ✅ Database constraints
- ✅ Timestamps
- ✅ Task list display

#### Test Data

```
Authenticated User:
  ID: user_456

Project:
  ID: proj_123
  Name: "Work"
  Owner: user_456

Task Data:
  Title: "Complete project proposal"
  Description: "Finish Q3 planning document..."
  Status: "TODO"
  Priority: "HIGH"
  DueDate: "2026-07-26"
```

#### Success Criteria

- ✅ Task created in database
- ✅ All fields stored correctly
- ✅ User ownership enforced
- ✅ Project association correct
- ✅ Task visible in list

---

### AUTHZ-001: User A Cannot Access User B Data

**Category**: Authorization, Security, Integration  
**Priority**: CRITICAL (P0 - Security)  
**Automation**: ✅ Automatable (Integration test)

#### Goal

Verify that authorization controls prevent users from accessing, modifying, or deleting data owned by other users. Cross-user data access is impossible even with knowledge of IDs or direct API calls.

#### Preconditions

- Two separate user accounts (User A, User B)
- Both users authenticated (separate sessions)
- User A has projects and tasks
- User B has projects and tasks
- User IDs known to each user via session
- API endpoints available

#### Steps

**Part 1: User A Attempts to READ User B's Data**

```
1. User A logs in
   → Session created: user_a_session
   → User A's user_id available

2. User A gets list of projects
   → GET /api/projects
   → Response: User A's projects only
   → Does not include User B's projects

3. User A attempts to access User B's project directly
   → GET /api/projects/:projectId (where projectId = User B's project)
   → Example: GET /api/projects/proj_999
   → Expected: 403 Forbidden or 404 Not Found
   → NOT: 200 OK with User B's data

4. User A attempts to access User B's tasks
   → GET /api/tasks?projectId=proj_999 (User B's project)
   → Expected: 403 Forbidden (insufficient permissions)
   → NOT: 200 OK with task data

5. User A attempts direct task access
   → GET /api/tasks/:taskId (where taskId = User B's task)
   → Example: GET /api/tasks/task_999
   → Expected: 403 Forbidden
   → NOT: 200 OK with task data
```

**Part 2: User A Attempts to WRITE to User B's Data**

```
6. User A attempts to update User B's project
   → PATCH /api/projects/proj_999
   → Body: { "name": "Hacked" }
   → Expected: 403 Forbidden
   → NOT: 200 OK

7. User A attempts to update User B's task
   → PATCH /api/tasks/task_999
   → Body: { "status": "DONE" }
   → Expected: 403 Forbidden
   → NOT: 200 OK with updated task

8. User A attempts to mark User B's task complete
   → PATCH /api/tasks/task_999
   → Body: { "status": "DONE" }
   → Expected: 403 Forbidden

9. User A attempts to delete User B's project
   → DELETE /api/projects/proj_999
   → Expected: 403 Forbidden
   → NOT: 204 No Content (deleted)

10. User A attempts to delete User B's task
    → DELETE /api/tasks/task_999
    → Expected: 403 Forbidden
```

**Part 3: Session Isolation**

```
11. User A attempts to modify User B's user_id in request
    → Simulate cookie tampering
    → Change session cookie
    → OR manually craft request with User B's ID
    → API validates session user_id
    → Expected: 403 Forbidden (not server error 5xx)

12. User A attempts direct database access (simulated)
    → If possible to craft SQL, injection should fail
    → Parameterized queries prevent SQL injection
    → Expected: Server error (not data exposure)
```

**Part 4: Verification**

```
13. Verify User B's data intact
    → User B logs in separately
    → User B can still see their projects/tasks
    → Data unchanged (not modified by User A attempts)
    → Last updated timestamp unchanged
```

#### Expected Result

```
✅ All User A READ attempts → 403 Forbidden or 404 Not Found
✅ All User A WRITE attempts → 403 Forbidden
✅ All User A DELETE attempts → 403 Forbidden
✅ No error messages leak data (e.g., "Project doesn't exist" vs "Permission denied")
✅ User B's data remains unchanged
✅ Logs record unauthorized access attempts
✅ No 500 errors (not unhandled exceptions)
✅ Response headers do not leak user data
✅ Database transactions rolled back on failed operations
```

#### Acceptance Criteria Covered

- ✅ Authorization middleware enforces user_id check
- ✅ All routes protected (GET, PATCH, DELETE)
- ✅ Foreign key constraints prevent access
- ✅ Session validation on every request
- ✅ No privilege escalation possible
- ✅ SQL injection prevention (parameterized queries)
- ✅ No information disclosure in error messages
- ✅ Logging of security events
- ✅ Consistent error responses (403)
- ✅ Data integrity maintained

#### Test Data

```
User A:
  ID: user_aaa
  Email: usera@example.com
  Projects: proj_aaa (owns)
  Tasks: task_aaa (owns)

User B:
  ID: user_bbb
  Email: userb@example.com
  Projects: proj_bbb (owns)
  Tasks: task_bbb (owns)
```

#### Success Criteria

- ✅ User A cannot read User B's data
- ✅ User A cannot modify User B's data
- ✅ User A cannot delete User B's data
- ✅ User B's data unchanged after attempts
- ✅ All attempts logged
- ✅ Consistent 403 responses

---

### WS-001: OVERDUE Notification

**Category**: WebSocket, Real-Time, Integration  
**Priority**: HIGH (P1 - Core Feature)  
**Automation**: ✅ Automatable (E2E with WebSocket test)

#### Goal

Verify that users receive OVERDUE notifications via WebSocket when a task's due date is in the past and status is not DONE. Notifications include correct task metadata and appear in real-time when criteria met.

#### Preconditions

- User authenticated, logged in
- WebSocket connection established to `/api/notifications`
- User subscribed to OVERDUE notifications
- Task exists with status "TODO" or "IN_PROGRESS"
- Task due date is in the past (before today UTC)
- Notification scheduler running (every 60 seconds)
- Current date: 2026-07-23 (UTC)

#### Steps

```
1. User logs in and connects to WebSocket
   → POST /auth/login (or OAuth)
   → Session created
   → Browser connects to WebSocket: wss://.../api/notifications
   → Connection upgrade succeeds (101 Switching Protocols)
   → Server sends: AUTHENTICATED message
   → Server sends: INITIAL_BATCH (baseline notifications)
   → User receives: empty INITIAL_BATCH (no overdue tasks yet)

2. User verifies subscription
   → WebSocket receives AUTHENTICATED
   → User sends: SUBSCRIBE { "overdue": true, "dueSoon": false }
   → Server updates subscription state for this connection

3. Create a task with overdue due date
   → POST /api/tasks
   → Create task:
     {
       "title": "Complete proposal",
       "projectId": "proj_123",
       "status": "TODO",
       "dueDate": "2026-07-20"  (3 days ago)
     }
   → Task created in database
   → Task matches OVERDUE criteria:
     - status != 'DONE' ✓ (status='TODO')
     - due_date < today ✓ (2026-07-20 < 2026-07-23)

4. Wait for notification refresh cycle
   → Server runs scheduled job: "Every 60 seconds at :00 mark"
   → Current time: 2026-07-23 14:31:00 (example)
   → Scheduled refresh: Runs at 14:31:00

5. Server generates NOTIFICATION event
   → Server queries user's tasks:
     SELECT * FROM tasks
     WHERE user_id = ? AND status != 'DONE'
       AND due_date < CURRENT_DATE
   → Task found: "Complete proposal"
   → Generate notificationId: "notif_001" (UUID)
   → Compare with previous state (none)
   → Delta:
     - added: [notif_001 with task data]
     - removed: []
     - updated: []

6. Server sends NOTIFICATION to connected client
   → WebSocket sends:
     {
       "type": "notification",
       "timestamp": 1690123200000,
       "changes": {
         "added": [
           {
             "notificationId": "notif_001",
             "taskId": "task_789",
             "taskTitle": "Complete proposal",
             "dueDate": "2026-07-20",
             "daysOverdue": 3,
             "projectName": "Work",
             "category": "overdue"
           }
         ],
         "removed": [],
         "updated": []
       }
     }

7. Client receives NOTIFICATION
   → WebSocket onmessage fires
   → Client parses JSON
   → Client sees:
     - type: "notification"
     - changes.added contains task notification
     - daysOverdue: 3
     - category: "overdue"

8. Client sends ACK (optional)
   → Client sends: { "type": "ack", "notificationId": "notif_001" }
   → Server logs delivery timestamp

9. Client displays notification
   → Notification Panel updated
   → Badge count incremented: "1"
   → Notification item shown:
     "🔴 Complete proposal (Work) • 3 days overdue"
   → Dismiss button available

10. User can interact with notification
    → Click notification → Scrolls to task in list
    → Click "Dismiss" → Notification hidden (but task remains)
    → Click "Mark Complete" (if button) → Task status changed to DONE

11. Next refresh cycle (60s later)
    → Task status still NOT 'DONE' (if dismissed, not marked complete)
    → Task still overdue
    → daysOverdue: 4 (incremented)
    → NOTIFICATION sent with "updated" delta:
      {
        "updated": [
          {
            "notificationId": "notif_001",
            "daysOverdue": 4,
            "changeReason": "time_passed"
          }
        ]
      }
    → Client merges update, displays "4 days overdue"

12. User marks task complete
    → PATCH /api/tasks/task_789
    → Body: { "status": "DONE" }
    → Task status changed

13. Next refresh cycle
    → Query: status != 'DONE' excludes this task
    → Task no longer matches OVERDUE criteria
    → Delta:
      - removed: [{ "notificationId": "notif_001", "reason": "task_marked_complete" }]
    → NOTIFICATION sent with removed
    → Client hides notification
    → Notification Panel updated

14. Verify persistence across reconnect
    → Disconnect WebSocket (close tab, network fail)
    → Reconnect within 5 minutes
    → INITIAL_BATCH sent with current state
    → Task not in overdue (marked complete)
    → No notification shown
```

#### Expected Result

```
✅ WebSocket connection established (101 Switching Protocols)
✅ AUTHENTICATED message received
✅ INITIAL_BATCH received (empty or with existing overdue)
✅ SUBSCRIBE accepted (subscription state updated)
✅ NOTIFICATION received after refresh cycle:
   - type: "notification"
   - changes.added contains task notification
   - notificationId: UUID v4
   - taskId: correct UUID
   - taskTitle: "Complete proposal"
   - dueDate: "2026-07-20" (YYYY-MM-DD)
   - daysOverdue: 3 (calculation correct)
   - projectName: "Work"
   - category: "overdue"
✅ ACK message accepted (optional)
✅ Notification appears in UI
✅ Subsequent refresh shows updated daysOverdue
✅ When task marked complete, removed delta sent
✅ Notification disappears from UI
✅ Persistence across reconnect
```

#### Acceptance Criteria Covered

- ✅ WebSocket connection and authentication (Phase 7)
- ✅ SUBSCRIBE message handling (Phase 7)
- ✅ NOTIFICATION message structure (Phase 7)
- ✅ Overdue calculation: dueDate < today (Phase 10)
- ✅ Status filtering: status != 'DONE' (Phase 10)
- ✅ Delta calculation: added/removed/updated (Phase 7)
- ✅ Real-time update: daysOverdue changes on refresh
- ✅ ACK handling: optional delivery tracking
- ✅ UI integration: notification display and interaction
- ✅ State persistence: across reconnects

#### Test Data

```
Task:
  Title: "Complete proposal"
  ProjectID: proj_123
  ProjectName: "Work"
  Status: "TODO"
  DueDate: "2026-07-20" (3 days before 2026-07-23)
  UserID: user_456
  
Current Date: 2026-07-23 (UTC)
Time: 14:31:00 (refresh cycle)

Subscription:
  overdue: true
  dueSoon: false
```

#### Success Criteria

- ✅ NOTIFICATION received within 60 seconds of scheduler run
- ✅ Notification includes correct task data
- ✅ daysOverdue calculated correctly (3)
- ✅ Notification appears in UI
- ✅ Dismissal works
- ✅ Mark complete removes notification
- ✅ ACK logged (optional)

---

### WS-002: DUE_SOON Notification

**Category**: WebSocket, Real-Time, Integration  
**Priority**: HIGH (P1 - Core Feature)  
**Automation**: ✅ Automatable (E2E with WebSocket test)

#### Goal

Verify that users receive DUE_SOON notifications via WebSocket when a task's due date is within the next 3 days and status is not DONE. Notifications include correct urgency (daysUntilDue) and appear in real-time.

#### Preconditions

- User authenticated, logged in
- WebSocket connection established
- User subscribed to DUE_SOON notifications (not OVERDUE)
- Task exists with status "TODO" or "IN_PROGRESS"
- Task due date is between today and today+3 days (inclusive)
- Notification scheduler running
- Current date: 2026-07-23 (UTC)

#### Steps

```
1. User logs in and connects to WebSocket
   → Session created
   → WebSocket connection established
   → AUTHENTICATED message received
   → INITIAL_BATCH received

2. User subscribes to DUE_SOON only
   → Send: SUBSCRIBE { "overdue": false, "dueSoon": true }
   → Server updates subscription: only dueSoon enabled
   → OVERDUE notifications filtered out from future events

3. Create a task with due date in 3 days
   → POST /api/tasks
   → Create task:
     {
       "title": "Prepare presentation",
       "projectId": "proj_123",
       "status": "IN_PROGRESS",
       "dueDate": "2026-07-26"  (3 days from today)
     }
   → Task created in database
   → Task matches DUE_SOON criteria:
     - status != 'DONE' ✓ (status='IN_PROGRESS')
     - due_date >= today ✓ (2026-07-26 >= 2026-07-23)
     - due_date <= today+3 ✓ (2026-07-26 <= 2026-07-26)

4. Wait for notification refresh cycle
   → Scheduled refresh runs (at :00 mark)
   → Server processes this user's tasks

5. Server generates NOTIFICATION event
   → Query: status != 'DONE' AND due_date >= today AND due_date <= today+3
   → Task found: "Prepare presentation"
   → Generate notificationId: "notif_003"
   → Delta:
     - added: [notif_003 with task data]

6. Server sends NOTIFICATION
   → WebSocket sends:
     {
       "type": "notification",
       "timestamp": 1690123200000,
       "changes": {
         "added": [
           {
             "notificationId": "notif_003",
             "taskId": "task_101",
             "taskTitle": "Prepare presentation",
             "dueDate": "2026-07-26",
             "daysUntilDue": 3,
             "projectName": "Marketing",
             "category": "due_soon"
           }
         ],
         "removed": [],
         "updated": []
       }
     }

7. Client receives and displays notification
   → Notification Panel shows:
     "🟡 Prepare presentation (Marketing) • Due in 3 days"
   → Badge count updated

8. Next day (2026-07-24)
   → Refresh cycle runs
   → daysUntilDue: 2 (recalculated)
   → NOTIFICATION sent with "updated" delta:
     {
       "updated": [
         {
           "notificationId": "notif_003",
           "daysUntilDue": 2,
           "changeReason": "time_passed"
         }
       ]
     }
   → Client updates: "Due in 2 days"

9. Next day (2026-07-25)
   → daysUntilDue: 1
   → NOTIFICATION sent with "updated"
   → Client updates: "Due in 1 day"

10. Due date arrives (2026-07-26)
    → Today: 2026-07-26
    → Task due today
    → daysUntilDue: 0
    → Calculation: 2026-07-26 - 2026-07-26 = 0
    → Is 0 <= 3? YES, still in DUE_SOON
    → NOTIFICATION sent with "updated":
      {
        "updated": [
          {
            "notificationId": "notif_003",
            "daysUntilDue": 0,
            "changeReason": "time_passed"
          }
        ]
      }
    → Client displays: "Due today"

11. Day after due date (2026-07-27)
    → Today: 2026-07-27
    → Due date: 2026-07-26 (now in past)
    → Task status: Still "IN_PROGRESS"
    → Calculation: 2026-07-27 - 2026-07-26 = -1 (negative)
    → Is -1 in [0, 3]? NO
    → Query filters out: due_date >= today
    → 2026-07-26 NOT >= 2026-07-27
    → Task no longer matches DUE_SOON
    → Delta:
      - removed: [{ "notificationId": "notif_003", "reason": "due_date_passed" }]
    → NOTIFICATION sent with removed
    → Client removes notification

12. (Optional) Task moves to overdue
    → If OVERDUE subscription enabled:
      - Query: status != 'DONE' AND due_date < today
      - 2026-07-26 < 2026-07-27 = TRUE
      - Task now matches OVERDUE
      - Delta: added: [OVERDUE notification]
    → (If not subscribed to OVERDUE, notification not sent)

13. User marks task complete
    → PATCH /api/tasks/task_101
    → Body: { "status": "DONE" }
    → Task status changed

14. Next refresh cycle
    → Query: status != 'DONE' excludes this task
    → Task no longer matches DUE_SOON (status filter)
    → Delta: removed: [notif_003]
    → NOTIFICATION sent
    → Client removes notification
```

#### Expected Result

```
✅ WebSocket NOTIFICATION received after task creation
✅ Notification structure:
   - type: "notification"
   - changes.added[0]:
     - notificationId: UUID
     - taskTitle: "Prepare presentation"
     - dueDate: "2026-07-26"
     - daysUntilDue: 3
     - category: "due_soon"
✅ Correct calculation of daysUntilDue:
   - Day 1: 3 days
   - Day 2: 2 days
   - Day 3: 1 day
   - Due date: 0 days
   - After due: Removed (moved to overdue or gone)
✅ Updated deltas sent daily (time_passed)
✅ Notification removed when:
   - Task marked DONE
   - Due date passes (moves to overdue or past due)
✅ OVERDUE subscription separate (not confused)
✅ No notifications if subscribed to overdue only
```

#### Acceptance Criteria Covered

- ✅ Due-soon calculation: daysUntilDue within [0, 3]
- ✅ Status filtering: status != 'DONE'
- ✅ Delta updates on day change
- ✅ Boundary condition: day 0 (due today)
- ✅ Boundary condition: day 4 (past due soon, not included)
- ✅ Notification removal on task completion
- ✅ Notification removal on due date passing
- ✅ Subscription filtering (dueSoon only)
- ✅ Real-time WebSocket delivery
- ✅ ACK handling (optional)

#### Test Data

```
Task:
  Title: "Prepare presentation"
  ProjectID: proj_123
  ProjectName: "Marketing"
  Status: "IN_PROGRESS"
  DueDate: "2026-07-26" (3 days from 2026-07-23)
  UserID: user_456

Current Date: 2026-07-23 (UTC)

Subscription:
  overdue: false
  dueSoon: true (only this category)

Timeline:
  2026-07-23: daysUntilDue = 3
  2026-07-24: daysUntilDue = 2 (next refresh, -1 day)
  2026-07-25: daysUntilDue = 1
  2026-07-26: daysUntilDue = 0 (due today)
  2026-07-27: Removed from DUE_SOON (no longer >= today)
```

#### Success Criteria

- ✅ NOTIFICATION received with daysUntilDue: 3
- ✅ Daily updates correct daysUntilDue
- ✅ Notification persists through day 0 (due today)
- ✅ Notification removed on day +1 (past due)
- ✅ Completed task removes notification
- ✅ No OVERDUE notifications if not subscribed

---

## 5. Test Execution Plan

### Test Phases

**Phase 1: Unit Tests (Day 1-2)**
- Auth middleware tests
- User service tests
- Project service tests
- Task service tests
- Notification scheduler tests
- 80+ tests, expected to pass 95%+

**Phase 2: Integration Tests (Day 2-3)**
- OAuth flow (Google, GitHub)
- Project creation flow
- Task creation and filtering
- Authorization checks
- WebSocket connection
- 25+ tests, expected to pass 90%+

**Phase 3: E2E Tests (Day 3-4)**
- Full user workflows
- Critical paths
- Cross-browser (Chrome, Firefox)
- 15+ tests, expected to pass 85%+

**Phase 4: Security Tests (Day 4)**
- Authorization bypass attempts
- SQL injection attempts
- XSS prevention verification
- CSRF token validation
- 10+ tests, expected to pass 100%

**Phase 5: Performance Tests (Day 4-5)**
- API response times
- WebSocket latency
- Database query performance
- Bundle size
- 8+ benchmarks

---

## 6. Test Reporting & Sign-Off

### Test Report Template

```
Test Execution Report
Date: 2026-07-23
Environment: Staging
Test Suite: Phase 9 - MVP Testing

Summary:
├─ Total Tests: 138
├─ Passed: 135 (97.8%)
├─ Failed: 3 (2.2%)
├─ Skipped: 0
├─ Code Coverage: 82%
└─ Duration: 12 minutes

Critical Tests:
├─ AUTH-001: Google Login ✅ PASS
├─ AUTH-002: GitHub Login ✅ PASS
├─ PROJECT-001: Create Project ✅ PASS
├─ TASK-001: Create Task ✅ PASS
├─ AUTHZ-001: User Isolation ✅ PASS
├─ WS-001: OVERDUE Notification ✅ PASS
└─ WS-002: DUE_SOON Notification ⚠️ FLAKY

Failures:
1. WS-002: Intermittent timeout (timing issue)
2. TASK-001: Edge case date calculation
3. AUTHZ-001: Error message disclosure (minor)

Recommendations:
- Investigate WebSocket timeout (increase retry backoff)
- Add timezone handling for date calculations
- Sanitize error messages in authorization responses
- Re-run after fixes
```

### Sign-Off Criteria

**For Production Release**:
- ✅ 100% of critical tests pass (AUTH-001, AUTH-002, TASK-001, AUTHZ-001)
- ✅ Code coverage ≥ 80%
- ✅ No P0 (blocking) security issues
- ✅ Performance benchmarks met
- ✅ All test environments green

**For Staging Approval**:
- ✅ 95%+ of tests pass
- ✅ Critical path tests pass
- ✅ Security tests pass
- ✅ No unresolved bugs

---

## 7. Test Environment Configuration

### Local Environment

```
Setup:
  docker-compose up
  npm install
  npm run migrate
  npm run seed:test
  npm run test

Database:
  PostgreSQL (testdb)
  Redis (test instance)
  
Auth:
  Google OAuth: test app credentials
  GitHub OAuth: test app credentials
  
WebSocket:
  ws://localhost:3000/api/notifications
  (non-TLS for local testing)

Duration: < 5 minutes full setup
```

### Staging Environment

```
Setup:
  Same as local, but cloud infrastructure
  
Database:
  PostgreSQL (staging-db)
  Redis (staging-cache)
  
Auth:
  Google OAuth: staging app credentials
  GitHub OAuth: staging app credentials
  
WebSocket:
  wss://staging-api.example.com/api/notifications
  (TLS enabled)
  
Duration: < 10 minutes full setup
```

---

**Status**: ✅ COMPLETE - Ready for QA Execution

**Next Step**: Execute test plan and report results

