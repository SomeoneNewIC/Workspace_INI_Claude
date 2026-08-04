# Domain Model — Personal To-Do Manager

**Document Version**: 1.0  
**Methodology**: Domain-Driven Design (DDD)  
**Status**: Design Phase  

---

## 1. Bounded Contexts

The Personal To-Do Manager application is organized into four primary bounded contexts:

### 1.1 Identity Context
**Purpose**: Manage user identity, authentication, and authorization  
**Scope**: User creation, profile management, session handling  
**Ownership**: Shared with OAuth providers (Google, GitHub)

**Core Concepts**:
- User identity and profile
- Session management
- Authentication credentials (OAuth tokens)

---

### 1.2 Task Management Context
**Purpose**: Manage tasks and their lifecycle  
**Scope**: Task CRUD operations, status transitions, task organization  
**Ownership**: User owns all their tasks (full control and deletion rights)

**Core Concepts**:
- Task entities with properties (title, priority, due date)
- Task status transitions
- Task filtering and organization

---

### 1.3 Notification Context
**Purpose**: Manage notifications and delivery  
**Scope**: Notification creation, status tracking, delivery methods  
**Ownership**: User receives notifications about their tasks

**Core Concepts**:
- Notification events (task reminders, completions)
- Delivery channels (in-app, email, push)
- Read/unread status

---

### 1.4 Collaboration Context (Future - v2.0)
**Purpose**: Manage shared tasks and team collaboration  
**Scope**: Not in MVP, deferred to v2.0  
**Ownership**: To be defined in future design

**Core Concepts** (Planned):
- Shared projects
- Task assignments
- Collaborative editing

---

## 2. Entities

### 2.1 User Entity

**Bounded Context**: Identity Context  
**Aggregate**: UserAggregate (Root)

#### Purpose

Represents a person using the Personal To-Do Manager application. Manages user identity, authentication state, and user profile information.

#### Fields

```
User
├── UserId: UUID (unique, immutable)
├── Email: String (unique, normalized)
├── Name: String (optional, max 255 chars)
├── AvatarUrl: String (optional, max 500 chars)
├── AuthProvider: Enum (GOOGLE, GITHUB)
├── ProviderUserId: String (provider-specific ID)
├── CreatedAt: Timestamp (UTC, immutable)
├── UpdatedAt: Timestamp (UTC, mutable)
└── DeletedAt: Timestamp (nullable, soft delete)
```

#### Validation Rules

| Field | Rules | Rationale |
|-------|-------|-----------|
| UserId | UUID v4, unique, not null | Globally unique identifier |
| Email | Valid email format, unique, normalized to lowercase | Contact and uniqueness |
| Name | Max 255 characters, optional | Display in UI |
| AvatarUrl | Valid URL format, optional | OAuth profile picture |
| AuthProvider | Must be GOOGLE or GITHUB | OAuth provider validation |
| ProviderUserId | Non-empty string, unique per provider | Idempotent OAuth mapping |
| CreatedAt | UTC timestamp, not null, immutable | Audit trail |
| UpdatedAt | UTC timestamp, >= CreatedAt | Track modifications |
| DeletedAt | Nullable timestamp, >= CreatedAt | Soft delete support |

#### Relationships

```
User 1──────────* Task
   └─ "owns"      (user_id foreign key)

User 1──────────* Notification
   └─ "receives" (user_id foreign key)

User 1──────────* Project (Future)
   └─ "owns"      (user_id foreign key)
```

#### Ownership Rules

- **User**: Only the user can modify their own profile
- **Tasks**: User owns all their tasks; full CRUD permissions
- **Notifications**: User receives notifications about their own tasks only
- **Deletion**: User deletion cascades to all owned tasks and notifications (hard delete)
- **Access Control**: Authorization enforced at application layer (user_id comparison on every query)

#### State Management

```
User Lifecycle
├─ Created: User signs up via OAuth
│  └─ Emit: UserCreated event
├─ Active: User accesses application
├─ Inactive: No activity > 30 days (not deleted)
└─ Deleted: User requests account deletion
   └─ Emit: UserDeleted event (all tasks deleted within 24 hours)
```

#### Invariants

1. **Email Uniqueness**: No two users can have same email
2. **Provider Mapping**: No two users can have same (AuthProvider, ProviderUserId) tuple
3. **Immutable Identity**: UserId cannot change after creation
4. **Timestamp Ordering**: DeletedAt >= UpdatedAt >= CreatedAt (if present)

---

### 2.2 Task Entity

**Bounded Context**: Task Management Context  
**Aggregate**: TaskAggregate (Root)

#### Purpose

Represents a unit of work that a user wants to track and complete. Core entity of the application. Tasks have lifecycle (creation → completion or deletion) and can be organized by priority, due date, and tags.

#### Fields

```
Task
├── TaskId: UUID (unique, immutable)
├── UserId: UUID (immutable, foreign key to User)
├── Title: String (required, 1-200 chars)
├── Description: String (optional, max 500 chars)
├── Priority: Priority Value Object (LOW, MEDIUM, HIGH)
├── DueDate: Date Value Object (optional, ISO 8601)
├── Status: TaskStatus Value Object (PENDING, COMPLETED)
├── Tags: Tag[] Value Object (array, max 10 items)
├── CreatedAt: Timestamp (UTC, immutable)
├── UpdatedAt: Timestamp (UTC, mutable)
├── CompletedAt: Timestamp (nullable, set on completion)
├── DeletedAt: Timestamp (nullable, soft delete marker)
└── Version: Integer (optimistic locking for sync conflicts)
```

#### Validation Rules

| Field | Rules | Rationale |
|-------|-------|-----------|
| TaskId | UUID v4, unique per user, immutable | Unique task identifier |
| UserId | UUID, references User, immutable | Task ownership |
| Title | 1-200 chars, non-empty, no script tags | Searchable, display in UI |
| Description | 0-500 chars, sanitized (XSS prevention) | Extended notes, optional |
| Priority | Must be: LOW, MEDIUM, or HIGH | Filtering and sorting |
| DueDate | ISO 8601 date, optional, ≤ 10 years future | Date arithmetic safety |
| Status | Must be: PENDING or COMPLETED | State machine validation |
| Tags | Array of 1-50 char strings, max 10 items, unique | Organization and filtering |
| CreatedAt | UTC timestamp, immutable | Audit trail |
| UpdatedAt | UTC timestamp, >= CreatedAt | Track modifications |
| CompletedAt | Nullable, set only if Status = COMPLETED | Completion tracking |
| Version | Non-negative integer, incremented on update | Conflict detection |

#### Relationships

```
Task * ──────────── 1 User
└─ "belongs to"     (usable only after User exists)

Task * ──────────── * Notification
└─ "triggers"       (1:N, Task can trigger multiple notifications)

Task * ──────────── 1 Project (Future)
└─ "belongs to"     (Optional membership in project)
```

#### Ownership Rules

- **User Ownership**: Each task belongs to exactly one user
- **No Sharing (MVP)**: Task cannot be shared with other users
- **Access Control**: Only the owning user can read/update/delete task
- **Cascading Delete**: Deleting user cascades to all user's tasks
- **No Reparenting**: Cannot change task ownership (user_id is immutable)

#### State Machine

```
Task Status Transitions
┌──────────────────────────────┐
│         PENDING              │
│    (default initial state)   │
└────────────┬─────────────────┘
             │ Mark Complete
             ▼
        ┌─────────────┐
        │  COMPLETED  │
        │  (final)    │
        └─────────────┘
             ▲
             │ Mark Incomplete
             │ (reopen task)
             └──────────────

Events Emitted:
├─ TaskCreated(taskId, userId, title)
├─ TaskUpdated(taskId, userId, changes)
├─ TaskCompleted(taskId, userId, completedAt)
├─ TaskIncompleted(taskId, userId)
├─ TaskDeleted(taskId, userId)
└─ TaskPrioritized(taskId, userId, priority)
```

#### Invariants

1. **User Consistency**: Cannot change UserId after creation
2. **Status Constraint**: If Status = COMPLETED, then CompletedAt must be set
3. **Completion Consistency**: CompletedAt can only be set when Status = COMPLETED
4. **Title Uniqueness (per user)**: Not enforced (user can have duplicate titles)
5. **Date Logic**: DueDate can be in past (for backdating tasks)
6. **Version Ordering**: Version increments on every update (never decrements)

#### Optimistic Locking for Real-Time Sync

```
Conflict Resolution Strategy
├─ Client A: Update task (v1 → v2, set priority=HIGH)
├─ Client B: Update same task (v1 → v2, set status=COMPLETED)
│
├─ Server receives both requests:
│  ├─ Request 1: UPDATE task SET priority=HIGH WHERE version=1
│  │  └─ Success: version incremented to 2
│  │
│  ├─ Request 2: UPDATE task SET status=COMPLETED WHERE version=1
│  │  └─ Failure: version no longer 1 (conflict detected)
│  │
│  └─ Resolution: Last-write-wins
│     └─ Broadcast latest state to all clients
│
└─ Audit Log: Both writes recorded with timestamps
```

---

### 2.3 Project Entity

**Bounded Context**: Task Management Context  
**Aggregate**: ProjectAggregate (Root)

#### Purpose

Represents a logical grouping of related tasks. Allows users to organize tasks into projects for better categorization and project-based filtering. (Planned for v1.1 MVP may focus on tags only)

#### Fields

```
Project
├── ProjectId: UUID (unique, immutable)
├── UserId: UUID (immutable, foreign key to User)
├── Name: String (required, 1-100 chars)
├── Description: String (optional, max 500 chars)
├── Color: String (optional, hex color code for UI)
├── Status: ProjectStatus Value Object (ACTIVE, ARCHIVED)
├── CreatedAt: Timestamp (UTC, immutable)
├── UpdatedAt: Timestamp (UTC, mutable)
├── ArchivedAt: Timestamp (nullable, soft delete marker)
└── TaskIds: UUID[] (collection of task IDs in project)
```

#### Validation Rules

| Field | Rules | Rationale |
|-------|-------|-----------|
| ProjectId | UUID v4, unique per user, immutable | Unique identifier |
| UserId | UUID, references User, immutable | Project ownership |
| Name | 1-100 chars, non-empty, unique per user | Display and search |
| Description | 0-500 chars, optional, sanitized | Context and notes |
| Color | Hex color code (e.g., #FF5733), optional | UI categorization |
| Status | ACTIVE or ARCHIVED | Filter archived projects |
| CreatedAt | UTC timestamp, immutable | Audit trail |
| UpdatedAt | UTC timestamp, >= CreatedAt | Track modifications |
| ArchivedAt | Nullable, set only on archival | Soft delete tracking |
| TaskIds | Collection of UUID references | Project membership |

#### Relationships

```
Project 1 ──────────────── * Task
    └─ "contains"         (Task.project_id FK)

Project * ──────────────── 1 User
    └─ "belongs to"       (project.user_id = user.id)

Project 1 ──────────────── * Notification (Future)
    └─ "triggers"         (Project completion triggers notification)
```

#### Ownership Rules

- **User Ownership**: Each project belongs to exactly one user
- **Access Control**: Only the owning user can read/update/delete project
- **Task Membership**: User can add/remove tasks to/from their own projects
- **Cascading**: Deleting user cascades to all user's projects
- **No Sharing (MVP)**: Projects are private (not shared in v1.0)

#### Invariants

1. **Name Uniqueness (per user)**: No duplicate project names within a user
2. **User Consistency**: Cannot change UserId after creation
3. **Task Ownership**: Can only add user's own tasks to project
4. **Status Constraint**: If Status = ARCHIVED, then ArchivedAt must be set
5. **No Orphaned Tasks**: Deleting project doesn't delete tasks (only removes association)

---

### 2.4 Notification Entity

**Bounded Context**: Notification Context  
**Aggregate**: NotificationAggregate (Root)

#### Purpose

Represents an event or alert sent to the user about their tasks. Notifications inform users about task deadlines, completions, and other task-related events. Support multiple delivery methods (in-app, email, push) with user preferences.

#### Fields

```
Notification
├── NotificationId: UUID (unique, immutable)
├── UserId: UUID (immutable, foreign key to User)
├── TaskId: UUID (optional, foreign key to Task)
├── Type: NotificationType Value Object
│  └─ Enum: TASK_CREATED, TASK_DUE_SOON, TASK_COMPLETED, 
│           TASK_OVERDUE, TASK_UPDATED
├── Title: String (e.g., "Task Due Today")
├── Message: String (user-facing message)
├── Status: NotificationStatus Value Object (UNREAD, READ, DISMISSED)
├── DeliveryMethod: DeliveryMethod[] Value Object
│  └─ Enum options: IN_APP, EMAIL, PUSH (array of methods)
├── Delivered: Boolean (true if sent successfully)
├── DeliveredAt: Timestamp (nullable, when actually sent)
├── ReadAt: Timestamp (nullable, when user read it)
├── DismissedAt: Timestamp (nullable, when user dismissed)
├── CreatedAt: Timestamp (UTC, immutable)
├── ExpiresAt: Timestamp (auto-delete after 30 days)
└── Metadata: Object (optional, structured context)
```

#### Validation Rules

| Field | Rules | Rationale |
|-------|-------|-----------|
| NotificationId | UUID v4, unique globally, immutable | Unique identifier |
| UserId | UUID, references User, immutable | Notification recipient |
| TaskId | UUID, optional, references Task | Context for notification |
| Type | Must be valid NotificationType | Filtering and categorization |
| Title | 1-100 chars, non-empty | Notification header |
| Message | 1-500 chars, non-empty, sanitized | Notification body |
| Status | UNREAD, READ, or DISMISSED | Notification state |
| DeliveryMethod | Non-empty array of valid methods | How to send (IN_APP, EMAIL, PUSH) |
| Delivered | Boolean, matches delivery status | Success indicator |
| DeliveredAt | Timestamp if Delivered=true | When sent |
| ReadAt | Timestamp if Status=READ | User interaction |
| DismissedAt | Timestamp if Status=DISMISSED | User interaction |
| CreatedAt | UTC timestamp, immutable | Audit trail |
| ExpiresAt | Timestamp, typically CreatedAt + 30 days | Auto-cleanup |

#### Relationships

```
Notification * ──────────── 1 User
    └─ "sent to"          (user_id FK)

Notification * ──────────── 1 Task (optional)
    └─ "about"            (task_id FK, nullable)

Notification * ──────────── * Delivery Channel (Future)
    └─ "delivered via"    (multiple channels supported)
```

#### Ownership Rules

- **User Ownership**: Only the receiving user can interact with (read/dismiss) their notification
- **Task Context**: Notification only valid if associated Task belongs to User
- **Cascading**: Deleting task cascades to all related notifications
- **Deletion**: User cannot manually delete notifications (auto-expire after 30 days)
- **Read-Only**: Notifications are immutable after creation (no updates)

#### State Machine

```
Notification Status Transitions
┌────────────────────┐
│      UNREAD        │
│   (initial state)  │
└─────┬──────┬───────┘
      │      │
      │      └──────────┐
      │                 │ Mark as Dismissed
      │ Mark as Read    │
      ▼                 ▼
 ┌─────────┐      ┌──────────┐
 │  READ   │      │ DISMISSED│
 │ (final) │      │ (final)  │
 └─────────┘      └──────────┘

Events Emitted:
├─ NotificationCreated(notificationId, userId, taskId, type)
├─ NotificationDelivered(notificationId, userId, deliveryMethod)
├─ NotificationRead(notificationId, userId, readAt)
└─ NotificationDismissed(notificationId, userId, dismissedAt)
```

#### Notification Types

| Type | Trigger | Example Message | Delivery |
|------|---------|-----------------|----------|
| TASK_CREATED | Task created | "New task: Complete project report" | IN_APP |
| TASK_DUE_SOON | Task due within 24 hours | "Due today: Complete project report" | IN_APP, EMAIL |
| TASK_OVERDUE | Task past due date | "Overdue: Complete project report" | IN_APP, EMAIL |
| TASK_COMPLETED | Task marked complete | "Completed: Complete project report" | IN_APP |
| TASK_UPDATED | Task modified | "Updated: Complete project report - priority changed to High" | IN_APP |

#### Invariants

1. **User-Task Consistency**: If TaskId is set, Task.UserId must equal Notification.UserId
2. **Status Logic**: Only one of (ReadAt, DismissedAt) can be set at a time
3. **Delivery Consistency**: If Delivered=true, then DeliveredAt must be set
4. **Immutability**: Notification cannot be updated after creation (only status changed)
5. **Expiration**: Cannot read/dismiss notifications after ExpiresAt

#### Delivery Strategy (Future Implementation)

```
Notification Delivery Flow (v1.1+)
├─ Notification Created
│  └─ Check user delivery preferences
├─ IN_APP: Stored in database, shown in UI
├─ EMAIL: Queued to email service (SQS/SNS)
├─ PUSH: Queued to push notification service
│
├─ Delivery attempt with retry:
│  ├─ Try 1: Immediate
│  ├─ Try 2: +5 min (if failed)
│  ├─ Try 3: +15 min (if failed)
│  └─ Try 4: +1 hour (if failed, then abandon)
│
└─ Mark as Delivered once confirmed
```

---

## 3. Value Objects

Value Objects are immutable, have no identity, and are defined by their values.

### 3.1 Identity Value Objects

**UserId**
```
UserId: UUID
├─ Immutable: Yes
├─ Uniqueness: Global
├─ Validation: Must be valid UUID v4
└─ Usage: Identify users uniquely
```

**TaskId**
```
TaskId: UUID
├─ Immutable: Yes
├─ Uniqueness: Global
├─ Validation: Must be valid UUID v4
└─ Usage: Identify tasks uniquely
```

**ProjectId**
```
ProjectId: UUID
├─ Immutable: Yes
├─ Uniqueness: Global (per user)
├─ Validation: Must be valid UUID v4
└─ Usage: Identify projects uniquely
```

**NotificationId**
```
NotificationId: UUID
├─ Immutable: Yes
├─ Uniqueness: Global
├─ Validation: Must be valid UUID v4
└─ Usage: Identify notifications uniquely
```

---

### 3.2 User Domain Value Objects

**Email**
```
Email: String
├─ Format: Valid email address
├─ Immutable: Yes
├─ Validation: RFC 5322 compliance
├─ Normalization: Lowercase, trimmed
└─ Usage: Unique user identifier
```

---

### 3.3 Task Domain Value Objects

**Priority**
```
Priority: Enum
├─ Values: LOW, MEDIUM, HIGH
├─ Immutable: Yes
├─ Default: MEDIUM
├─ Ordering: LOW < MEDIUM < HIGH
└─ Usage: Task sorting, filtering, display color
```

**TaskStatus**
```
TaskStatus: Enum
├─ Values: PENDING, COMPLETED
├─ Immutable: No (transitions allowed)
├─ Default: PENDING
└─ Usage: Task state, filtering
```

**DueDate**
```
DueDate: Date (ISO 8601)
├─ Format: YYYY-MM-DD
├─ Immutable: No (mutable)
├─ Constraints: ≤ 10 years in future
├─ Optional: Yes (nullable)
├─ Comparison: Date arithmetic (past, today, tomorrow, this week)
└─ Usage: Deadline tracking, sorting
```

**Tag**
```
Tag: String
├─ Length: 1-50 characters
├─ Immutable: Yes (per tag, but collection is mutable)
├─ Format: Alphanumeric + hyphens
├─ Uniqueness: Per task (no duplicate tags)
├─ Validation: No special characters (XSS prevention)
└─ Usage: Task categorization, filtering
```

**Tags** (Collection)
```
Tags: Tag[]
├─ Max Items: 10
├─ Immutable: No (collection is mutable)
├─ Uniqueness: Each tag unique within collection
├─ Default: Empty array
└─ Usage: Multi-category organization
```

---

### 3.4 Project Domain Value Objects

**ProjectStatus**
```
ProjectStatus: Enum
├─ Values: ACTIVE, ARCHIVED
├─ Immutable: No (transitions allowed)
├─ Default: ACTIVE
└─ Usage: Project filtering, lifecycle
```

**Color**
```
Color: String (Hex code)
├─ Format: #RRGGBB (e.g., #FF5733)
├─ Immutable: Yes
├─ Validation: Valid hex color
├─ Optional: Yes
└─ Usage: UI categorization, visual distinction
```

---

### 3.5 Notification Domain Value Objects

**NotificationType**
```
NotificationType: Enum
├─ Values:
│  ├─ TASK_CREATED: Task was created
│  ├─ TASK_DUE_SOON: Task due within 24 hours
│  ├─ TASK_OVERDUE: Task past due date
│  ├─ TASK_COMPLETED: Task was marked complete
│  └─ TASK_UPDATED: Task properties changed
├─ Immutable: Yes
└─ Usage: Notification categorization, filtering
```

**NotificationStatus**
```
NotificationStatus: Enum
├─ Values: UNREAD, READ, DISMISSED
├─ Immutable: No (state transitions)
├─ Default: UNREAD
└─ Usage: User interaction tracking
```

**DeliveryMethod**
```
DeliveryMethod: Enum
├─ Values:
│  ├─ IN_APP: Shown in application UI
│  ├─ EMAIL: Sent to user's email
│  └─ PUSH: Sent as push notification
├─ Immutable: Yes (per notification, collection immutable)
├─ Cardinality: 1-N methods per notification
└─ Usage: Multi-channel delivery
```

---

## 4. Aggregates

Aggregates are clusters of related entities and value objects treated as a single unit for data changes.

### 4.1 UserAggregate

```
UserAggregate (Root: User)
├── Aggregate ID: UserId
├── Entities:
│   └── User (Root)
├── Value Objects:
│   ├── Email
│   ├── Name
│   └── AvatarUrl
├── Transactions: Single-entity (no composed updates)
└── Boundary: User is sole entity in this aggregate
```

**Invariants**:
- Email must be unique across all users
- OAuth provider mapping must be unique
- User cannot be modified by other users

**Operations**:
- `CreateUser(email, provider, providerId, name, avatar)` → Emit UserCreated
- `UpdateProfile(name, avatar)` → Emit UserProfileUpdated
- `DeleteUser()` → Emit UserDeleted (cascades to tasks, notifications)

---

### 4.2 TaskAggregate

```
TaskAggregate (Root: Task)
├── Aggregate ID: TaskId
├── Root Entity: Task
├── Value Objects:
│   ├── Priority
│   ├── TaskStatus
│   ├── DueDate
│   ├── Tags (collection)
│   └── Title, Description
├── Transactions: All task properties changed as unit
└── Boundary: Task is sole entity; tags are value objects
```

**Invariants**:
- Task must have a user_id (owned by exactly one user)
- Title must not be empty
- Status transitions follow state machine rules
- CompletedAt can only be set if Status = COMPLETED
- Version must increment on every update
- No task can be created without a user

**Operations**:
- `CreateTask(userId, title, description?, priority?, dueDate?, tags?)` → Emit TaskCreated
- `UpdateTask(title?, description?, priority?, dueDate?, tags?)` → Emit TaskUpdated, increment version
- `CompleteTask()` → Change status to COMPLETED, set CompletedAt → Emit TaskCompleted
- `IncompleteTask()` → Change status to PENDING, clear CompletedAt → Emit TaskIncompleted
- `DeleteTask()` → Mark as deleted (soft delete) → Emit TaskDeleted
- `ResolveConflict(clientVersion)` → Detect version mismatch, broadcast server version

---

### 4.3 ProjectAggregate

```
ProjectAggregate (Root: Project)
├── Aggregate ID: ProjectId
├── Root Entity: Project
├── Value Objects:
│   ├── ProjectStatus
│   ├── Color
│   ├── Name
│   ├── Description
│   └── TaskIds (collection of references, NOT embedded Task entities)
├── Transactions: Project properties changed as unit
└── Boundary: Project is sole entity; TaskIds are references only
```

**Invariants**:
- Project must have a user_id (owned by exactly one user)
- Name must not be empty and unique per user
- Can only add tasks owned by the same user
- Cannot delete project (only archive)
- No circular dependencies between projects

**Operations**:
- `CreateProject(userId, name, description?, color?)` → Emit ProjectCreated
- `UpdateProject(name?, description?, color?)` → Emit ProjectUpdated
- `AddTask(taskId)` → Validate task owned by user, add to TaskIds collection
- `RemoveTask(taskId)` → Remove from TaskIds collection
- `ArchiveProject()` → Change status to ARCHIVED, set ArchivedAt
- `DeleteProject()` → Hard delete (cascade deletion or orphan tasks)

---

### 4.4 NotificationAggregate

```
NotificationAggregate (Root: Notification)
├── Aggregate ID: NotificationId
├── Root Entity: Notification
├── Value Objects:
│   ├── NotificationType
│   ├── NotificationStatus
│   ├── DeliveryMethod (collection)
│   ├── Title, Message
│   └── Metadata (structured object)
├── Transactions: Notification is immutable after creation
└── Boundary: Notification is sole entity; references Task (external)
```

**Invariants**:
- Notification must have a user_id (delivered to exactly one user)
- If TaskId is set, Task must belong to same user
- Status cannot be updated after creation (only transitioned once)
- Title and Message must not be empty
- DeliveryMethod must have at least one method
- Cannot be deleted by user (only expires automatically)
- Immutable after creation (no updates)

**Operations**:
- `CreateNotification(userId, taskId?, type, title, message, deliveryMethods, metadata?)` → Emit NotificationCreated
- `MarkAsDelivered(deliveryMethod, timestamp)` → Emit NotificationDelivered
- `MarkAsRead(timestamp)` → Change status to READ, set ReadAt → Emit NotificationRead
- `MarkAsDismissed(timestamp)` → Change status to DISMISSED, set DismissedAt → Emit NotificationDismissed
- `ExpireNotification()` → Auto-delete after 30 days (automatic, no event)

---

## 5. Domain Events

Domain events represent significant business occurrences within aggregates.

### User Aggregate Events

```
UserCreated
├─ Payload: userId, email, authProvider, name, avatar, createdAt
├─ Trigger: User signs up via OAuth
└─ Subscribers: Send welcome email, initialize preferences

UserProfileUpdated
├─ Payload: userId, name, avatar, updatedAt
├─ Trigger: User updates profile
└─ Subscribers: Broadcast to connected WebSocket clients

UserDeleted
├─ Payload: userId, deletedAt
├─ Trigger: User requests account deletion
└─ Subscribers: Delete all tasks, notifications, projects (cascade)
```

### Task Aggregate Events

```
TaskCreated
├─ Payload: taskId, userId, title, priority, dueDate, tags, createdAt
├─ Trigger: User creates task
├─ Real-time: Broadcast to all user's devices via WebSocket
└─ Subscribers: Send notification, update analytics

TaskUpdated
├─ Payload: taskId, userId, changes, version, updatedAt
├─ Trigger: User modifies task
├─ Real-time: Broadcast to all user's devices via WebSocket
└─ Subscribers: Update related notifications, audit log

TaskCompleted
├─ Payload: taskId, userId, completedAt, version
├─ Trigger: User marks task complete
├─ Real-time: Broadcast to all user's devices (completion rate updates)
└─ Subscribers: Send notification, update analytics, calculate streak

TaskIncompleted
├─ Payload: taskId, userId, version
├─ Trigger: User marks task incomplete (reopen)
├─ Real-time: Broadcast to all user's devices
└─ Subscribers: Reschedule notifications

TaskDeleted
├─ Payload: taskId, userId, deletedAt
├─ Trigger: User deletes task
├─ Real-time: Broadcast to all user's devices
└─ Subscribers: Delete related notifications, update analytics
```

### Project Aggregate Events

```
ProjectCreated
├─ Payload: projectId, userId, name, color, createdAt
├─ Trigger: User creates project
└─ Subscribers: Initialize project permissions

ProjectUpdated
├─ Payload: projectId, userId, changes, updatedAt
├─ Trigger: User modifies project
└─ Subscribers: Broadcast to user's devices

TaskAddedToProject
├─ Payload: projectId, taskId, userId
├─ Trigger: User adds task to project
└─ Subscribers: Update UI, recalculate project metrics

TaskRemovedFromProject
├─ Payload: projectId, taskId, userId
├─ Trigger: User removes task from project
└─ Subscribers: Update UI, recalculate project metrics

ProjectArchived
├─ Payload: projectId, userId, archivedAt
├─ Trigger: User archives project
└─ Subscribers: Hide from main list, move to archive
```

### Notification Aggregate Events

```
NotificationCreated
├─ Payload: notificationId, userId, taskId, type, title, message, deliveryMethods
├─ Trigger: System event (task created, due, completed, etc.)
└─ Subscribers: Queue delivery attempts (email, push, etc.)

NotificationDelivered
├─ Payload: notificationId, userId, deliveryMethod, deliveredAt
├─ Trigger: Notification successfully sent
└─ Subscribers: Update delivery status, retry if failed

NotificationRead
├─ Payload: notificationId, userId, readAt
├─ Trigger: User reads notification
└─ Subscribers: Update user preferences, track engagement

NotificationDismissed
├─ Payload: notificationId, userId, dismissedAt
├─ Trigger: User dismisses notification
└─ Subscribers: Update user preferences, track engagement
```

---

## 6. Bounded Context Interactions

### Context Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                 Personal To-Do Manager System                │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐         ┌──────────────────┐          │
│  │ Identity Context │         │ Task Management  │          │
│  ├──────────────────┤         │    Context       │          │
│  │  User            │         ├──────────────────┤          │
│  │  - UserId        │         │  Task            │          │
│  │  - Email         │         │  - TaskId        │          │
│  │  - AuthProvider  │◄────────│  - UserId (FK)   │          │
│  └──────────────────┘         │  - Title         │          │
│          ▲                     │  - Priority      │          │
│          │                     │  - DueDate       │          │
│          │                     │  - Status        │          │
│          │                     └──────────────────┘          │
│          │                            ▲                       │
│          │                            │                       │
│          │     ┌──────────────────┐   │                      │
│          │     │ Notification     │   │                      │
│          │     │    Context       │   │                      │
│          │     ├──────────────────┤   │                      │
│          │     │ Notification     │   │                      │
│          │     │ - NotificationId │   │                      │
│          │     │ - UserId (FK)────┘   │                      │
│          │     │ - TaskId (FK)────────┘                      │
│          │     │ - Type                                       │
│          │     │ - Status                                     │
│          │     └──────────────────┘                          │
│          │                                                    │
│          └─ One-way dependency: Notification needs User      │
│                                                               │
│  ┌──────────────────┐                                        │
│  │  Project Context │                                        │
│  │  (v1.1 Future)   │                                        │
│  ├──────────────────┤                                        │
│  │  Project         │                                        │
│  │  - ProjectId     │                                        │
│  │  - UserId (FK)───┼──────────┐                             │
│  │  - TaskIds (FK)──┼──────────┼──────────────────────┐      │
│  └──────────────────┘          │                      │      │
│                                 ▼                      ▼      │
└────────────────────────────────────────────────────────────┘
```

### Context Relationships

| From Context | To Context | Type | Description |
|--------------|-----------|------|-------------|
| Identity | Task Mgmt | Depends On | Tasks belong to users |
| Identity | Notification | Depends On | Notifications sent to users |
| Identity | Project | Depends On | Projects belong to users |
| Task Mgmt | Notification | Depends On | Notifications about tasks |
| Task Mgmt | Project | Depends On | Tasks can belong to projects |
| Notification | - | No dependencies | Notifications only receive data |

### Anti-Corruption Layer (Planned for v2.0)

```
When integrating external services (email, SMS, push):
├─ Notification Context adapts external events
├─ Translation layer converts external format to internal
└─ Example: Email bounced → translate to NotificationDeliveryFailed event
```

---

## 7. Data Consistency Boundaries

### Consistency Model

```
Within Aggregate: Strong Consistency
├─ Task properties always consistent
├─ All updates atomic
└─ Version increment ensures conflict detection

Between Aggregates: Eventual Consistency
├─ User deletion eventually cascades to tasks
├─ Notification creation eventual (can lag task creation)
├─ Project membership changes eventual
└─ Reconciliation: Event sourcing + saga patterns (v2.0)

Real-Time Sync: Optimistic Updates
├─ Client updates immediately (perceived latency < 100ms)
├─ Server confirms or rejects asynchronously
├─ Version conflict resolves to last-write-wins
└─ Client broadcasts latest state to all devices
```

---

## 8. Ubiquitous Language

### Glossary of Terms

| Term | Definition | Context |
|------|-----------|---------|
| Task | Atomic unit of work user wants to complete | Task Management |
| Complete | Mark a task as done (not delete) | Task Management |
| Priority | Importance level of task (Low/Medium/High) | Task Management |
| Due Date | Deadline for task completion | Task Management |
| Tag | Label for organizing and filtering tasks | Task Management |
| Status | Current state of task (Pending/Completed) | Task Management |
| Project | Logical grouping of related tasks | Task Management (v1.1) |
| User | Person using the application | Identity |
| Notification | Alert or message sent to user | Notification |
| Sync | Propagate changes to all user devices | Technical |
| Real-Time | Updates visible within 500ms across devices | Technical |
| OAuth | External authentication via Google/GitHub | Identity |
| Aggregate | Cluster of entities treated as unit | DDD |
| Value Object | Immutable object with no identity | DDD |
| Bounded Context | Isolated domain with clear boundary | DDD |
| Domain Event | Significant business occurrence | DDD |

---

## 9. Domain Model UML Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              DOMAIN MODEL — UML                                 │
└─────────────────────────────────────────────────────────────────────────────────┘

┌──────────────────┐
│      User        │ (Aggregate Root)
├──────────────────┤
│ - userId: UUID   │
│ - email: Email   │
│ - name: String   │
│ - avatar: String │
│ - provider: Enum │◄───────────────────────┐
│ - createdAt: TS  │                        │
│ - updatedAt: TS  │                        │ 1
└──────────────────┘                        │
         │                            "owns"│
         │ 1                               │
         │                          ┌──────────────────────────────┐
         │                          │       Task                   │
         │                    ┌──────────────────────────────┤
         │                    │ (Aggregate Root)             │
         │                    ├──────────────────────────────┤
         │                    │ - taskId: UUID               │
         │                    │ - userId: UUID (FK)◄─────────┼─ references
         │                    │ - title: String (VO)         │
         │                    │ - description: String        │
         │                    │ - priority: Priority (VO)    │
         │                    │ - dueDate: Date (VO)         │
         │                    │ - status: TaskStatus (VO)    │
         │                    │ - tags: Tag[] (VO)           │
         │                    │ - createdAt: TS              │
         │                    │ - updatedAt: TS              │
         │                    │ - completedAt: TS (nullable) │
         │                    │ - version: Integer           │
         │                    └──────────────────────────────┘
         │                              │ *
         │ *                            │ "triggers"
         │                              │
    ┌────┴───────────────────────┐     │
    │                             │     │
    │                      ┌──────▼──────────────────────────┐
    │                      │    Notification                │
    │                      ├──────────────────────────────┤
    │                      │ (Aggregate Root)              │
    │                      ├──────────────────────────────┤
    │                      │ - notificationId: UUID        │
    │                      │ - userId: UUID (FK)◄──────────┼─ references
    │                      │ - taskId: UUID (FK, optional) │
    │                      │ - type: NotifType (VO)        │
    │                      │ - title: String               │
    │                      │ - message: String             │
    │                      │ - status: NotifStatus (VO)    │
    │                      │ - deliveryMethods: Enum[] (VO)│
    │                      │ - createdAt: TS               │
    │                      │ - readAt: TS (nullable)       │
    │                      │ - dismissedAt: TS (nullable)  │
    │                      └──────────────────────────────┘
    │
    │ *
    │ "owns"
    │
┌───▼──────────────────────────┐
│      Project                 │ (Aggregate Root)
├──────────────────────────────┤
│ - projectId: UUID            │
│ - userId: UUID (FK)──────────┼─ references
│ - name: String               │
│ - description: String        │
│ - color: Color (VO)          │
│ - status: ProjectStatus (VO) │
│ - taskIds: UUID[] (references)
│ - createdAt: TS              │
│ - updatedAt: TS              │
│ - archivedAt: TS (nullable)  │
└──────────────────────────────┘

VALUE OBJECTS:
┌────────────────┐    ┌─────────────┐    ┌───────────┐    ┌─────────┐
│   Priority     │    │   Status    │    │  DueDate  │    │  Tags   │
├────────────────┤    ├─────────────┤    ├───────────┤    ├─────────┤
│ LOW            │    │ PENDING     │    │ ISO 8601  │    │ String[]│
│ MEDIUM         │    │ COMPLETED   │    │ or null   │    │ max 10  │
│ HIGH           │    │             │    │           │    │         │
└────────────────┘    └─────────────┘    └───────────┘    └─────────┘

AGGREGATES:
┌─ UserAggregate:      User (root) — isolated, no composition
├─ TaskAggregate:      Task (root) — own priority, dueDate, status, tags
├─ ProjectAggregate:   Project (root) — owns task references (not entities)
└─ NotificationAggregate: Notification (root) — references Task externally
```

---

## 10. Aggregate Design Rationale

### Why Task is Its Own Aggregate (Not Child of User)

```
✓ Reasons:
  ├─ Tasks are independent business concepts
  ├─ Tasks have complex lifecycle and rules
  ├─ Tasks change frequently (more than user)
  ├─ Tasks can be queried independently
  ├─ Allows scaling tasks separately from users
  └─ Each task has version/conflict resolution

✗ Why NOT child of User:
  ├─ Would load all user tasks into memory (100+ tasks)
  ├─ Cannot update single task without fetching entire user
  ├─ User aggregate would be too large
  └─ Violates single responsibility
```

### Why Project References Task (Not Embedded)

```
✓ Reasons:
  ├─ Task can exist without project
  ├─ Task can belong to multiple projects (future)
  ├─ Avoids loading all tasks into project aggregate
  ├─ Allows independent task modifications
  └─ Cleaner separation of concerns

✗ Why NOT embed tasks:
  ├─ Project would hold 1000+ task objects
  ├─ Large memory footprint
  ├─ Slow serialization/deserialization
  └─ Difficult to modify single task
```

### Why Notification References Task Externally

```
✓ Reasons:
  ├─ Notification is immutable (no updates)
  ├─ Task can be deleted independently
  ├─ Notification has independent lifecycle
  ├─ Prevents notification bloat on task
  └─ Allows independent notification queries

✗ Why NOT aggregate:
  ├─ Violates immutability (task updates would need notification updates)
  ├─ Task ownership would increase
  └─ No clear root aggregate boundary
```

---

## 11. Implementation Notes (Not Code)

### Repository Responsibilities

**UserRepository**:
- Load user by ID
- Load user by email
- Create user
- Update user profile
- Delete user (cascade)

**TaskRepository**:
- Load task by ID
- Load all tasks for user (with filters)
- Create task
- Update task (with version check)
- Delete task (soft delete)
- Search tasks (by title, description)
- Batch load tasks by ID

**ProjectRepository**:
- Load project by ID
- Load all projects for user
- Create project
- Update project
- Archive project
- Manage task membership

**NotificationRepository**:
- Load notification by ID
- Load unread notifications for user
- Create notification
- Update notification status
- Delete expired notifications (batch)
- Search notifications by type

### Service Layer (Not Shown)

- TaskService: Orchestrates task operations (create, complete, delete)
- UserService: Manages user lifecycle
- NotificationService: Creates and delivers notifications
- SyncService: Manages real-time sync and conflict resolution

### Saga Pattern (Future - v2.0)

For distributed transactions across aggregates:
```
Example: Delete User Saga
├─ Step 1: Validate user exists
├─ Step 2: Delete all tasks (compensation: restore)
├─ Step 3: Delete all notifications (compensation: restore)
├─ Step 4: Delete user (compensation: restore)
└─ On failure: Execute all compensations in reverse order
```

---

## 12. Domain Model Evolution Path

### Current State (MVP)

```
Aggregates Implemented:
├─ UserAggregate ✓
├─ TaskAggregate ✓
└─ NotificationAggregate (minimal, v1.1)
```

### v1.1 Enhancement

```
Aggregates Added:
├─ ProjectAggregate (task grouping)
├─ RecurringTaskAggregate (task templates)
└─ Enhanced Notification (multi-channel delivery)

Domain Events:
├─ ProjectCreated, ProjectUpdated, ProjectArchived
├─ TaskRecurred, RecurrenceCompleted
└─ NotificationDelivered (for all channels)
```

### v2.0 Expansion

```
Aggregates Added:
├─ SharedTaskAggregate (team collaboration)
├─ TaskDependencyAggregate (task blocking)
├─ TeamAggregate (group ownership)
├─ WorkspaceAggregate (multi-tenant isolation)
└─ IntegrationAggregate (third-party sync)

Bounded Contexts:
├─ CollaborationContext
├─ IntegrationContext
├─ AnalyticsContext
└─ WorkspaceContext

Anti-Corruption Layers:
├─ For external task managers (import/export)
├─ For calendar systems (integration)
└─ For email clients (task capture)
```

---

This domain model provides a solid foundation for implementing the Personal To-Do Manager while maintaining clear boundaries, single responsibility, and evolving functionality through well-defined aggregates and bounded contexts.

