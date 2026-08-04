# Phase 7: WebSocket Notifications Specification

**Version**: 1.0  
**Status**: Design Phase  
**Date**: 2026-07-23  
**Architect**: Realtime Systems Team  

---

## Executive Summary

Complete WebSocket architecture for real-time task notifications. Specifies 10 critical areas: connection flows, authentication, event types, payload contracts, subscription behavior, ACK handling, error processing, reconnection strategy, security controls, and notification scheduling logic.

**Key Decisions**:
- Session-based authentication (reuses Phase 3 OAuth sessions via HTTP-only cookies)
- 60-second periodic refresh with delta-based updates (added/removed/updated)
- Optional ACK for delivery tracking (no functional impact if not sent)
- Exponential backoff reconnection with jitter (prevents thundering herd)
- Per-user 5-connection limit (supports multi-device, prevents exhaustion)
- Multi-layer rate limiting and DoS prevention

---

## 1. Connection Flow

### WebSocket Upgrade Handshake

**URL**: `wss://api.todomanager.com/api/notifications` (production) | `ws://localhost:3000/api/notifications` (dev)

**Transport**: WebSocket over HTTP/HTTPS with session cookie authentication

**Sequence**:
1. Client initiates WebSocket upgrade to `/api/notifications`
2. Browser automatically includes authentication cookie from Phase 3 OAuth session
3. Server receives upgrade request, validates session cookie
4. Server extracts user_id from session in Redis
5. If valid → HTTP 101 Switching Protocols accepted, connection established
6. If invalid → HTTP 401 Unauthorized, connection rejected
7. Server immediately sends AUTHENTICATED message with user confirmation
8. Server sends INITIAL_BATCH with current notification state (baseline)
9. Connection ready for client to send SUBSCRIBE and ACK messages

### Connection Lifecycle States

```
CONNECTING 
  ↓
AUTHENTICATED (server confirms identity)
  ↓
INITIAL_BATCH_SENT (baseline notifications provided)
  ↓
READY (awaiting SUBSCRIBE from client)
  ↓
NOTIFICATION_EVENTS (60-second refresh cycle begins)
  ↓
(idle timeout, network failure, server restart)
  ↓
CLOSED → AUTO_RECONNECT (exponential backoff with jitter)
```

### Timeout and Keep-Alive

- **Idle Timeout**: 5 minutes without any message activity
- **Ping/Pong Mechanism**: 
  - Server sends WebSocket ping every 60 seconds
  - Client must respond with pong within 10 seconds
  - Failure to pong → connection closed with code 1011 (Server Error)
  - Client auto-reconnects per reconnection strategy
  - Purpose: Detect hung connections (browser crash, network disconnect at layer 3)

### Connection Limits

- **Per User**: Maximum 5 concurrent connections
  - Supports legitimate multi-device scenarios (phone, laptop, tablet)
  - Prevents resource exhaustion attacks
  - 6th connection attempt → 1008 (policy violation) error
- **Per IP**: Maximum 10 connections per minute
  - Prevents brute-force connection flooding
- **Global**: Maximum 10,000 concurrent connections across all users

---

## 2. Authentication Flow

### Initial Session Validation

**Cookie-Based Authentication**:

1. User authenticates via OAuth (Phase 3) → Session created in Redis with 30-day TTL
2. Session ID stored in HTTP-only, Secure, SameSite=Strict cookie
3. Browser makes WebSocket upgrade request to `/api/notifications`
4. Cookie automatically included by browser (same-origin request)
5. Server receives request with Cookie header

**Validation Process**:

1. Extract session ID from Cookie header
2. Look up session in Redis by session ID
3. Validate session data:
   - Session key exists in Redis (hasn't been deleted by logout)
   - Session contains user_id field
   - Session TTL > 0 (not expired)
4. If valid → Extract user_id from session data
5. If invalid → Respond HTTP 401 Unauthorized, close connection

**Connection Binding**:

- Each WebSocket connection immutably bound to single user_id (extracted from session)
- user_id cannot change during connection lifetime
- Prevents privilege escalation (user cannot become different user mid-connection)
- All queries and notifications filtered by this user_id

### Re-authentication and Reconnection

**Scenario: Brief Network Disconnect (< 5 minutes)**

```
1. Connection drops (network failure, user closes tab, etc.)
2. Client detects close event
3. Client auto-reconnects within 1-5 seconds
4. Same session cookie still valid (HTTP-only, persisted by browser)
5. Server accepts connection with same user_id
6. No manual login required
7. User sees notifications resume seamlessly
```

**Scenario: Logout During Active Connection**

```
1. User clicks logout button (Phase 3)
2. Logout endpoint deletes session from Redis
3. Next server operation (NOTIFICATION send, ACK receive) validates session
4. Session lookup fails (deleted by logout)
5. Server sends ERROR with code SESSION_EXPIRED
6. Server closes WebSocket connection with code 1011
7. Client receives 1011 close code
8. Client ceases auto-reconnect attempts (would fail anyway)
9. Browser redirects to login page
```

**Scenario: Session Expiration During Connection (30-day TTL)**

```
1. User authenticated and connected via WebSocket
2. 30 days pass, session TTL in Redis reaches 0
3. Session key auto-deleted by Redis
4. Next server operation (NOTIFICATION send) performs session validation
5. Session lookup fails (expired)
6. Server closes WebSocket with code 1011 (try again later)
7. Client interprets 1011 as "please re-authenticate"
8. Client redirects user to login page
9. User logs in again via OAuth
```

### Session Isolation Guarantees

- **No Cross-User Data**: All notifications filtered strictly by user_id
- **Ownership Enforcement**: Server validates user_id matches on every database query
- **No Privilege Escalation**: user_id from session only (immutable, not from client input)
- **Impossible to Access Another User's Tasks**: Even if attacker guesses task UUID, query filters by user_id first

---

## 3. Event Types

### Server → Client Messages

#### AUTHENTICATED

**Timing**: Immediately after connection accepted (first message)

**Purpose**: Confirm successful authentication and signal readiness for SUBSCRIBE

**JSON Schema**:
```json
{
  "type": "authenticated",
  "userId": "user_123",
  "timestamp": 1690123456789,
  "message": "Authenticated as user_123. Ready to subscribe to notifications."
}
```

**Fields**:
- `type`: Literal string "authenticated" (required)
- `userId`: User ID from session (echoed back for client verification)
- `timestamp`: Server time when authentication completed (Unix milliseconds, UTC)
- `message`: Human-readable confirmation string

**Client Action**: Informational only. No business logic triggered. Client may now send SUBSCRIBE.

**Example**:
```
Server → Client:
{"type": "authenticated", "userId": "user_123", "timestamp": 1690123456789}

Client: Logs successful auth, prepares to send SUBSCRIBE message
```

---

#### INITIAL_BATCH

**Timing**: After AUTHENTICATED, before first NOTIFICATION event

**Purpose**: Provide snapshot of current notification state to prevent loss during subscription setup

**JSON Schema**:
```json
{
  "type": "initial_batch",
  "timestamp": 1690123456789,
  "overdue": [
    {
      "notificationId": "notif_001",
      "taskId": "task_123",
      "taskTitle": "Complete project proposal",
      "dueDate": "2026-07-20",
      "daysOverdue": 3,
      "projectName": "Q3 Planning"
    },
    {
      "notificationId": "notif_002",
      "taskId": "task_456",
      "taskTitle": "Review budget",
      "dueDate": "2026-07-19",
      "daysOverdue": 4,
      "projectName": "Finance"
    }
  ],
  "dueSoon": [
    {
      "notificationId": "notif_003",
      "taskId": "task_789",
      "taskTitle": "Prepare presentation",
      "dueDate": "2026-07-26",
      "daysUntilDue": 3,
      "projectName": "Marketing"
    }
  ]
}
```

**Fields**:
- `type`: Literal "initial_batch"
- `timestamp`: Server time when batch generated (Unix milliseconds, UTC)
- `overdue`: Array of notification objects for overdue tasks (status != DONE, dueDate < today)
- `dueSoon`: Array of notification objects for due-soon tasks (status != DONE, dueDate within next 3 days)

**NotificationObject Fields**:
- `notificationId`: Unique identifier (UUID v4) for this notification instance
- `taskId`: Reference to Task entity (UUID v4)
- `taskTitle`: Task name/title (1-255 characters)
- `dueDate`: ISO 8601 date format YYYY-MM-DD (UTC timezone)
- `daysOverdue` (overdue only): Number of days past due (non-negative integer)
- `daysUntilDue` (dueSoon only): Number of days until due (non-negative integer)
- `projectName`: Human-readable project name for context (1-255 characters)

**Client Action**:
1. Store notifications in client state (local React/Vue store)
2. Do NOT treat as new notifications (these are baseline, already known to server)
3. Render to UI (badge shows count, panel shows list)
4. Prepare to merge incoming NOTIFICATION events with this baseline

**Why Sent Before SUBSCRIBE**:
- Prevents race condition where client sends SUBSCRIBE, server responds NOTIFICATION, but client hasn't stored baseline yet
- Client can safely assume all NOTIFICATION deltas relative to this INITIAL_BATCH
- Prevents notification loss if messages arrive out of order

---

#### NOTIFICATION

**Timing**: Every 60 seconds at :00 mark (14:30:00, 14:31:00, etc.), or immediately on task change (Phase 8 enhancement)

**Purpose**: Periodic refresh of notification state with delta from previous state (only changes sent, not entire state)

**JSON Schema**:
```json
{
  "type": "notification",
  "timestamp": 1690123456789,
  "changes": {
    "added": [
      {
        "notificationId": "notif_004",
        "taskId": "task_999",
        "taskTitle": "New urgent task",
        "dueDate": "2026-07-21",
        "daysOverdue": 2,
        "projectName": "Operations",
        "category": "overdue"
      }
    ],
    "removed": [
      {
        "notificationId": "notif_001",
        "taskId": "task_123",
        "reason": "task_marked_complete"
      }
    ],
    "updated": [
      {
        "notificationId": "notif_003",
        "taskId": "task_789",
        "taskTitle": "Prepare presentation",
        "dueDate": "2026-07-26",
        "daysUntilDue": 2,
        "projectName": "Marketing",
        "category": "due_soon",
        "changeReason": "time_passed"
      }
    ]
  }
}
```

**Fields**:
- `type`: Literal "notification"
- `timestamp`: Server time when refresh computed (Unix milliseconds, UTC)
- `changes`: Object containing up to 3 optional arrays

**Changes Object**:
- `added`: New notifications since last refresh (new tasks matching criteria)
- `removed`: Notifications that no longer apply (task marked done, due date passed, etc.)
- `updated`: Existing notifications with changed properties (daysUntilDue decremented, category changed)

**Removal Reasons**:
- `"task_marked_complete"`: Task status changed to DONE
- `"due_date_passed"`: daysUntilDue reached 0, now in past (moved to overdue or removed entirely if past due)
- `"task_deleted"`: Task deleted
- `"project_deleted"`: Task's project deleted (cascading)

**Change Reasons**:
- `"new_task"`: Task created with future due date
- `"status_updated"`: Task status changed (but not to DONE)
- `"due_date_changed"`: Due date modified
- `"time_passed"`: Days until due decreased (24 hours elapsed)

**Client Action**:
1. Apply `added` notifications to local state (appear in UI)
2. Remove `removed` notifications from local state (disappear from UI)
3. Merge `updated` notifications (update existing entries with new properties)
4. Recalculate badge count
5. Optionally animate new notifications (toast, badge highlight, sound)

---

#### ERROR

**Timing**: When server cannot process client message or internal error occurs

**Purpose**: Signal error condition without closing connection (recovery possible)

**JSON Schema**:
```json
{
  "type": "error",
  "timestamp": 1690123456789,
  "errorCode": "INVALID_SUBSCRIBE_PAYLOAD",
  "message": "SUBSCRIBE message must include 'overdue' or 'dueSoon' field",
  "details": {
    "receivedPayload": {
      "type": "subscribe"
    },
    "expectedFields": ["overdue", "dueSoon"],
    "example": {
      "type": "subscribe",
      "overdue": true,
      "dueSoon": false
    }
  }
}
```

**Fields**:
- `type`: Literal "error"
- `timestamp`: Server time when error occurred
- `errorCode`: Standardized error identifier (see Section 7)
- `message`: Human-readable error description (1-500 characters)
- `details`: Additional context (structure varies by error type)

**Client Action**:
- Log error details to console for debugging
- If error is recoverable (400-level), fix and retry
- If error is unrecoverable (401), close connection and redirect to login
- If error is server error (500), wait and reconnect with exponential backoff

---

#### PONG

**Timing**: Response to client PING (implicit WebSocket frame protocol)

**Format**: WebSocket ping/pong frame (binary protocol, not JSON)

**Server Behavior**:
- Automatically responds to client pings with pong (handled by WebSocket library)
- Sends ping to client every 60 seconds
- Expects pong response within 10 seconds
- If pong not received → closes connection with code 1011

**Client Action**: 
- Automatically respond to pings with pongs (handled by WebSocket library)
- Usually no explicit code needed (WebSocket.js or Socket.IO handles automatically)

---

### Client → Server Messages

#### SUBSCRIBE

**Timing**: After AUTHENTICATED received, typically before or after INITIAL_BATCH

**Purpose**: Specify which notification categories to receive (opt-in)

**JSON Schema**:
```json
{
  "type": "subscribe",
  "overdue": true,
  "dueSoon": true
}
```

**Fields**:
- `type`: Literal "subscribe" (required)
- `overdue`: Boolean indicating whether to receive OVERDUE notifications (optional, default false)
- `dueSoon`: Boolean indicating whether to receive DUE_SOON notifications (optional, default false)

**Semantics**:

- `{"type": "subscribe", "overdue": true, "dueSoon": true}` = Subscribe to both categories
- `{"type": "subscribe", "overdue": true}` = Subscribe to overdue only, unsubscribe from dueSoon
- `{"type": "subscribe", "dueSoon": true}` = Subscribe to due-soon only, unsubscribe from overdue
- `{"type": "subscribe"}` = Unsubscribe from all categories (empty message)
- `{"type": "subscribe", "overdue": false, "dueSoon": false}` = Explicit unsubscribe

**Server Behavior**:
1. Receive SUBSCRIBE message
2. Update client's subscription state immediately (in-memory store)
3. Do NOT send INITIAL_BATCH again (only sent once per connection)
4. Include only subscribed categories in next scheduled NOTIFICATION refresh
5. Omit unsubscribed categories from future NOTIFICATION events

**Client Action**:
- Send immediately after receiving AUTHENTICATED
- Can send multiple times to change preferences dynamically
- If user toggles notification settings in UI, send updated SUBSCRIBE

**Example Flow**:
```
Client receives AUTHENTICATED
Client sends: {"type": "subscribe", "overdue": true, "dueSoon": false}
Server updates subscription state for this connection
Next 60-second refresh sends NOTIFICATION with only "overdue" array
```

---

#### ACK

**Timing**: After receiving NOTIFICATION from server (optional but recommended)

**Purpose**: Acknowledge notification receipt and enable server-side delivery tracking

**JSON Schema**:
```json
{
  "type": "ack",
  "notificationId": "notif_004"
}
```

**Fields**:
- `type`: Literal "ack" (required)
- `notificationId`: UUID of notification being acknowledged (from NOTIFICATION event)

**Server Behavior**:
1. Receive ACK message
2. Log delivery timestamp (sendTime, ackTime, latency)
3. Store in server-side delivery tracking log
4. Update monitoring dashboard metrics
5. No functional behavior change based on ACK presence or absence
6. Notification state NOT modified by ACK (notification stays in state regardless)
7. Connection NOT affected if ACK not sent (graceful)

**Client Action**:
- Send immediately after displaying notification to user
- Improves observability and monitoring
- Optional for basic functionality but recommended for production
- If client doesn't send ACK, no error occurs (best-effort)

**Example**:
```
Server sends: {"type": "notification", "changes": {"added": [{"notificationId": "notif_004", ...}]}}
Client displays notification in UI
Client sends: {"type": "ack", "notificationId": "notif_004"}
Server logs delivery at timestamp T
```

---

## 4. Payload Contracts

### Type Safety Contracts

**Inbound (Client → Server)**:

```
ClientMessage = SubscribeMessage | AckMessage

SubscribeMessage {
  type: "subscribe" (literal, required)
  overdue?: boolean (optional, default omitted)
  dueSoon?: boolean (optional, default omitted)
}

AckMessage {
  type: "ack" (literal, required)
  notificationId: string (UUID v4 format, required)
}

Validation Rules:
  - Every message MUST have "type" field
  - Unknown "type" values → ERROR response with UNKNOWN_MESSAGE_TYPE
  - Missing required fields → ERROR response with INVALID_[TYPE]_PAYLOAD
  - Invalid field formats (UUID, string length) → ERROR with INVALID_FIELD_VALUE
```

**Outbound (Server → Client)**:

```
ServerMessage = 
  | AuthenticatedMessage
  | InitialBatchMessage
  | NotificationMessage
  | ErrorMessage
  | PongMessage

AuthenticatedMessage {
  type: "authenticated" (literal)
  userId: string (from session)
  timestamp: number (Unix milliseconds)
  message: string (human-readable)
}

InitialBatchMessage {
  type: "initial_batch" (literal)
  timestamp: number
  overdue: NotificationObject[]
  dueSoon: NotificationObject[]
}

NotificationMessage {
  type: "notification" (literal)
  timestamp: number
  changes: {
    added?: NotificationObject[]
    removed?: Array<{notificationId: string, taskId: string, reason: string}>
    updated?: NotificationObject[]
  }
}

NotificationObject {
  notificationId: string (UUID v4)
  taskId: string (UUID v4)
  taskTitle: string (1-255 characters)
  dueDate: string (YYYY-MM-DD format, UTC)
  daysOverdue?: number (non-negative, omitted if not applicable)
  daysUntilDue?: number (non-negative, omitted if not applicable)
  projectName: string (1-255 characters)
  category?: "overdue" | "due_soon" (omitted if not changing)
  changeReason?: string (omitted if not applicable)
}

ErrorMessage {
  type: "error" (literal)
  timestamp: number
  errorCode: string (enumerated, see Section 7)
  message: string (1-500 characters)
  details?: object (structure varies by error type)
}

PongMessage (WebSocket protocol frame, not JSON)
```

### Date & Time Format

- **Dates**: ISO 8601 format `YYYY-MM-DD` (e.g., "2026-07-23"), UTC timezone only
- **Timestamps**: Unix epoch milliseconds (e.g., 1690123456789), UTC timezone
- **Timezone Handling**: All server calculations in UTC. Client responsible for converting to local timezone for display.
- **Comparison Logic**:
  - OVERDUE: `dueDate < today (UTC)`
  - DUE_SOON: `dueDate >= today (UTC) AND dueDate <= today + 3 days (UTC)`

### Encoding & Constraints

- **Format**: JSON (UTF-8 text)
- **Max Payload Size**: 1 MB per message (WebSocket frame limitation)
- **Character Encoding**: UTF-8, no special character handling needed
- **Case Sensitivity**: All field names lowercase (JSON is case-sensitive)
- **Field Ordering**: No guaranteed order (client must use object property access, not index-based)
- **String Limits**:
  - taskTitle, projectName: 1-255 characters (allow spaces, punctuation, emojis)
  - errorCode: Alphanumeric + underscore only (INVALID_SUBSCRIBE_PAYLOAD format)
  - UUID fields: Standard RFC 4122 format (8-4-4-4-12 hex digits)

---

## 5. Subscription Behavior

### Initial Subscription State

**Default State**: No subscriptions active (both overdue and dueSoon false)

**Rationale**: Explicit opt-in model prevents unwanted notifications. User controls what they receive.

**Initial Connection Flow**:
```
1. Client connects to /api/notifications
2. Server validates session
3. Server sends AUTHENTICATED
4. Server sends INITIAL_BATCH (empty arrays since no subscriptions active)
5. Client receives INITIAL_BATCH
6. Client decides to subscribe
7. Client sends SUBSCRIBE with preferences
8. Server updates subscription state for this connection
9. Next 60-second NOTIFICATION refresh includes subscribed categories only
10. User sees first real notifications in UI
```

### Subscription State Change

**Scenario: User Changes Preferences in UI**

```
1. User navigates to Notification Settings in UI
2. User unchecks "Due Soon" notifications
3. Client immediately sends SUBSCRIBE message:
   {"type": "subscribe", "overdue": true, "dueSoon": false}
4. Server receives and updates subscription state
5. Next 60-second NOTIFICATION refresh:
   - Includes "overdue" array with overdue tasks
   - Omits "dueSoon" array
6. Client receives NOTIFICATION without dueSoon
7. Client removes due-soon notifications from UI
8. User sees notification count decrease
```

### Multiple Subscriptions (Multi-Tab, Multi-Device)

**Scenario: User Has Multiple Tabs/Devices Connected**

```
Device A (Phone):
  - Connects and subscribes to OVERDUE only
  - Receives NOTIFICATION events with only "overdue" array

Device B (Laptop):
  - Connects and subscribes to DUE_SOON only
  - Receives NOTIFICATION events with only "dueSoon" array

Server:
  - Maintains separate subscription state per connection
  - Each connection receives independent NOTIFICATION events
  - No cross-device synchronization (each device independent)
```

**Implications**:
- Users can have different notification preferences on different devices
- Changing preferences on one device doesn't affect other devices
- If user wants consistency, they must change settings on each device

### Explicit Unsubscribe

**Scenario: User Disables All Notifications**

```
1. User unchecks all notification options in Settings
2. Client sends:
   {"type": "subscribe", "overdue": false, "dueSoon": false}
3. Server updates subscription state (both false)
4. Next NOTIFICATION still sent, but with empty arrays:
   {
     "type": "notification",
     "changes": {
       "added": [],
       "removed": [],
       "updated": []
     }
   }
5. Client receives NOTIFICATION with empty changes
6. UI shows 0 notifications
7. No notifications displayed to user
```

### Implicit Unsubscribe (Connection Close)

**Scenario: Connection Drops**

```
1. Connection closes (network failure, timeout, etc.)
2. Server retains subscription state for 5 minutes (grace period)
3. If client reconnects within 5 minutes:
   - Same session, same subscription state restored
   - No lost notifications (batched on reconnect)
4. If client doesn't reconnect within 5 minutes:
   - Subscription state automatically discarded
   - Connection slot freed for new connection
5. New connection (after 5 min idle) resets to default (no subscriptions)
   - Client must send new SUBSCRIBE to activate
```

---

## 6. ACK Behavior

### Acknowledgment Semantics

**Purpose**: Enable delivery tracking and monitoring without affecting business logic

**Guarantee Level**: Best-effort. ACK is optional from client perspective.

**Flow**:
```
1. Server sends NOTIFICATION event to client
   - Generates notificationId (UUID)
   - Queues for delivery to WebSocket connection
   - Records sentTimestamp

2. WebSocket layer delivers message
   - TCP guarantees delivery once message sent
   - Message arrives on client (99.9%+ reliability)

3. Client receives message
   - WebSocket onmessage event fires
   - Client parses JSON

4. Client displays notifications in UI
   - Updates badge count
   - Renders notification panel
   - Possibly plays sound, browser notification

5. Client decides to acknowledge
   - Sends ACK message with notificationId
   - Or skips (no error or penalty)

6. Server receives ACK
   - Logs delivery timestamp (ackedTimestamp)
   - Calculates latency: ackedTimestamp - sentTimestamp
   - Updates monitoring metrics
   - No functional change (notification state stays same)
```

### ACK Timing & Latency

**Recommended Timeline**:

```
Event                        Time    Latency from Send
Server sends NOTIFICATION    T+0ms   
Client receives (network)    T+20ms  20ms (network latency)
Client renders in UI         T+50ms  50ms (total)
Client sends ACK             T+80ms  80ms (total)
Server receives ACK          T+100ms 100ms (total)
```

**Acceptable Delay Ranges**:

- **< 1 second**: Excellent (real-time, immediate acknowledgment)
- **1-5 seconds**: Good (user viewed notification and acknowledged)
- **5-60 seconds**: Acceptable (user eventually saw and acknowledged)
- **> 60 seconds**: Acceptable (late but still useful)
- **Missing**: Acceptable (ACK optional, no functional impact)

### ACK Server-Side Tracking

**Tracking Record**:

```json
{
  "notificationId": "notif_004",
  "userId": "user_123",
  "taskId": "task_999",
  "sentTimestamp": 1690123456789,
  "receivedTimestamp": 1690123456809,
  "ackedTimestamp": 1690123456880,
  "deliveryLatencyMs": 20,
  "ackLatencyMs": 91
}
```

**Uses**:

- **Monitoring**: Track delivery success rate (% of notifications acked within 60s)
- **Alerting**: Alert if ACK rate drops below threshold (indicates network or UI issues)
- **Debugging**: Investigate why user didn't see notification (network delay? UI crash? User not looking?)
- **Performance**: Measure network latency trends, identify slow users/regions
- **Analytics**: Understand notification engagement (which notification types get acked most?)

### Non-Acked Notifications (ACK Missing)

**Handling**:

```
Scenario: NOTIFICATION sent but ACK never received

Reason (likely):
  - Network latency (ack message lost)
  - Client UI crash before sending ACK
  - User closed tab/browser
  - Client-side bug in ACK logic
  
Server Behavior:
  - Notification treated as delivered (TCP guarantees)
  - No retry sent automatically (would duplicate notifications)
  - No error raised to client
  - Notification stays in state until next update (due date passes, task marked done, etc.)
  
Why no retry?
  - TCP guarantees delivery once sent (if ack doesn't arrive, probably client UI issue, not delivery issue)
  - Resending would duplicate notifications (confusing to user)
  - Next 60-second refresh ensures state stays in sync anyway
  
Implication:
  - Notification may appear on user's device even if no ACK received
  - Lack of ACK doesn't mean delivery failed
  - ACK is monitoring-only, not required for functionality
```

---

## 7. Error Handling

### Server-Side Error Detection

**Detection Process**:

```
1. Message received from client
2. Attempt to parse as JSON
   → INVALID_JSON: Malformed JSON, cannot parse
   
3. Extract "type" field from parsed object
   → MISSING_TYPE: No "type" field present
   
4. Validate "type" is recognized
   → UNKNOWN_MESSAGE_TYPE: "type" not in (subscribe, ack)
   
5. Validate message payload against schema
   → INVALID_SUBSCRIBE_PAYLOAD: Required field missing (overdue or dueSoon)
   → INVALID_ACK_PAYLOAD: Required field missing (notificationId)
   
6. Validate field values (format, constraints)
   → INVALID_FIELD_VALUE: UUID malformed, string too long, etc.
   
7. Rate limiting checks
   → RATE_LIMITED: Too many messages from this connection (> 100/min)
```

### Error Codes & Responses

| Code | HTTP Equivalent | Cause | Client Action | Recoverable |
|------|---|---|---|---|
| `INVALID_JSON` | 400 | Malformed JSON message | Parse and retry with valid JSON | ✅ Yes |
| `MISSING_TYPE` | 400 | No "type" field in JSON | Add "type" field and retry | ✅ Yes |
| `UNKNOWN_MESSAGE_TYPE` | 400 | "type" not in (subscribe, ack) | Use valid type and retry | ✅ Yes |
| `INVALID_SUBSCRIBE_PAYLOAD` | 400 | Missing overdue/dueSoon fields | Include at least one field, retry | ✅ Yes |
| `INVALID_ACK_PAYLOAD` | 400 | Missing notificationId field | Add notificationId, retry | ✅ Yes |
| `INVALID_FIELD_VALUE` | 400 | Field value malformed (UUID, string length) | Fix format, retry | ✅ Yes |
| `UNAUTHORIZED_ACCESS` | 401 | User not authenticated or session expired | Close connection, redirect to login | ❌ No |
| `SESSION_EXPIRED` | 401 | Session became invalid during connection | Close connection, user must re-login | ❌ No |
| `RATE_LIMITED` | 429 | Client sending too many messages (> 100/min) | Throttle message rate | ✅ Yes |
| `INTERNAL_ERROR` | 500 | Unexpected server error (DB failure, etc.) | Reconnect with backoff | ✅ (Eventually) |

### Error Response Example

**Scenario: Client Sends Malformed SUBSCRIBE**

```json
Client sends (missing required field):
{
  "type": "subscribe"
}

Server responds:
{
  "type": "error",
  "timestamp": 1690123456789,
  "errorCode": "INVALID_SUBSCRIBE_PAYLOAD",
  "message": "SUBSCRIBE message must include 'overdue' or 'dueSoon' field",
  "details": {
    "receivedPayload": {
      "type": "subscribe"
    },
    "expectedFields": ["overdue", "dueSoon"],
    "example": {
      "type": "subscribe",
      "overdue": true,
      "dueSoon": false
    }
  }
}

Client action:
1. Log error
2. Recognizes error code (INVALID_SUBSCRIBE_PAYLOAD)
3. Extracts example from details
4. Sends corrected message: {"type": "subscribe", "overdue": true, "dueSoon": true}
```

### Error Recovery

**Client Behavior After Receiving ERROR**:

**Recoverable Errors (400-level)**:
```
1. Receive ERROR message
2. Log error details to console
3. Analyze "details" field for guidance
4. Fix the error based on example or expectedFields
5. Resend corrected message
6. Connection stays open (no need to reconnect)
7. Proceed normally
```

**Unrecoverable Errors (401)**:
```
1. Receive ERROR message with UNAUTHORIZED_ACCESS or SESSION_EXPIRED
2. Close WebSocket connection deliberately
3. Redirect user to login page
4. User must re-authenticate via OAuth (Phase 3)
5. Establish new WebSocket connection after re-auth
```

**Server Errors (500)**:
```
1. Receive ERROR message with INTERNAL_ERROR
2. Log error
3. Wait with exponential backoff: 1s, 2s, 4s, 8s, 16s, 32s, 60s
4. Attempt to reconnect
5. If persistent (> 5 reconnection attempts), show user message: "Connection unavailable. Please try again later."
6. Eventually succeed (or exceed timeout)
```

### Silent Errors (No ERROR Message)

**Scenarios Where ERROR Not Possible**:

```
1. Connection drops abruptly (network failure, router restart)
   - WebSocket layer detects disconnection
   - No ERROR message possible (connection closed)
   - Client detects onclose event
   - Client initiates auto-reconnection per Section 8 strategy

2. Client sends message just before idle timeout fires
   - Message arrives after 5-minute timeout
   - Connection already closed by server
   - No ERROR response possible (connection gone)
   - Client detects onclose event
   - Client auto-reconnects

3. Client sends message while server shutting down
   - Server in graceful shutdown
   - May close connection before processing message
   - Connection closes with code 1001 (Going Away)
   - Client detects close code 1001 (not error, server shutting down)
   - Client auto-reconnects (will connect to new instance)

4. Severe server error (out of memory, crash)
   - Server process dies
   - Connection closed without close frame
   - Client detects abnormal close
   - Client auto-reconnects with exponential backoff
```

**Client Handling**:

Use WebSocket `onclose` and `onerror` event handlers to detect these silent errors, not ERROR messages.

```javascript
webSocket.onclose = (event) => {
  if (event.code === 1001) {
    // Server going away (graceful shutdown) - reconnect
  } else if (event.code === 1011) {
    // Server error - check if session expired
  } else {
    // Network error - reconnect with backoff
  }
}
```

---

## 8. Reconnect Behavior

### Automatic Reconnection Strategy

**Trigger**: Connection closes for any reason

**Strategy**: Exponential backoff with jitter (prevents thundering herd)

**Algorithm**:

```
Base delay = 1000 ms (1 second)
Max delay = 60000 ms (60 seconds)
Jitter = ±10% random

Attempt | Base Delay | Jitter Range    | Actual Delay | Time Since Start
1       | 1s         | 900-1100ms      | 1.0-1.1s     | 1-1.1s
2       | 2s         | 1800-2200ms     | 1.8-2.2s     | 3.0-3.3s
3       | 4s         | 3600-4400ms     | 3.6-4.4s     | 6.8-7.7s
4       | 8s         | 7200-8800ms     | 7.2-8.8s     | 14.4-16.5s
5       | 16s        | 14400-17600ms   | 14.4-17.6s   | 29.4-34.0s
6       | 32s        | 28800-35200ms   | 28.8-35.2s   | 58.8-69.2s
7       | 60s (cap)  | 54000-66000ms   | 54-66s       | 113.4-135.2s
8+      | 60s (cap)  | 54000-66000ms   | 54-66s       | 167.4-201.2s...
```

**Jitter Rationale**:
- Without jitter: All users reconnect at exactly same moment → thundering herd → server overwhelmed
- With jitter: Reconnections distributed over time window → server handles gracefully

**Example**:
```
100,000 users lose connection simultaneously
Without jitter: All 100K reconnect at exactly T+1s → server receives 100K req/s → overloaded
With jitter: Reconnects distributed over 900-1100ms → server receives ~90K req/s → manageable
```

### State Recovery on Reconnect

**Scenario 1: Brief Disconnect (< 5 minutes)**

```
1. Connection drops (network hiccup, tab loses focus, etc.)
2. Client detects close event
3. Client waits 1-1.1 seconds (backoff attempt 1)
4. Client reconnects to /api/notifications
5. Server validates session cookie
   - Same session still valid (< 5 min)
   - Session TTL still > 0
6. Server accepts connection
7. Extracts user_id (same as before)
8. Sends AUTHENTICATED (same user_id)
9. Sends INITIAL_BATCH
   - Subscription state RESTORED from server-side cache (5 min TTL)
   - Notifications reflect current state
10. Client receives INITIAL_BATCH and updates UI
11. User sees notifications resume seamlessly
12. No notification loss
13. User experience: Brief flicker (connection lost + regained)
```

**Scenario 2: Extended Disconnect (> 5 minutes, < 30 days)**

```
1. User closes laptop, sleeps 8 hours
2. Client auto-reconnects at some point during sleep (or on wake-up)
3. Server validates session cookie
   - Session still valid (30-day TTL not reached)
   - 8 hours have passed → subscription state cache expired (5-min TTL)
4. Server accepts connection, but subscription state lost
5. Sends AUTHENTICATED
6. Sends INITIAL_BATCH with empty arrays (no subscriptions active)
7. Client receives INITIAL_BATCH (empty)
8. Client must re-SUBSCRIBE to receive notifications
9. Client sends: {"type": "subscribe", "overdue": true, "dueSoon": true}
10. Next 60-second refresh sends NOTIFICATION with subscribed categories
11. User sees notifications resume (after re-subscribing)
12. No notification loss (just requires re-SUBSCRIBE)
```

**Scenario 3: Very Extended Disconnect (> 30 days)**

```
1. User goes on vacation (30+ days away)
2. Browser session cookie still present (persistent in browser)
3. Client auto-reconnects after sleep/wake
4. Server validates session cookie
   - Session lookup in Redis fails (expired and deleted after 30 days)
5. Server responds 401 Unauthorized
6. WebSocket connection rejected
7. Client detects 401 close code
8. Client ceases auto-reconnect attempts (would fail anyway)
9. Browser redirects user to login page
10. User logs in again via OAuth (Phase 3)
11. New session created in Redis
12. New WebSocket connection established
13. Proceed as normal
```

### Maximum Reconnection Attempts

**Limit**: No hard limit on reconnection attempts

**Rationale**: User's session valid for 30 days. Can keep trying until then.

**Practical Considerations**:

```
After 3 minutes of failed reconnects (10 attempts):
  - Show UI indicator: "Connection lost. Reconnecting..."
  - User aware connection is down

After exponential backoff reaches 60 seconds:
  - Continue reconnecting at 60-sec intervals
  - But show user: "Connection unavailable. Will reconnect when online."
  - User can manually try or refresh if they want

User comes back online:
  - Connection re-established
  - Notifications resume
  - Indicator disappears
  - Seamless recovery
```

### Graceful Server Shutdown Reconnect

**Scenario: Server Deployment or Maintenance**

```
1. Server receives SIGTERM signal (deployment, maintenance, etc.)
2. Server initiates graceful shutdown:
   - Stops accepting new connections
   - Prepares to close existing connections
3. Server sends WebSocket close frame: Code 1001 (Going Away)
   - Signals: "I'm shutting down, try again later"
   - NOT: "You did something wrong" (code 1008 = policy violation)
4. All clients receive close frame with code 1001
5. Client detects 1001
6. Client knows: Server shutting down (normal), reconnect soon
7. Client auto-reconnects with exponential backoff
8. New server instance starts up (ready to accept connections)
9. Client connects to new instance
10. New instance responds AUTHENTICATED + INITIAL_BATCH
11. Subscriptions restored or re-setup as needed
12. Notifications resume
13. User experience: Brief outage (seconds to minutes), then automatic recovery
```

### Connection Check (Ping/Pong)

**WebSocket Ping/Pong Mechanism** (protocol-level, not JSON):

```
Server sends WebSocket ping frame every 60 seconds
  - Ping is binary frame (not JSON)
  - Handled by WebSocket library automatically

Client receives ping
  - WebSocket library automatically responds with pong
  - No application code needed (usually)

Server receives pong within 10 seconds
  - Connection alive and responsive
  - Continue

Server doesn't receive pong within 10 seconds
  - Connection considered stale/hung
  - Server closes connection with code 1011 (try again later)
  - Possible causes:
    - Browser tab/window crashed
    - Network disconnected at layer 3 (router restart)
    - Client hung (JavaScript event loop stuck)
  - Server doesn't wait indefinitely (would waste resources)

Client detects connection close
  - Client's onclose handler fires
  - Client auto-reconnects per backoff strategy
```

**Purpose of Ping/Pong**:

```
Problem: Connection can appear open but be non-functional (hung connection)
  - Browser tab crashed but OS hasn't closed socket yet
  - Network went down at layer 3 (no data flowing, but TCP connection open)
  - Client JS event loop stuck (frozen tab)

Solution: Ping/pong forces bidirectional communication
  - If one side doesn't respond to ping, connection closed
  - Detects one-way connection failures
  - Prevents resources being wasted on dead connections
```

---

## 9. Security Considerations

### Authentication & Authorization

#### 1. Session-Based Authentication

**Mechanism**: HTTP-only session cookie from Phase 3 OAuth flow

**Connection Validation**:

- Every WebSocket upgrade request must include valid session cookie
- Cookie validated before connection accepted
- Session lookup in Redis for user_id
- If session invalid → 401 Unauthorized → connection rejected

**Benefits**:
- Single sign-on (reuses OAuth session)
- No additional credentials needed
- Session TTL managed centrally (30 days)
- Logout immediately invalidates session

#### 2. User Isolation

**Principle**: Complete data isolation between users

**Implementation**:
- Each connection bound to single user_id (from session)
- All database queries filter by user_id
- Notifications only for user's own tasks
- User cannot access another user's tasks, projects, or notifications

**Example**:
```
User A connects:
  - user_id = "user_123"
  - Query: SELECT tasks WHERE user_id = 'user_123' AND status != 'DONE'
  - Only sees user_123's tasks
  
User B connects:
  - user_id = "user_456"
  - Query: SELECT tasks WHERE user_id = 'user_456' AND status != 'DONE'
  - Only sees user_456's tasks
  - Cannot see user_123's tasks (even if they guess IDs)
```

**Impossible to Exploit**:
- Even if attacker intercepts JSON and modifies taskId, query still filters by user_id
- Even if attacker injects SQL, Prisma ORM parameterizes (no injection)
- Even if attacker guesses another user's taskId, can't access (filtered out)

#### 3. CORS & Origin Validation

**Same-Origin Policy**:
- Browser enforces CORS for WebSocket upgrade requests
- Cross-origin WebSocket to different domain rejected by browser

**Server-Side Validation**:
```
Accepted Origins:
  - http://localhost:3000 (development)
  - https://todomanager.com (production)
  - https://www.todomanager.com (production)

Rejected:
  - https://evil.com (different domain)
  - Any other origin (denied)
```

**Implementation**:
```
Server checks Origin header in upgrade request:
  - Extract Origin from HTTP request
  - Compare against allowed list
  - If not in list → 403 Forbidden → connection rejected
```

### Data Transmission Security

#### 1. HTTPS/WSS Encryption

**Production**: `wss://` (WebSocket Secure) only

```
wss:// = WebSocket over TLS 1.2+
  - All data encrypted in transit (128-bit or higher)
  - Man-in-the-middle attack prevented
  - Credentials cannot be intercepted
  - Session cookie transmitted over TLS (even though HTTP-only)
```

**Development**: `ws://` permitted for localhost only

```
ws:// = Unencrypted WebSocket (for local testing)
  - Never use on public networks
  - Localhost only (no network exposure)
```

**Certificate Requirements**:
- Valid SSL/TLS certificate (not self-signed in production)
- Certificate renewed before expiration
- Certificate pinning optional (extra defense against MITM)

#### 2. Payload Sanitization

**All Task and Project Names Sanitized**:

```
taskTitle: "Complete project proposal" (plain text, no HTML)
projectName: "Q3 Planning" (plain text, no HTML)

Not allowed:
  - "<script>alert('xss')</script>"
  - "<img src=x onerror=alert('xss')>"
  - HTML tags, JavaScript, encoded payloads

Server strips or rejects:
  - Detects HTML patterns
  - Removes tags or rejects message
  - Ensures only plain text sent to client
```

**XSS Prevention**:
- Server sends plain text (no HTML)
- Client must HTML-escape before rendering in DOM
- Even if client doesn't escape, server-side sanitization prevents injection
- Defense-in-depth approach

#### 3. Sensitive Data Exclusion

**What's NOT Sent in Notifications**:

```
❌ Task description/content (could be sensitive)
❌ Task creator name (privacy)
❌ Task assignment details (privacy)
❌ Timestamps (other than dueDate)
❌ Internal flags or metadata
```

**What IS Sent**:

```
✅ taskId (needed for client to identify)
✅ taskTitle (what the task is)
✅ dueDate (when it's due, determines urgency)
✅ projectName (context)
✅ daysOverdue/daysUntilDue (calculated urgency)
```

**Rationale**: Only minimum data needed to show notification relevance. Prevents accidental sensitive data exposure in logs, monitoring, message queues.

### Injection Attack Prevention

#### 1. SQL/NoSQL Injection

**No Client Input in Queries**:

```
Safe:
  - user_id from session (server-controlled)
  - task_id from database (server-generated)
  - Parameterized queries (Prisma ORM)

Unsafe (NOT DONE):
  - SELECT * FROM tasks WHERE id = ? (client input) ❌
  - Building SQL strings with concatenation ❌
```

**Prisma ORM Enforces Safety**:

```typescript
// Prisma always parameterizes
const tasks = await prisma.task.findMany({
  where: { user_id: userIdFromSession }
  // user_id bound as parameter, not string interpolation
})
```

**Impact**: No SQL injection possible (client input never touches SQL)

#### 2. XSS Prevention

**Server Doesn't Render User Input**:

```
Server side:
  - No template rendering with user data
  - No HTML generation
  - No JavaScript evaluation

Client side:
  - Client receives JSON
  - Client renders to DOM
  - Client responsible for HTML-escaping

If client doesn't escape:
  - Server-side sanitization prevents injection (no HTML tags sent)
  - Defense-in-depth
```

### Rate Limiting

#### 1. Message Rate Limiting

**Limit**: 100 messages per minute per connection

```
Tracking: Messages per connection (sliding window)

Exceeded:
  - Server sends ERROR with code RATE_LIMITED
  - Connection not closed (allows recovery)
  - Client should throttle sending (wait before retrying)

Purpose: Prevent spam, brute-force attacks on message parsing
```

#### 2. Reconnection Rate Limiting

**Limit**: 10 connections per minute per IP address

```
Tracking: Connection attempts per IP (sliding window)

Exceeded:
  - Server responds 429 Too Many Requests
  - Connection rejected (not accepted, no WebSocket upgrade)
  - Client sees connection failure
  - Client continues backoff strategy (will retry in 2, 4, 8s)

Purpose: Prevent connection flood attacks from single IP
```

#### 3. Per-User Connection Limit

**Limit**: 5 concurrent connections per user

```
Enforcement: When new connection requested:
  - Count existing connections for this user_id
  - If >= 5 → reject new connection with 1008 (policy violation)
  - Otherwise → accept

Purpose: Prevent resource exhaustion (user can't open 1000 connections)
Supports: Legitimate multi-device usage (phone, laptop, tablet, etc.)
```

### DoS Prevention

#### 1. Payload Size Limits

**Max Message Payload**: 1 MB per message

```
Enforcement:
  - WebSocket frame size checked
  - If > 1 MB → INVALID_JSON error
  - Connection stays open (allows recovery)

Purpose: Prevent large-payload attacks consuming memory/bandwidth
```

#### 2. Batch Size Limits

**INITIAL_BATCH**: Max 1000 notifications

```
If user has > 1000 overdue or dueSoon notifications (rare):
  - Split across multiple INITIAL_BATCH messages
  - Prevents single huge message
```

**NOTIFICATION**: Max 500 notifications in changes (added + removed + updated combined)

```
Purpose: Prevent memory spikes on client/server
```

#### 3. Global Connection Limit

**Max 10,000 Concurrent Connections** across entire server

```
Enforcement:
  - Count active connections
  - If >= 10,000 → reject new connection with 1008
  - Otherwise → accept

Purpose: Prevent connection-based resource exhaustion at server level
```

### Audit & Monitoring

#### 1. Logging

**Events Logged**:

- **Connection**: user_id, timestamp, IP address (on accept or reject)
- **SUBSCRIBE**: user_id, notification preferences, timestamp
- **ACK**: notificationId, user_id, latency (for tracking)
- **ERROR**: errorCode, user_id, message, timestamp
- **Disconnect**: user_id, timestamp, duration connected

**Retention**: 30 days (for audit trail and debugging)

**Format**: JSON or structured logging (not free-form text)

**Security**: Logs themselves treated as sensitive (contain user IDs) → access controlled

#### 2. Monitoring & Alerts

**Metrics Tracked**:

- Active connections (per server, per user)
- Messages received (total, per connection)
- Errors (by error code)
- ACK rate (% of notifications acked)
- Latency (p50, p95, p99)
- Rate limits triggered (count per hour)

**Alert Thresholds**:

- Error rate > 5% of messages → Alert: High error rate
- ACK rate < 50% → Alert: Low notification receipt rate
- Connection drop rate > 10% → Alert: Connection instability
- Rate limiting triggered > 100 times/hour → Alert: Potential attack

---

## 10. Notification Scheduling Logic

### Refresh Cycle

**Schedule**: Every 60 seconds at :00 mark

```
Examples:
  - 14:30:00 ← refresh fires
  - 14:31:00 ← refresh fires
  - 14:32:00 ← refresh fires
```

**Per-Connected User Processing**:

```
For each user with active WebSocket connection:

1. Get user_id and subscription preferences
   - overdue? dueSoon? (booleans)

2. If no subscriptions active
   - Skip this user (don't send NOTIFICATION)
   - Wait for next user

3. Query database:
   a. Get all tasks for this user
      SELECT * FROM tasks WHERE user_id = ?
   
   b. Filter: status != 'DONE'
      - Only incomplete tasks (not done yet)
   
   c. Calculate overdue list:
      - dueDate < today (UTC)
   
   d. Calculate dueSoon list:
      - dueDate >= today AND dueDate <= today + 3 days

4. Compare with previous state (from 60 seconds ago):
   - added: tasks in currentState but not previousState
   - removed: tasks in previousState but not currentState
   - updated: tasks with changed properties (daysUntilDue decreased)

5. Send NOTIFICATION event:
   - Include only subscribed categories
   - Set previousState = currentState (for next comparison)
```

**Time Complexity**:
- Per-user: O(tasks) where tasks = number of user's tasks (typically < 1000)
- 10,000 users × 500 tasks = 5M queries/min = 83K queries/sec (manageable)

### Overdue Task Definition

**Query**:

```sql
SELECT tasks.*
FROM tasks
WHERE 
  tasks.user_id = ?
  AND tasks.status != 'DONE'
  AND tasks.due_date < CURRENT_DATE (UTC)
ORDER BY tasks.due_date ASC, tasks.created_at ASC
```

**daysOverdue Calculation**:

```
daysOverdue = CURRENT_DATE (UTC) - due_date

Example:
  Today (UTC): 2026-07-23
  Task due: 2026-07-20
  daysOverdue = 2026-07-23 - 2026-07-20 = 3 days
  
Interpretation: "This task was due 3 days ago"
```

**Order**: Oldest first (most overdue first)

```
Sort by:
  1. due_date ASC (oldest first)
  2. created_at ASC (oldest created first if same due date)
```

### Due Soon Task Definition

**Query**:

```sql
SELECT tasks.*
FROM tasks
WHERE 
  tasks.user_id = ?
  AND tasks.status != 'DONE'
  AND tasks.due_date >= CURRENT_DATE (UTC)
  AND tasks.due_date <= CURRENT_DATE + INTERVAL '3 days'
ORDER BY tasks.due_date ASC, tasks.created_at ASC
```

**daysUntilDue Calculation**:

```
daysUntilDue = due_date - CURRENT_DATE (UTC)

Example:
  Today (UTC): 2026-07-23
  Task due: 2026-07-26
  daysUntilDue = 2026-07-26 - 2026-07-23 = 3 days
  
Interpretation: "This task is due in 3 days"
```

**3-Day Window**:

```
TODAY             +1 DAY            +2 DAYS           +3 DAYS
2026-07-23        2026-07-24        2026-07-25        2026-07-26
  ↓                  ↓                  ↓                 ↓
INCLUDED           INCLUDED           INCLUDED          INCLUDED

  +4 DAYS
2026-07-27
  ↓
EXCLUDED (4 days away)
```

**Boundary Case**: Task due exactly 3 days from today is INCLUDED

```
TODAY: 2026-07-23
DUE: 2026-07-26
daysUntilDue = 3
3 <= 3 → INCLUDED in DUE_SOON
```

### State Tracking & Delta Calculation

**Server-Side State Per User**:

```
UserNotificationState {
  userId: "user_123"
  lastRefreshTime: 1690123456000 (Unix ms)
  
  previousState: {
    overdue: [
      {notificationId: "notif_001", taskId: "task_123", ...},
      {notificationId: "notif_002", taskId: "task_456", ...}
    ]
    dueSoon: [
      {notificationId: "notif_003", taskId: "task_789", ...}
    ]
  }
  
  currentState: {
    overdue: [
      {notificationId: "notif_001", taskId: "task_123", ...},
      {notificationId: "notif_004", taskId: "task_999", ...}  // NEW
    ]
    dueSoon: [
      {notificationId: "notif_003_updated", taskId: "task_789", daysUntilDue: 2, ...}  // UPDATED
    ]
  }
  
  subscriptionPreferences: {
    overdue: true
    dueSoon: true
  }
}
```

**Delta Calculation**:

```
Compare previousState.overdue vs currentState.overdue:
  
  added = items in current but not previous:
    [notif_004]
  
  removed = items in previous but not current:
    [notif_002]  (task marked done or removed)
  
  updated = items in both but with changed properties:
    [] (notif_001 identical)

Same process for dueSoon
```

**NOTIFICATION Event Sent**:

```json
{
  "type": "notification",
  "timestamp": 1690123456789,
  "changes": {
    "added": [
      {notificationId: "notif_004", ...}
    ],
    "removed": [
      {notificationId: "notif_002", reason: "task_marked_complete"}
    ],
    "updated": [
      {notificationId: "notif_003_updated", daysUntilDue: 2, ...}
    ]
  }
}
```

### Task Status Change Triggering Refresh (Phase 8+)

**Current (Phase 7)**: Periodic 60-second refresh only

**Future (Phase 8)**: Real-time updates on task change

```
Phase 8 Enhancement (not in Phase 7):

1. User marks task complete in UI
2. Task status changed to 'DONE' in database
3. API endpoint updates task
4. Server notifies WebSocket layer: "Task updated"
5. WebSocket handler queries current notification state
6. Compares with previous state
7. Sends NOTIFICATION immediately (don't wait 60 seconds)
8. Change reason: "task_marked_complete"
9. User sees notification removed instantly

Phase 7: No real-time updates. Just periodic 60-second refresh.
```

### Timezone Handling

**Design**: All Calculations in UTC

```
Database:
  - due_date stored in UTC (2026-07-23, no time component)
  - created_at, updated_at in UTC

Server Calculations:
  - Use UTC date for all comparisons
  - CURRENT_DATE returns UTC date
  - No timezone conversions needed

Client Display:
  - Receives YYYY-MM-DD in UTC
  - Client determines user's local timezone
  - Client displays in local timezone
    - Example: 2026-07-23 (UTC) → "Jul 23, 2026" (client's TZ)
  - Responsibility: Client must handle

Advantage:
  - No ambiguity (UTC is global)
  - All users see same notification boundaries
  - Daylight saving time not an issue
```

**Example**:

```
Server (UTC):
  - Today: 2026-07-23
  - User A (New York, UTC-5): 2026-07-23 07:00
  - User B (Tokyo, UTC+9): 2026-07-23 22:00
  
Server sends same date to both:
  - "dueDate": "2026-07-23"

Client Display:
  - User A's browser: "Jul 23, 2026" (using local TZ)
  - User B's browser: "Jul 23, 2026" (using local TZ)
  
Both see same date, but local interpretation may vary slightly for comparisons.
Mitigation: Server does all calculations, sends final date.
```

### Daylight Saving Time

**No Special Handling Required**:

```
Why?
  - All server dates/times in UTC
  - UTC has no DST
  - DST only affects local timezone display

Scenario:
  - User in DST region
  - DST transition occurs (clocks "spring forward")
  - User's local timezone offset changes
  - Database and server unaffected (still UTC)
  - Calculations still correct
  - No notification changes expected

Implication:
  - No code changes needed for DST
  - Works automatically
```

### INITIAL_BATCH Generation

**Timing**: Immediately after AUTHENTICATED message

**Why Sent**:
1. Client needs baseline state before processing NOTIFICATION deltas
2. Prevents loss if NOTIFICATION arrives before client ready
3. Client has time to set up UI for updates

**Generation Logic**:

```
1. Query database for current notification state
   - Overdue tasks (user_id, status != DONE, due < today)
   - DueSoon tasks (user_id, status != DONE, due in [today, today+3])

2. Generate notificationId for each task (UUID v4)

3. Build INITIAL_BATCH object with all notifications

4. Send INITIAL_BATCH immediately

5. Set previousState = INITIAL_BATCH content

6. Continue normal 60-second refresh cycle
```

**Payload Size**:

```
If user has many tasks:
  - Max 1000 notifications in INITIAL_BATCH
  - If more, split across multiple messages (rare)
  - Prevents payload explosion
```

### Edge Cases & Boundary Conditions

#### Multiple Tasks with Same Due Date

```
Ordering:
  1. sort by due_date ASC (oldest first)
  2. within same date, sort by created_at ASC (oldest created first)
  
Example:
  - Task A: due 2026-07-20, created 2026-07-10
  - Task B: due 2026-07-20, created 2026-07-11
  
Order: A, then B (both due same date, but A created first)

Benefit:
  - Consistent, deterministic ordering
  - Client can detect additions/removals accurately
```

#### Task Due Exactly 3 Days Away

```
Today: 2026-07-23
Due: 2026-07-26

Calculation:
  daysUntilDue = 2026-07-26 - 2026-07-23 = 3

Is it in DUE_SOON?
  daysUntilDue <= 3 → YES, included

Tomorrow (2026-07-24):
  daysUntilDue = 2026-07-26 - 2026-07-24 = 2
  Still included

When removed:
  On 2026-07-27:
  daysUntilDue = 2026-07-26 - 2026-07-27 = -1 (negative, past due)
  Removed from DUE_SOON
  Moved to OVERDUE
```

#### Task with NULL Due Date

```
Task:
  id: "task_abc"
  due_date: NULL
  status: "TODO"

Query for Overdue:
  WHERE due_date < CURRENT_DATE
  NULL < date? → FALSE (NULL comparisons always FALSE in SQL)
  Task not included

Query for DueSoon:
  WHERE due_date >= CURRENT_DATE AND due_date <= CURRENT_DATE + 3 days
  NULL >= date? → FALSE
  Task not included

Result:
  Tasks with NULL due_date never included in notifications
  Makes sense: without due date, can't determine urgency
```

#### Task Marked Complete (Status = DONE)

```
Previous cycle:
  - Task in OVERDUE
  - notificationId: "notif_001"

User marks complete in UI:
  - Status changed to 'DONE'

Next refresh:
  - Query filters: status != 'DONE'
  - Task no longer matches
  - Task removed from currentState

Delta calculation:
  - removed: [notif_001]
  - reason: "task_marked_complete"

NOTIFICATION sent:
  "removed": [{"notificationId": "notif_001", "reason": "task_marked_complete"}]

Client action:
  - Remove notif_001 from UI
  - Badge count decreases
  - User sees notification disappear
```

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ Client (Browser)                                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  UI Layer                                                   │
│  ├─ Notification Badge (count, color-coded)               │
│  ├─ Notification Panel (list, sortable)                   │
│  └─ Settings (Subscribe/Unsubscribe toggle)               │
│                                                             │
│  WebSocket Layer                                           │
│  ├─ JS WebSocket API                                      │
│  ├─ Auto-reconnect (exponential backoff, jitter)         │
│  ├─ Message handler (parse, route, apply to UI)          │
│  └─ Send handler (validate, send to server)              │
│                                                             │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ wss://api.todomanager.com/api/notifications
                   │ (HTTP-only session cookie, TLS encrypted)
                   │
┌──────────────────▼──────────────────────────────────────────┐
│ Server (Node.js)                                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  WebSocket Handler                                         │
│  ├─ Connection Upgrade                                    │
│  │  ├─ Validate session cookie                           │
│  │  ├─ Extract user_id                                   │
│  │  ├─ Enforce connection limits (5 per user)           │
│  │  └─ Accept or reject (401, 1008)                     │
│  │                                                         │
│  ├─ Message Router                                        │
│  │  ├─ Receive SUBSCRIBE, ACK messages                  │
│  │  ├─ Validate payload                                 │
│  │  └─ Route to handler                                 │
│  │                                                         │
│  ├─ Message Sender                                        │
│  │  ├─ Send AUTHENTICATED, INITIAL_BATCH, NOTIFICATION  │
│  │  └─ Send ERROR (on invalid message)                  │
│  │                                                         │
│  └─ Ping/Pong Keep-Alive                                │
│     ├─ Send ping every 60 seconds                        │
│     ├─ Expect pong within 10 seconds                     │
│     └─ Close connection if pong timeout                  │
│                                                             │
│  Notification Scheduler (Cron-like)                       │
│  ├─ Timer: Every 60 seconds at :00 mark                  │
│  ├─ For each connected user:                             │
│  │  ├─ Query database (overdue, dueSoon tasks)          │
│  │  ├─ Compare with previous state (delta)              │
│  │  ├─ Generate NOTIFICATION event                       │
│  │  └─ Send to client                                    │
│  │                                                         │
│  └─ Update previousState for next refresh                │
│                                                             │
│  Session Manager (from Phase 3)                          │
│  ├─ Validate session cookie (Redis lookup)              │
│  ├─ Extract user_id from session                        │
│  ├─ Check session TTL (30-day expiration)               │
│  └─ Detect logout (session deleted)                     │
│                                                             │
│  State Store (In-Memory, Per-User)                       │
│  ├─ Subscription preferences (overdue, dueSoon)         │
│  ├─ Previous notification state (for delta calc)        │
│  ├─ Last refresh time (for cache, 5-min TTL)           │
│  └─ Delivery tracking (ACK timestamps)                  │
│                                                             │
│  Rate Limiting                                            │
│  ├─ Message rate: 100/min per connection                │
│  ├─ Connection rate: 10/min per IP                      │
│  ├─ Per-user limit: 5 concurrent connections           │
│  └─ Payload size: 1 MB max per message                  │
│                                                             │
│  Monitoring & Logging                                     │
│  ├─ Connection events (user_id, IP, timestamp)          │
│  ├─ Subscription changes                                │
│  ├─ Error events                                         │
│  ├─ ACK delivery tracking                               │
│  └─ Metrics (latency, error rate, ACK rate)            │
│                                                             │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ SQL (Prisma ORM, parameterized)
                   │ Every 60 seconds per connected user
                   │
┌──────────────────▼──────────────────────────────────────────┐
│ Database (PostgreSQL)                                       │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  tasks table                                              │
│  ├─ id (UUID, PK)                                        │
│  ├─ user_id (UUID, FK → users)                          │
│  ├─ project_id (UUID, FK → projects)                    │
│  ├─ title (string, 1-255)                               │
│  ├─ status (enum: TODO, IN_PROGRESS, DONE)             │
│  ├─ due_date (date nullable, UTC)                       │
│  ├─ created_at (timestamp, UTC)                         │
│  ├─ updated_at (timestamp, UTC)                         │
│  └─ indexes:                                             │
│     ├─ (user_id, status) for status filtering           │
│     ├─ (user_id, due_date) for date range queries      │
│     └─ due_date for sorting                             │
│                                                             │
│  users table (from Phase 3)                              │
│  ├─ id (UUID, PK)                                        │
│  ├─ email (string, unique)                              │
│  ├─ authProvider (string: google, github)               │
│  ├─ providerUserId (string)                             │
│  ├─ displayName (string nullable)                       │
│  ├─ avatarUrl (string nullable)                         │
│  ├─ created_at, updated_at                              │
│  └─ session (Redis external, not in DB)                │
│                                                             │
│  projects table (from Phase 4)                           │
│  ├─ id (UUID, PK)                                        │
│  ├─ user_id (UUID, FK → users)                          │
│  ├─ name (string)                                        │
│  └─ created_at, updated_at                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Implementation Roadmap

### Phase 7 (This Specification)

**Deliverables**:

1. **WebSocket Endpoint** (`/api/notifications`)
   - HTTP/HTTPS upgrade handler
   - Session validation middleware
   - Connection management (accept, reject, close)
   - Per-user connection limit enforcement

2. **Message Handlers**
   - SUBSCRIBE handler (update subscription state)
   - ACK handler (log delivery timestamp)
   - Error handler (validation, error response)

3. **Notification Scheduler**
   - 60-second periodic job
   - User task query (overdue, dueSoon)
   - Delta calculation (added, removed, updated)
   - Batch delivery to all subscribed clients

4. **Connection Management**
   - Ping/pong keep-alive (every 60s)
   - Idle timeout detection (5 min)
   - Graceful shutdown (1001 close code)
   - Auto-reconnect support (exponential backoff)

5. **Error Handling**
   - JSON parsing validation
   - Message schema validation
   - Rate limiting enforcement
   - Error response generation

6. **Monitoring & Logging**
   - Connection metrics (active, total, errors)
   - Message metrics (received, sent, ACK rate)
   - Latency tracking
   - Error logging and alerting

7. **Tests**
   - Unit tests: Message validation, delta calculation
   - Integration tests: Full notification delivery flow
   - Load tests: 1000+ concurrent connections
   - Stress tests: Rate limiting, reconnection behavior

### Phase 8 (Future Enhancements)

1. **Real-Time Updates** (not batched/scheduled)
   - Task completion triggers immediate NOTIFICATION
   - Due date change triggers immediate NOTIFICATION
   - Status update triggers immediate NOTIFICATION
   - Prevents stale state (user sees changes instantly)

2. **Advanced Filtering**
   - Subscribe to specific projects (not just all tasks)
   - Subscribe by priority level
   - Subscribe by custom filters

3. **Notification History**
   - Store all notifications in database
   - Replay missed notifications on reconnect (> 5 min)
   - User dismisses notification (different from ACK)
   - Notification "read" state tracking

---

## Specification Review Checklist

- [x] 1. Connection Flow defined (upgrade, authentication, lifecycle, timeouts)
- [x] 2. Authentication Flow defined (session validation, isolation, expiration)
- [x] 3. Event Types specified (AUTHENTICATED, INITIAL_BATCH, NOTIFICATION, ERROR, PONG, SUBSCRIBE, ACK)
- [x] 4. Payload Contracts defined (type safety, field constraints, encoding, dates)
- [x] 5. Subscription Behavior documented (default, change, multiple, unsubscribe, implicit)
- [x] 6. ACK Behavior specified (purpose, flow, timing, tracking, non-acked handling)
- [x] 7. Error Handling with codes, responses, recovery strategies
- [x] 8. Reconnect Behavior (exponential backoff, state recovery, limits, shutdown)
- [x] 9. Security Considerations (auth, authorization, encryption, injection prevention, rate limiting, DoS prevention, audit)
- [x] 10. Notification Scheduling Logic (refresh cycle, overdue/due-soon calc, time zones, edge cases)

---

**Status**: ✅ COMPLETE - READY FOR QA/SECURITY REVIEW

**Next Step**: Act as QA Lead and Security Architect. Verify completeness, identify gaps, assess security, provide readiness score.
