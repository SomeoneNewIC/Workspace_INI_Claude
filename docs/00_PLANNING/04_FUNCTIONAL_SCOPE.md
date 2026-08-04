# Functional Scope

## Feature Map (MoSCoW Prioritization)

### MUST HAVE (MVP - Blocking Release)

#### F1: User Authentication
- **Description**: Users can sign in using Google or GitHub OAuth
- **User Stories**:
  - US1.1: As a new user, I can sign up using Google OAuth to quickly access the app
  - US1.2: As a new user, I can sign up using GitHub OAuth to quickly access the app
  - US1.3: As an authenticated user, I can see my username and profile picture
  - US1.4: As a user, I can log out securely
- **Acceptance Criteria**:
  - Google OAuth works end-to-end in development and production
  - GitHub OAuth works end-to-end in development and production
  - User profile data is persisted to database
  - Session expires after 30 days of inactivity
  - Logout destroys server session and clears cookies

---

#### F2: Task Creation
- **Description**: Users can create new tasks with basic properties
- **User Stories**:
  - US2.1: As a user, I can create a new task by entering a title
  - US2.2: As a user, I can set a due date for a task
  - US2.3: As a user, I can set a priority level (Low, Medium, High) for a task
  - US2.4: As a user, I can add tags to categorize tasks
  - US2.5: As a user, I can add optional description/notes to a task
- **Acceptance Criteria**:
  - Task creation form loads in < 500ms
  - Title field is required and validates non-empty string
  - Due date defaults to today
  - Priority defaults to Medium
  - Tags support free-form text (no predefined list)
  - Description is optional, max 500 characters
  - Form submission creates task in database
  - Success confirmation displays immediately

---

#### F3: Task View and List
- **Description**: Users can see all their tasks in a list view
- **User Stories**:
  - US3.1: As a user, I can view all my tasks in a list
  - US3.2: As a user, I can see task title, due date, and priority in the list
  - US3.3: As a user, I can view tasks on desktop and mobile with responsive layout
  - US3.4: As a user, I can see visual indicators for task status (pending, completed)
- **Acceptance Criteria**:
  - List displays max 50 tasks per page (pagination or infinite scroll)
  - Each task shows: title, due date, priority color, tags
  - Due date formatted as "Today", "Tomorrow", "In 3 days", or specific date
  - Priority shown as color badge (Red=High, Yellow=Medium, Green=Low)
  - Completed tasks shown with strikethrough text
  - Mobile layout uses full width, readable on screens 320px+
  - Desktop layout uses card or row format
  - List updates in real-time when tasks are modified

---

#### F4: Task Completion
- **Description**: Users can mark tasks as complete/incomplete
- **User Stories**:
  - US4.1: As a user, I can mark a task as complete with one click
  - US4.2: As a user, I can unmark a task to revert it to incomplete
  - US4.3: As a user, I can see completion timestamp for completed tasks
- **Acceptance Criteria**:
  - Clicking checkbox toggles task completion status
  - Completed task shows visual confirmation (strikethrough, greyed out)
  - Completion updates to database within 500ms
  - Real-time sync reflects change on other devices immediately
  - Completion timestamp stored (ISO 8601 format)

---

#### F5: Task Deletion
- **Description**: Users can delete tasks permanently
- **User Stories**:
  - US5.1: As a user, I can delete a task I no longer need
  - US5.2: As a user, I am prompted to confirm before deleting
- **Acceptance Criteria**:
  - Delete button visible on each task (accessible, not prominent)
  - Confirmation dialog appears before deletion
  - Confirmation includes task title for safety
  - "Cancel" button available
  - Successful deletion removes task from all views within 500ms
  - Deletion syncs to all devices in real-time

---

#### F6: Task Filtering and Search
- **Description**: Users can filter and search tasks to find what they need
- **User Stories**:
  - US6.1: As a user, I can filter tasks by due date (Today, Tomorrow, This Week, All)
  - US6.2: As a user, I can filter tasks by priority (High, Medium, Low)
  - US6.3: As a user, I can filter tasks by status (Active, Completed, All)
  - US6.4: As a user, I can search tasks by title or description
  - US6.5: As a user, I can filter tasks by tag
  - US6.6: As a user, I can combine multiple filters
- **Acceptance Criteria**:
  - Filters are sticky (persist on page reload for 30 days in localStorage)
  - Search results appear within 200ms
  - Filters are additive (ALL criteria must match)
  - "Clear all filters" button resets to default view
  - Filter state shown in URL query parameters (shareable)
  - Empty state shows helpful message when no tasks match

---

#### F7: Real-Time Synchronization
- **Description**: Changes to tasks sync in real-time across devices
- **User Stories**:
  - US7.1: As a user, I can see task updates from other devices within 1 second
  - US7.2: As a user, I receive visual confirmation when my changes sync
  - US7.3: As a user, I see connection status indicator
- **Acceptance Criteria**:
  - Socket.IO connection established on app load
  - Completed task on Device A appears completed on Device B within 500ms
  - New task on Device A appears on Device B within 500ms
  - Deleted task on Device A is removed from Device B within 500ms
  - Green indicator shows "Synced"
  - Yellow/Orange indicator shows "Syncing"
  - Red indicator shows "Disconnected"
  - Automatic reconnection when connection is lost (exponential backoff, max 30s)
  - Queues changes while offline (future: offline support)

---

#### F8: Responsive Design
- **Description**: Application works well on all device sizes
- **User Stories**:
  - US8.1: As a mobile user, I can use the app comfortably on my phone
  - US8.2: As a tablet user, I can use the app on my tablet
  - US8.3: As a desktop user, I have an optimized desktop layout
- **Acceptance Criteria**:
  - All screens work on viewport widths: 320px, 768px, 1024px, 1440px
  - Touch targets are ≥ 44x44px on mobile
  - Text is readable without zooming on all screen sizes
  - No horizontal scrolling required
  - Images and icons scale appropriately
  - Navigation is accessible on all device types

---

#### F9: Dashboard/Analytics (Basic)
- **Description**: Users can see basic insights about their task completion
- **User Stories**:
  - US9.1: As a user, I can see my task completion rate
  - US9.2: As a user, I can see task distribution by priority
  - US9.3: As a user, I can see my task count by status
- **Acceptance Criteria**:
  - Completion rate shown as percentage (e.g., "12 of 25 tasks completed = 48%")
  - Priority distribution shown as bar chart or pie chart
  - Stats update in real-time as tasks change
  - Stats visible on dashboard/home page
  - Mobile-friendly chart display

---

#### F10: Empty States and Onboarding
- **Description**: Helpful guidance for users with no tasks
- **User Stories**:
  - US10.1: As a new user, I see a helpful empty state guiding me to create my first task
  - US10.2: As a user, I see clear next steps after completing actions
- **Acceptance Criteria**:
  - Empty state shows illustration or icon
  - Clear call-to-action button
  - Example task visible or suggested
  - Helpful text explains what to do next

---

### SHOULD HAVE (Nice to Have, Not Blocking)

#### F11: Task Editing
- **Description**: Users can edit existing tasks
- **User Stories**:
  - US11.1: As a user, I can edit task title, due date, priority, tags
  - US11.2: As a user, I can edit task description
- **Acceptance Criteria**:
  - Edit modal/form opens with current task data
  - Changes save within 500ms
  - Syncs to other devices in real-time

#### F12: Keyboard Shortcuts
- **Description**: Power users can use keyboard shortcuts
- **User Stories**:
  - US12.1: As a power user, I can create a task with Ctrl+N
  - US12.2: As a power user, I can toggle task completion with Enter
- **Acceptance Criteria**:
  - Shortcuts work when app is focused
  - Shortcuts don't conflict with OS shortcuts
  - Documented in help/settings

#### F13: Task Sorting
- **Description**: Users can sort tasks by different criteria
- **User Stories**:
  - US13.1: As a user, I can sort tasks by due date (nearest first)
  - US13.2: As a user, I can sort tasks by priority (High to Low)
  - US13.3: As a user, I can sort tasks by creation date (newest first)
- **Acceptance Criteria**:
  - Sort preference persists in localStorage
  - Sort applies to filtered results
  - Visual indicator shows current sort

#### F14: Bulk Operations
- **Description**: Users can perform actions on multiple tasks
- **User Stories**:
  - US14.1: As a user, I can select multiple tasks and mark them complete
  - US14.2: As a user, I can select multiple tasks and delete them
- **Acceptance Criteria**:
  - Checkbox for each task enables selection
  - Select all checkbox available
  - Bulk actions toolbar appears when tasks selected
  - Confirmation required for bulk delete

#### F15: Dark Mode
- **Description**: Application supports dark theme
- **User Stories**:
  - US15.1: As a user, I can toggle dark/light mode
  - US15.2: As a user, my theme preference is remembered
- **Acceptance Criteria**:
  - Dark mode uses accessible colors (contrast ≥ 4.5:1)
  - Theme persists in localStorage
  - System preference is respected (prefers-color-scheme)

---

### COULD HAVE (Future Considerations)

#### F16: Recurring Tasks (v1.1)
- Task template system, automatic generation of recurrence instances

#### F17: Task Dependencies (v1.1)
- Define blocking/dependent relationships between tasks

#### F18: Task Time Estimates (v1.1)
- Estimate hours for task completion, track actual vs. estimated

#### F19: Task Categories/Projects (v1.2)
- Organize tasks into projects or categories

#### F20: Notifications (v1.2)
- Desktop/email notifications for due tasks or approaching deadlines

#### F21: Import/Export (v1.2)
- CSV export of tasks, import from other task managers

#### F22: Activity Feed (v1.2)
- User can see history of task changes (created, completed, etc.)

#### F23: API (v2.0)
- Third-party integrations, automation via webhooks

#### F24: Offline Support (v2.0)
- Service worker caching, offline task management with sync

#### F25: Collaboration (v3.0)
- Share tasks with others, assign tasks to users

---

### WON'T HAVE (Out of Scope - MVP)

- Mobile native apps (responsive web sufficient)
- Voice task creation
- AI-powered suggestions or smart scheduling
- Time blocking or calendar integration
- Subtasks or task dependencies
- Team collaboration features
- Enterprise SSO/audit logs
- On-premise deployment options
- Advanced reporting and analytics

---

## Scope Boundary Definition

### What is a Task (Domain Entity)

A task is an atomic unit of work that a user wants to complete. Tasks have:
- **Required**: ID, title, owner (user), created date
- **Optional**: description, tags, due date, priority, assigned date
- **Computed**: status (pending/completed), completion date, sync status

### What is NOT a Task

- Recurring templates (would be a separate Feature/Recurrence entity in v1.1)
- Subtasks or child tasks (would require hierarchical structure in v1.1)
- Time blocks or calendar events (different UX pattern)
- Notes or journals (different entity type)

---

## Feature Implementation Order (Dependency Chain)

```
Phase 1 (Week 1-2): Foundation
  ├─ F1: Authentication
  ├─ F2: Task Creation
  ├─ F3: Task View
  └─ Infrastructure (DB, API, Auth setup)

Phase 2 (Week 2-3): Core Features
  ├─ F4: Task Completion
  ├─ F5: Task Deletion
  ├─ F6: Filtering/Search
  └─ F7: Real-Time Sync

Phase 3 (Week 3-4): Polish & Analytics
  ├─ F8: Responsive Design (ongoing)
  ├─ F9: Dashboard/Analytics
  ├─ F10: Onboarding/Empty States
  └─ F11: Task Editing

Phase 4 (Week 4-5): Optimization & QA
  ├─ Performance tuning
  ├─ Cross-browser testing
  ├─ Security audit
  └─ Bug fixes

Phase 5 (Week 5-8): Beta & Iteration
  ├─ User feedback collection
  ├─ F12-F15: Should Have features (as time permits)
  ├─ Bug fixes based on usage
  └─ Performance optimization

Phase 6 (Week 8-10): GA Preparation
  ├─ Final polish
  ├─ Documentation
  ├─ Deployment automation
  └─ Release readiness
```

---

## Feature Completeness Matrix

| Feature | Backend | Frontend | Testing | Documentation | Status |
|---------|:-------:|:--------:|:-------:|:-------------:|:------:|
| F1: Auth | - | - | - | - | Not Started |
| F2: Create | - | - | - | - | Not Started |
| F3: View | - | - | - | - | Not Started |
| F4: Complete | - | - | - | - | Not Started |
| F5: Delete | - | - | - | - | Not Started |
| F6: Filter | - | - | - | - | Not Started |
| F7: Sync | - | - | - | - | Not Started |
| F8: Responsive | - | - | - | - | Not Started |
| F9: Analytics | - | - | - | - | Not Started |
| F10: Onboarding | - | - | - | - | Not Started |

