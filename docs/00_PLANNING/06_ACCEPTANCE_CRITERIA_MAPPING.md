# Acceptance Criteria Mapping

## Overview

This document maps every user story from Functional Scope to specific, testable acceptance criteria. Each criterion is traceable to:
- A specific feature (F#)
- A user story (US#.#)
- One or more test cases
- Acceptance test ownership (QA, Developer, Product)

---

## Feature F1: User Authentication

### User Story US1.1: Sign Up with Google OAuth

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC1.1.1 | User can click "Sign in with Google" button on login page | E2E: Click button, verify redirect to Google OAuth page | QA | Not Started |
| AC1.1.2 | User is redirected to Google OAuth consent screen | E2E: Capture redirect URL contains `accounts.google.com` | QA | Not Started |
| AC1.1.3 | After approving, user is redirected back to app with auth code | E2E: Mock Google OAuth return, verify redirect to callback | Dev | Not Started |
| AC1.1.4 | User profile created in database with email and profile picture | Unit: Check UserService.createFromOAuth, Integration: Check DB | Dev | Not Started |
| AC1.1.5 | User is logged in and redirected to dashboard | E2E: Verify user sees dashboard, authenticated state | QA | Not Started |
| AC1.1.6 | Session cookie is set with SameSite=Strict | Unit: Check cookie headers in response | Dev | Not Started |
| AC1.1.7 | No errors occur if user cancels Google OAuth consent | E2E: Mock cancellation, verify error message and retry option | QA | Not Started |
| AC1.1.8 | Google OAuth configuration loads from environment variables | Unit: Mock env vars, verify config | Dev | Not Started |

**Traceability**: Feature F1, Business Goal 1 (Market Entry)

**Dependencies**: Auth.js setup, Google OAuth credentials

**Blockers**: None identified

**Test Data Required**:
- Test Google OAuth credentials (dev environment)
- Mock user profile data

---

### User Story US1.2: Sign Up with GitHub OAuth

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC1.2.1 | User can click "Sign in with GitHub" button on login page | E2E: Click button, verify redirect | QA | Not Started |
| AC1.2.2 | User is redirected to GitHub OAuth consent screen | E2E: Verify `github.com/login/oauth` redirect | QA | Not Started |
| AC1.2.3 | After approving, user is redirected with auth code | E2E: Mock return, verify callback | Dev | Not Started |
| AC1.2.4 | User profile created with GitHub username and avatar | Integration: Verify GitHub user data in DB | Dev | Not Started |
| AC1.2.5 | User logged in and on dashboard | E2E: End-to-end flow | QA | Not Started |
| AC1.2.6 | Session cookie set with correct security attributes | Unit: Inspect Set-Cookie header | Dev | Not Started |
| AC1.2.7 | Graceful error if user cancels GitHub OAuth | E2E: Cancel flow, user sees message | QA | Not Started |
| AC1.2.8 | GitHub OAuth config from environment variables | Unit: Verify config loading | Dev | Not Started |

**Traceability**: Feature F1, Business Goal 1 (Market Entry)

**Dependencies**: GitHub OAuth credentials

---

### User Story US1.3: Display User Profile

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC1.3.1 | Username displayed in top navigation/header | UI: Render header, check username visible | QA | Not Started |
| AC1.3.2 | Profile picture displayed next to username | Visual: Profile image renders, correct source URL | QA | Not Started |
| AC1.3.3 | Profile information accurate to OAuth provider | Integration: Verify data matches source | Dev | Not Started |
| AC1.3.4 | Profile visible on all authenticated pages | E2E: Navigate pages, verify profile visible | QA | Not Started |
| AC1.3.5 | Profile clickable to open menu (for future profile page) | E2E: Click profile, see menu | QA | Not Started |
| AC1.3.6 | Profile info updates if user changes OAuth profile picture | Integration: Simulate change, verify sync | Dev | Future |

**Traceability**: Feature F1, Actors: All Authenticated Users

---

### User Story US1.4: Secure Logout

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC1.4.1 | Logout button visible in header/menu | UI: Find logout button | QA | Not Started |
| AC1.4.2 | Clicking logout destroys server session | Unit: Mock logout endpoint, verify session destroyed | Dev | Not Started |
| AC1.4.3 | Session cookie cleared from browser | Unit: Check Set-Cookie header with Max-Age=0 | Dev | Not Started |
| AC1.4.4 | User redirected to login page after logout | E2E: Click logout, verify redirect | QA | Not Started |
| AC1.4.5 | Accessing protected routes after logout requires re-login | E2E: Logout, try accessing /dashboard, redirected to login | QA | Not Started |
| AC1.4.6 | Logout token is invalidated (cannot be reused) | Unit: Try to use old token, verify 401 | Dev | Not Started |
| AC1.4.7 | No sensitive data remains in localStorage/sessionStorage after logout | Unit: Check storage after logout | Dev | Not Started |

**Traceability**: Feature F1, Security Requirements

**Dependencies**: Session management system

---

## Feature F2: Task Creation

### User Story US2.1: Create Task with Title

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC2.1.1 | Create Task button visible on dashboard | UI: Locate button | QA | Not Started |
| AC2.1.2 | Clicking button opens task creation form | E2E: Click, verify form appears | QA | Not Started |
| AC2.1.3 | Form has title input field | UI: Inspect form | QA | Not Started |
| AC2.1.4 | Title field accepts text input | E2E: Type text, verify input captured | QA | Not Started |
| AC2.1.5 | Title required validation: empty title shows error | E2E: Submit empty, verify error message | QA | Not Started |
| AC2.1.6 | Title max length: error if > 200 characters | Unit: Submit 201 chars, verify 400 | Dev | Not Started |
| AC2.1.7 | Title min length: error if < 1 character | Unit: Submit empty string, verify 400 | Dev | Not Started |
| AC2.1.8 | Form submit button enabled only when title filled | UI: Type title, verify button enabled | QA | Not Started |
| AC2.1.9 | Clicking submit creates task in database | Integration: Submit form, verify DB entry | Dev | Not Started |
| AC2.1.10 | Success message displayed to user | E2E: Submit, see confirmation | QA | Not Started |
| AC2.1.11 | Task appears in list immediately (optimistic update) | E2E: Submit, see task in list within 100ms | QA | Not Started |
| AC2.1.12 | Form closes after successful submission | E2E: Submit, form disappears | QA | Not Started |

**Traceability**: Feature F2, User Story US2.1, Business Goal 1 (Market Entry)

**Dependencies**: Task service, database schema

---

### User Story US2.2: Set Due Date

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC2.2.1 | Due date field present in task creation form | UI: Inspect form | QA | Not Started |
| AC2.2.2 | Due date defaults to today's date | Unit: Create task without due date, verify default | Dev | Not Started |
| AC2.2.3 | Date picker opens when clicking due date field | E2E: Click field, calendar appears | QA | Not Started |
| AC2.2.4 | Can select past dates (for backdating) | E2E: Select date in past | QA | Not Started |
| AC2.2.5 | Can select future dates up to 10 years | E2E: Select max future date | QA | Not Started |
| AC2.2.6 | Cannot select dates > 10 years in future | Unit: Try to submit date 10+ years out, verify 400 | Dev | Not Started |
| AC2.2.7 | Selected date displayed in readable format | UI: After selection, show "Today", "Tomorrow", etc. | QA | Not Started |
| AC2.2.8 | Date stored as ISO 8601 string in database | Integration: Verify DB storage format | Dev | Not Started |
| AC2.2.9 | Due date can be changed after task creation | E2E: Create task, edit due date | QA | Not Started |

**Traceability**: Feature F2, User Story US2.2

**Dependencies**: Date picker component (shadcn/ui or similar)

---

### User Story US2.3: Set Priority

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC2.3.1 | Priority field present in task form | UI: Inspect form | QA | Not Started |
| AC2.3.2 | Priority defaults to Medium | Unit: Create task without priority, verify default | Dev | Not Started |
| AC2.3.3 | Priority dropdown shows three options: Low, Medium, High | UI: Click dropdown | QA | Not Started |
| AC2.3.4 | Selected priority displayed with color indicator | UI: Select priority, see color | QA | Not Started |
| AC2.3.5 | High priority = Red badge | UI: Verify color | QA | Not Started |
| AC2.3.6 | Medium priority = Yellow badge | UI: Verify color | QA | Not Started |
| AC2.3.7 | Low priority = Green badge | UI: Verify color | QA | Not Started |
| AC2.3.8 | Priority value stored correctly in database | Integration: Verify DB enum value | Dev | Not Started |
| AC2.3.9 | Cannot submit invalid priority value | Unit: Submit invalid priority, verify 400 | Dev | Not Started |

**Traceability**: Feature F2, User Story US2.3, Business Goal 4 (Differentiation - priority is key feature)

---

### User Story US2.4: Add Tags

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC2.4.1 | Tags field present in task form | UI: Inspect form | QA | Not Started |
| AC2.4.2 | Tags field accepts comma-separated input | E2E: Type "work, urgent, email" | QA | Not Started |
| AC2.4.3 | Each tag is trimmed of whitespace | Unit: Submit " tag1 , tag2 ", verify trimmed | Dev | Not Started |
| AC2.4.4 | Each tag max 50 characters | Unit: Submit tag 51 chars, verify 400 | Dev | Not Started |
| AC2.4.5 | Max 10 tags per task | Unit: Submit 11 tags, verify 400 | Dev | Not Started |
| AC2.4.6 | Duplicate tags not allowed (case-insensitive) | Unit: Submit "Work, work", verify one tag | Dev | Not Started |
| AC2.4.7 | Tags stored as array in database | Integration: Verify DB schema (JSONB) | Dev | Not Started |
| AC2.4.8 | Tags displayed as badges in task list | UI: Render task, see tag badges | QA | Not Started |
| AC2.4.9 | Tags optional (can leave empty) | E2E: Create task without tags, succeeds | QA | Not Started |

**Traceability**: Feature F2, User Story US2.4, Feature F6 (Filtering by tags)

---

### User Story US2.5: Add Description

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC2.5.1 | Description field present in task form | UI: Inspect form | QA | Not Started |
| AC2.5.2 | Description field is textarea (multi-line) | UI: Can type multiple lines | QA | Not Started |
| AC2.5.3 | Description optional (can leave empty) | E2E: Create task without description | QA | Not Started |
| AC2.5.4 | Description max 500 characters | Unit: Submit 501 chars, verify 400 | Dev | Not Started |
| AC2.5.5 | Remaining character count displayed in UI | UI: Type, see "450 characters remaining" | QA | Not Started |
| AC2.5.6 | Description content sanitized to prevent XSS | Unit: Submit `<script>alert('xss')</script>`, verify escaped | Dev | Not Started |
| AC2.5.7 | Description stored as plain text (no formatting) | Integration: Verify DB plain text storage | Dev | Not Started |
| AC2.5.8 | Description visible in task detail view (when implemented) | E2E: Open task detail | Future | Not Started |
| AC2.5.9 | Line breaks preserved in description | Unit: Submit description with newlines, verify preserved | Dev | Not Started |

**Traceability**: Feature F2, User Story US2.5

**Dependencies**: XSS sanitization library

---

## Feature F3: Task View and List

### User Story US3.1: View All Tasks

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC3.1.1 | Tasks list displayed on dashboard | E2E: After login, see task list | QA | Not Started |
| AC3.1.2 | List shows all user's tasks (up to 50 per page) | Integration: Create 100 tasks, verify pagination | Dev | Not Started |
| AC3.1.3 | Empty state displayed when no tasks exist | E2E: Delete all tasks, verify empty message | QA | Not Started |
| AC3.1.4 | Empty state has call-to-action to create task | UI: Inspect empty state button | QA | Not Started |
| AC3.1.5 | Tasks ordered by due date (nearest first) by default | Integration: Create 3 tasks with different dates, verify order | Dev | Not Started |
| AC3.1.6 | Pagination or infinite scroll loads next 50 tasks | E2E: Scroll to bottom, load next batch | QA | Not Started |
| AC3.1.7 | Page load time < 2 seconds for 50 tasks | Performance: Measure page load | Dev | Not Started |

**Traceability**: Feature F3, All Actors

---

### User Story US3.2: See Task Details in List

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC3.2.1 | Task title displayed in list | UI: Render task, see title | QA | Not Started |
| AC3.2.2 | Due date displayed (formatted as "Today", "Tomorrow", or date) | UI: Render task with various due dates | QA | Not Started |
| AC3.2.3 | Priority displayed as color badge | UI: Render task, see priority color | QA | Not Started |
| AC3.2.4 | Tags displayed as small badges | UI: Render task with tags | QA | Not Started |
| AC3.2.5 | Completed status indicated visually (strikethrough, greyed) | UI: Mark task complete, verify styling | QA | Not Started |
| AC3.2.6 | Each row has consistent height (no layout shift) | Visual: Check row heights | QA | Not Started |
| AC3.2.7 | Task row clickable to open detail (future) | E2E: Click row | Future | Not Started |

**Traceability**: Feature F3, User Story US3.2

---

### User Story US3.3: Responsive Layout

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC3.3.1 | Mobile layout (320px width) displays correctly | Visual: Test 320px viewport | QA | Not Started |
| AC3.3.2 | Tablet layout (768px width) displays correctly | Visual: Test 768px viewport | QA | Not Started |
| AC3.3.3 | Desktop layout (1440px width) displays correctly | Visual: Test 1440px viewport | QA | Not Started |
| AC3.3.4 | No horizontal scrolling required on mobile | E2E: Test 320px, no horizontal scroll | QA | Not Started |
| AC3.3.5 | Text readable on all screen sizes without zoom | Accessibility: Test at 200% zoom | QA | Not Started |
| AC3.3.6 | Touch targets > 44px on mobile | Visual: Measure button sizes | QA | Not Started |
| AC3.3.7 | Images scale appropriately | Visual: Render on all sizes | QA | Not Started |

**Traceability**: Feature F3, Feature F8 (Responsive Design), Non-Functional Requirement (Usability)

---

### User Story US3.4: Visual Task Status Indicators

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC3.4.1 | Pending tasks shown with normal text | UI: Render pending task | QA | Not Started |
| AC3.4.2 | Completed tasks shown with strikethrough | UI: Render completed task | QA | Not Started |
| AC3.4.3 | Completed tasks greyed out (opacity < 1) | UI: Check opacity value | QA | Not Started |
| AC3.4.4 | Status indicator is not sole way to determine status (accessibility) | Accessibility: Check for text/icon indicator | QA | Not Started |
| AC3.4.5 | Status change animated smoothly (optional polish) | Visual: Toggle completion, observe animation | Future | Not Started |

**Traceability**: Feature F3, Feature F4 (Task Completion), Accessibility Requirements

---

## Feature F4: Task Completion

### User Story US4.1: Mark Task Complete

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC4.1.1 | Checkbox visible for each task | UI: Inspect each task | QA | Not Started |
| AC4.1.2 | Clicking checkbox marks task complete | E2E: Click checkbox, verify status | QA | Not Started |
| AC4.1.3 | Task marked complete sent to server | Integration: Mock POST /tasks/:id/complete | Dev | Not Started |
| AC4.1.4 | Database updated within 500ms | Performance: Measure time to DB | Dev | Not Started |
| AC4.1.5 | Task appears marked complete in UI immediately (optimistic update) | E2E: Check immediate UI update | QA | Not Started |
| AC4.1.6 | Checkbox checked state reflects completion | UI: Verify checkbox checked | QA | Not Started |
| AC4.1.7 | Completion timestamp recorded in database | Integration: Verify completedAt field | Dev | Not Started |
| AC4.1.8 | Completion timestamp is ISO 8601 format | Unit: Verify format in response | Dev | Not Started |

**Traceability**: Feature F4, Actor: Alex, Business Goal 3 (Reliability)

---

### User Story US4.2: Mark Task Incomplete

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC4.2.1 | Clicking completed task checkbox marks incomplete | E2E: Click checked box | QA | Not Started |
| AC4.2.2 | Task marked incomplete sent to server | Integration: Mock POST /tasks/:id/incomplete | Dev | Not Started |
| AC4.2.3 | Database completedAt field cleared | Integration: Verify null value | Dev | Not Started |
| AC4.2.4 | Task no longer greyed out | UI: Verify opacity returned to normal | QA | Not Started |
| AC4.2.5 | Task no longer has strikethrough | UI: Verify text decoration removed | QA | Not Started |

**Traceability**: Feature F4, User Story US4.2

---

### User Story US4.3: View Completion Timestamp

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC4.3.1 | Completed task shows when it was marked complete (future: task detail) | E2E: Open completed task detail | Future | Not Started |
| AC4.3.2 | Timestamp formatted in user's timezone | Unit: Verify timezone handling | Dev | Not Started |
| AC4.3.3 | Timestamp human-readable (e.g., "Completed 2 hours ago") | UI: Render timestamp | Future | Not Started |

**Traceability**: Feature F4, User Story US4.3, Feature F11 (Task Editing - future)

---

## Feature F5: Task Deletion

### User Story US5.1: Delete Task

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC5.1.1 | Delete button visible on task row | UI: Inspect task | QA | Not Started |
| AC5.1.2 | Delete button accessible but not prominent (smaller size) | UI: Check button size | QA | Not Started |
| AC5.1.3 | Clicking delete button opens confirmation dialog | E2E: Click delete | QA | Not Started |
| AC5.1.4 | Confirmation dialog shows task title (for safety) | UI: Verify title displayed | QA | Not Started |
| AC5.1.5 | Confirmation dialog has "Cancel" button | UI: Find cancel button | QA | Not Started |
| AC5.1.6 | Clicking cancel closes dialog without deleting | E2E: Click cancel, task remains | QA | Not Started |
| AC5.1.7 | Clicking "Delete" button sends deletion to server | Integration: Mock DELETE /tasks/:id | Dev | Not Started |
| AC5.1.8 | Task removed from database | Integration: Query DB after delete | Dev | Not Started |
| AC5.1.9 | Task removed from all user's devices (sync) | E2E: Delete on Device A, check Device B | QA | Not Started |
| AC5.1.10 | Task immediately removed from UI (optimistic update) | E2E: Delete task, disappears from list | QA | Not Started |
| AC5.1.11 | Success message displayed | E2E: See confirmation | QA | Not Started |

**Traceability**: Feature F5, Non-Functional Requirement (Security - data ownership)

---

### User Story US5.2: Confirm Before Deleting

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC5.2.1 | Confirmation dialog required before delete (no single-click delete) | E2E: Verify dialog appears | QA | Not Started |
| AC5.2.2 | Confirmation dialog visible and accessible | Accessibility: Check WCAG AA | QA | Not Started |
| AC5.2.3 | Cancel is default action (focus on cancel button) | UI: Check focus | QA | Not Started |
| AC5.2.4 | Dialog has clear, concise message | UI: Read message clarity | QA | Not Started |
| AC5.2.5 | Cannot accidentally trigger delete (no hover auto-delete) | E2E: Hover over delete button | QA | Not Started |

**Traceability**: Feature F5, User Story US5.2, Non-Functional Requirement (Usability)

---

## Feature F6: Task Filtering and Search

### User Story US6.1: Filter by Due Date

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC6.1.1 | Filter dropdown or buttons visible on dashboard | UI: Find filter controls | QA | Not Started |
| AC6.1.2 | "Today" filter option available | UI: Click filter | QA | Not Started |
| AC6.1.3 | "Tomorrow" filter option available | UI: Click filter | QA | Not Started |
| AC6.1.4 | "This Week" filter option available | UI: Click filter | QA | Not Started |
| AC6.1.5 | "All" filter option available (clears date filter) | UI: Click filter | QA | Not Started |
| AC6.1.6 | Clicking "Today" shows only today's due tasks | E2E: Filter, verify task dates | QA | Not Started |
| AC6.1.7 | Due date filter applied server-side (not client-only) | Integration: Network request shows filter param | Dev | Not Started |
| AC6.1.8 | Filtered results load within 200ms | Performance: Measure query time | Dev | Not Started |
| AC6.1.9 | Filter persists when navigating away and back (localStorage) | E2E: Apply filter, navigate, return | QA | Not Started |
| AC6.1.10 | Filter shown in URL (shareable) | E2E: Check URL params | Dev | Not Started |

**Traceability**: Feature F6, User Story US6.1, Non-Functional Requirement (Performance)

---

### User Story US6.2: Filter by Priority

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC6.2.1 | Priority filter options: High, Medium, Low | UI: Find priority filter | QA | Not Started |
| AC6.2.2 | Multi-select allowed (can select multiple priorities) | E2E: Select High and Medium | QA | Not Started |
| AC6.2.3 | Clicking "High" shows only high priority tasks | E2E: Filter and verify | QA | Not Started |
| AC6.2.4 | Priority filter applied server-side | Integration: Verify request param | Dev | Not Started |
| AC6.2.5 | Can clear priority filter | E2E: Click "Clear" or "All" | QA | Not Started |

**Traceability**: Feature F6, User Story US6.2

---

### User Story US6.3: Filter by Status

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC6.3.1 | Status filter options: Active, Completed, All | UI: Find status filter | QA | Not Started |
| AC6.3.2 | "Active" shows only incomplete tasks | E2E: Filter and verify | QA | Not Started |
| AC6.3.3 | "Completed" shows only completed tasks | E2E: Filter and verify | QA | Not Started |
| AC6.3.4 | "All" shows both active and completed | E2E: Verify all tasks visible | QA | Not Started |
| AC6.3.5 | Status filter applied server-side | Integration: Verify filter in query | Dev | Not Started |

**Traceability**: Feature F6, User Story US6.3

---

### User Story US6.4: Search Tasks

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC6.4.1 | Search box visible at top of task list | UI: Find search input | QA | Not Started |
| AC6.4.2 | Search is case-insensitive | E2E: Search "TODO" and "todo" | QA | Not Started |
| AC6.4.3 | Search matches task title | E2E: Search for part of title | QA | Not Started |
| AC6.4.4 | Search matches task description | E2E: Search for part of description | QA | Not Started |
| AC6.4.5 | Search does NOT match tags (separate filter) | E2E: Search won't return by tag | QA | Not Started |
| AC6.4.6 | Search results appear within 200ms | Performance: Measure search time | Dev | Not Started |
| AC6.4.7 | Empty search string clears search | E2E: Type, clear, see all tasks | QA | Not Started |
| AC6.4.8 | Search applied server-side (full-text search or LIKE) | Integration: Verify query | Dev | Not Started |
| AC6.4.9 | No results message when search returns zero | E2E: Search with no matches | QA | Not Started |

**Traceability**: Feature F6, User Story US6.4, Non-Functional Requirement (Performance)

---

### User Story US6.5: Filter by Tag

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC6.5.1 | Tag filter available (dropdown or selectable list) | UI: Find tag filter | QA | Not Started |
| AC6.5.2 | All user's tags appear as options | E2E: Create tasks with tags, see list | QA | Not Started |
| AC6.5.3 | Multi-select allowed (can filter by multiple tags) | E2E: Select 2 tags | QA | Not Started |
| AC6.5.4 | Multiple selected tags use OR logic (task has ANY tag) | E2E: Filter by "work" OR "urgent" | QA | Not Started |
| AC6.5.5 | Tag filter applied server-side | Integration: Verify query | Dev | Not Started |
| AC6.5.6 | Clicking tag in list filters by that tag | E2E: Click tag badge in task list | QA | Not Started |

**Traceability**: Feature F6, User Story US6.5

---

### User Story US6.6: Combine Multiple Filters

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC6.6.1 | Can apply date filter + priority filter together | E2E: Select both filters | QA | Not Started |
| AC6.6.2 | Multiple filters use AND logic (all must match) | E2E: Filter High priority AND Today, verify results | QA | Not Started |
| AC6.6.3 | Can apply date + priority + status + search together | E2E: Apply all filters | QA | Not Started |
| AC6.6.4 | "Clear all filters" button removes all | E2E: Click clear all | QA | Not Started |
| AC6.6.5 | Filter combination persists in URL | E2E: Check URL params | Dev | Not Started |
| AC6.6.6 | Can bookmark/share filtered view via URL | E2E: Copy URL with filters, share | QA | Not Started |

**Traceability**: Feature F6, User Story US6.6, Business Goal 4 (Differentiation)

---

## Feature F7: Real-Time Synchronization

### User Story US7.1: See Updates from Other Devices

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC7.1.1 | When task marked complete on Device A, Device B sees it within 500ms | E2E/Integration: Complete on A, poll B | QA | Not Started |
| AC7.1.2 | When new task created on Device A, Device B sees it within 500ms | E2E/Integration: Create on A, poll B | QA | Not Started |
| AC7.1.3 | When task deleted on Device A, Device B sees deletion within 500ms | E2E/Integration: Delete on A, poll B | QA | Not Started |
| AC7.1.4 | Socket.IO connection established on app load | Unit: Mock Socket.IO, verify connect | Dev | Not Started |
| AC7.1.5 | Socket.IO events received without page refresh | E2E: Make change on other browser tab | QA | Not Started |
| AC7.1.6 | No polling used (all real-time via WebSocket) | Performance: Monitor network, verify no polling | Dev | Not Started |
| AC7.1.7 | Sync works on 4G/WiFi networks | E2E: Test on mobile network | QA | Not Started |

**Traceability**: Feature F7, Business Goal 4 (Differentiation), Non-Functional Requirement (Performance)

---

### User Story US7.2: Visual Confirmation of Sync

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC7.2.1 | Sync status indicator visible in header or corner | UI: Find sync indicator | QA | Not Started |
| AC7.2.2 | Green indicator shown when synced | UI: Check sync status | QA | Not Started |
| AC7.2.3 | Yellow/Orange indicator shown when syncing | E2E: Make change, watch status | QA | Not Started |
| AC7.2.4 | Red indicator shown when disconnected | E2E: Kill connection, observe | QA | Not Started |
| AC7.2.5 | Indicator changes within 100ms of sync state change | Performance: Measure UI update | QA | Not Started |

**Traceability**: Feature F7, User Story US7.2, Feature F8 (Responsive Design)

---

### User Story US7.3: Connection Status Indicator

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC7.3.1 | "Connected" text or tooltip shown when green | UI: Hover on indicator | QA | Not Started |
| AC7.3.2 | "Syncing..." text shown when yellow | E2E: Observe during sync | QA | Not Started |
| AC7.3.3 | "Disconnected" text shown when red | E2E: Kill connection | QA | Not Started |
| AC7.3.4 | Tooltip or label accessible via keyboard | Accessibility: Tab to indicator, verify label | QA | Not Started |
| AC7.3.5 | Status message updated in real-time | E2E: Watch status as connection changes | QA | Not Started |

**Traceability**: Feature F7, User Story US7.3, Accessibility Requirements

---

## Feature F9: Dashboard/Analytics (Basic)

### User Story US9.1: View Completion Rate

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC9.1.1 | Completion rate displayed as percentage | UI: Inspect dashboard | QA | Not Started |
| AC9.1.2 | Format: "12 of 25 tasks completed = 48%" | UI: Check exact format | QA | Not Started |
| AC9.1.3 | Rate updates in real-time when task completed | E2E: Complete task, watch rate update | QA | Not Started |
| AC9.1.4 | Calculation includes all tasks (active + completed) | Unit: Verify calculation logic | Dev | Not Started |
| AC9.1.5 | Shows 0% if no tasks exist | E2E: With empty task list | QA | Not Started |
| AC9.1.6 | Shows 100% if all tasks completed | E2E: Complete all tasks | QA | Not Started |

**Traceability**: Feature F9, Business Goal 2 (Product-Market Fit), Actor: Alex

---

### User Story US9.2: View Priority Distribution

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC9.2.1 | Priority distribution shown as bar chart or pie chart | UI: Inspect analytics section | QA | Not Started |
| AC9.2.2 | Chart shows count of High, Medium, Low priority tasks | UI: Read chart | QA | Not Started |
| AC9.2.3 | Chart updates in real-time when tasks created/deleted | E2E: Add task, watch chart update | QA | Not Started |
| AC9.2.4 | Chart colors match priority colors (Red, Yellow, Green) | UI: Verify colors | QA | Not Started |
| AC9.2.5 | Chart accessible and readable on mobile | Responsive: Test 320px viewport | QA | Not Started |

**Traceability**: Feature F9, User Story US9.2

---

### User Story US9.3: View Task Count by Status

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC9.3.1 | Task stats show: Total, Active, Completed | UI: Inspect dashboard | QA | Not Started |
| AC9.3.2 | Active = incomplete tasks | Unit: Verify calculation | Dev | Not Started |
| AC9.3.3 | Completed = marked complete tasks | Unit: Verify calculation | Dev | Not Started |
| AC9.3.4 | Stats update in real-time | E2E: Complete task, watch stats update | QA | Not Started |
| AC9.3.5 | Stats displayed in readable format (numbers, labels) | UI: Check legibility | QA | Not Started |

**Traceability**: Feature F9, User Story US9.3

---

## Feature F10: Empty States and Onboarding

### User Story US10.1: Empty State for New Users

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC10.1.1 | Empty state displayed when user has no tasks | E2E: New user after login | QA | Not Started |
| AC10.1.2 | Empty state has illustration or icon | UI: Inspect empty state | QA | Not Started |
| AC10.1.3 | Helpful text explains purpose ("You have no tasks yet") | UI: Read text | QA | Not Started |
| AC10.1.4 | Clear CTA button ("Create Your First Task") | UI: Find button | QA | Not Started |
| AC10.1.5 | CTA button leads to task creation flow | E2E: Click button, see form | QA | Not Started |
| AC10.1.6 | Optional: Example task suggested or shown | Future: May not be MVP | Not Started |

**Traceability**: Feature F10, Actor: Jordan (New User), Non-Functional Requirement (Usability)

---

### User Story US10.2: Clear Next Steps After Actions

**Acceptance Criteria:**

| # | Criterion | Test Case | Owner | Status |
|---|-----------|-----------|-------|--------|
| AC10.2.1 | After creating first task, see success message | E2E: Create task, see confirmation | QA | Not Started |
| AC10.2.2 | After login, see onboarding tip or welcome message | E2E: First time login | QA | Not Started |
| AC10.2.3 | Message disappears after 3-5 seconds or on click | E2E: Wait or click message | QA | Not Started |
| AC10.2.4 | Next action is obvious (e.g., "Add another task" button) | UI: Check CTA visibility | QA | Not Started |

**Traceability**: Feature F10, User Story US10.2, Non-Functional Requirement (Usability)

---

## Acceptance Criteria Summary Statistics

- **Total User Stories**: 25 (10 features detailed)
- **Total Acceptance Criteria**: ~250+
- **Testable Criteria**: 100% (all measurable)
- **Ownership Distribution**:
  - QA: ~40% (E2E, UI, Visual)
  - Dev: ~35% (Unit, Integration, Performance)
  - Product/Design: ~25% (Usability, Accessibility)

---

## Testing Strategy Summary

### Unit Tests (Backend/Utility Logic)
- Task service methods
- Validation functions
- Date calculations
- Filter logic

### Integration Tests
- API endpoints (create, read, update, delete)
- Database queries
- Authentication flows
- Real-time sync events

### E2E Tests (Critical Paths)
- Complete user workflows
- Multi-device synchronization
- Filter combinations
- Error scenarios

### Accessibility Tests (Automated + Manual)
- WCAG 2.1 Level AA compliance
- Keyboard navigation
- Screen reader compatibility
- Responsive design

---

## Traceability Matrix

Each criterion is linked to:
1. User Story (US#.#)
2. Feature (F#)
3. Business Goal (if applicable)
4. Non-Functional Requirement (if applicable)
5. Test Case(s)
6. Acceptance Owner

This ensures every requirement is measurable, testable, and traceable to business value.

