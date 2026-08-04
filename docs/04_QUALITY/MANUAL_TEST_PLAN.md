# Manual Test Plan: Personal To-Do Manager MVP

**Test Date**: TBD  
**Tester**: _______________  
**Environment**: Development  
**Browser**: _______________  
**Overall Result**: [ ] PASS [ ] FAIL

---

## PRE-TEST CHECKLIST

- [ ] Backend running on http://localhost:3001
- [ ] Frontend running on http://localhost:3000
- [ ] PostgreSQL and Redis running via Docker
- [ ] Database cleaned/reset
- [ ] Two test user accounts available (for authorization testing)
- [ ] Browser cookies cleared

---

## SECTION 1: AUTHENTICATION

### Test ID: AUTH-M001
**Test Name**: Google OAuth Login - New User

**Steps**:
1. Navigate to http://localhost:3000
2. Click "Login with Google" button
3. Complete Google login flow in popup
4. Verify redirected back to app

**Expected Result**:
- ✅ New user created in database
- ✅ Session cookie set (visible in DevTools → Application → Cookies)
- ✅ Redirected to `/dashboard` page
- ✅ User name displayed in header

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTH-M002
**Test Name**: Google OAuth Login - Existing User

**Steps**:
1. Log out from previous session
2. Click "Login with Google" button
3. Complete Google login with same account
4. Verify logged in

**Expected Result**:
- ✅ Same user object returned (not duplicate)
- ✅ Redirected to `/dashboard` page
- ✅ Same user name displayed

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTH-M003
**Test Name**: GitHub OAuth Login - New User

**Steps**:
1. Click "Login with GitHub" button
2. Complete GitHub login flow
3. Verify redirected back to app

**Expected Result**:
- ✅ New user created with GitHub ID
- ✅ Session cookie set
- ✅ Redirected to `/dashboard` page
- ✅ User name displayed in header

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTH-M004
**Test Name**: Logout

**Steps**:
1. While logged in, click user menu in header
2. Click "Logout" button
3. Try to access `/dashboard` page directly

**Expected Result**:
- ✅ Session cookie cleared
- ✅ Redirected to login page
- ✅ Cannot access protected pages
- ✅ Projects list not visible

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTH-M005
**Test Name**: Session Persistence - Page Reload

**Steps**:
1. Log in successfully
2. Navigate to `/dashboard`
3. Press F5 to reload page
4. Verify still logged in

**Expected Result**:
- ✅ Session cookie still valid
- ✅ No re-login required
- ✅ Page loads with user data
- ✅ User name still displayed

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTH-M006
**Test Name**: Unauthenticated Access Blocked

**Steps**:
1. Make sure not logged in
2. Try to access `/dashboard` directly in URL bar
3. Try to access `/dashboard/projects` directly

**Expected Result**:
- ✅ Redirected to login page
- ✅ Cannot view any protected pages
- ✅ Projects list not visible

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 2: PROJECT MANAGEMENT

### Test ID: PROJ-M001
**Test Name**: Create Project - Valid Input

**Steps**:
1. Log in successfully
2. Navigate to Projects page
3. Click "New Project" button
4. Enter project name (e.g., "Marketing Campaign")
5. Click "Create" button

**Expected Result**:
- ✅ Modal/form appears
- ✅ Input accepts text
- ✅ Create button enabled
- ✅ Project appears in list
- ✅ Toast/notification shows success

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PROJ-M002
**Test Name**: Create Project - Empty Name Rejected

**Steps**:
1. Click "New Project" button
2. Leave project name empty
3. Try to click "Create" button

**Expected Result**:
- ✅ Create button is disabled
- ✅ Form shows "Name required" error
- ✅ Cannot submit form

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PROJ-M003
**Test Name**: Create Project - Character Counter

**Steps**:
1. Click "New Project" button
2. Type 50 characters in project name
3. Observe character counter

**Expected Result**:
- ✅ Counter displays "50/200"
- ✅ User can continue typing until 200
- ✅ Cannot type beyond 200 characters

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PROJ-M004
**Test Name**: View Projects List

**Steps**:
1. Create 3 projects (different names)
2. Navigate to Projects page
3. Observe projects list

**Expected Result**:
- ✅ All 3 projects displayed in grid
- ✅ Project names visible
- ✅ Each project card has action buttons
- ✅ Cards are responsive (1 column on mobile, 2 on tablet, 3 on desktop)

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PROJ-M005
**Test Name**: Edit Project

**Steps**:
1. Click on a project card
2. Click edit/pencil icon
3. Change project name to "Updated Name"
4. Click save

**Expected Result**:
- ✅ Edit form appears
- ✅ Current name pre-filled
- ✅ Name updates in list
- ✅ Toast shows success message
- ✅ Updated timestamp reflects change

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PROJ-M006
**Test Name**: Delete Project

**Steps**:
1. Click on a project card
2. Click delete/trash icon
3. Confirm deletion in dialog

**Expected Result**:
- ✅ Confirmation dialog appears
- ✅ Project removed from list
- ✅ Toast shows success message
- ✅ No longer accessible via direct URL

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PROJ-M007
**Test Name**: Empty Projects State

**Steps**:
1. Delete all projects (or start fresh)
2. View Projects page when no projects exist

**Expected Result**:
- ✅ Empty state message displays (e.g., "No projects yet")
- ✅ Emoji or icon shown
- ✅ "New Project" CTA button visible
- ✅ Projects grid not shown

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 3: TASK MANAGEMENT

### Test ID: TASK-M001
**Test Name**: Create Task - Valid Input

**Steps**:
1. Navigate into a project
2. Click "New Task" button
3. Enter task title (e.g., "Complete design mockup")
4. Set priority to "HIGH"
5. Set due date to tomorrow
6. Click "Create" button

**Expected Result**:
- ✅ Task form appears
- ✅ All fields accept input
- ✅ Task appears in list
- ✅ Status defaults to "TODO"
- ✅ Toast shows success

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M002
**Test Name**: Create Task - Empty Title Rejected

**Steps**:
1. Click "New Task" button
2. Leave title empty
3. Try to click "Create" button

**Expected Result**:
- ✅ Create button disabled
- ✅ "Title required" error shown
- ✅ Cannot submit

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M003
**Test Name**: Task Details Display

**Steps**:
1. Create task with all fields filled
2. Observe task in list

**Expected Result**:
- ✅ Task title visible
- ✅ Priority color-coded (RED=HIGH, YELLOW=MEDIUM, GRAY=LOW)
- ✅ Due date displayed
- ✅ Status badge visible
- ✅ Action buttons visible (edit, delete, status dropdown)

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M004
**Test Name**: Change Task Status - TODO to IN_PROGRESS

**Steps**:
1. Create a task (defaults to TODO)
2. Click status dropdown on task
3. Select "IN_PROGRESS"
4. Verify status changed

**Expected Result**:
- ✅ Status dropdown appears with 3 options
- ✅ Status updates immediately
- ✅ Status badge reflects change
- ✅ API call succeeds (verify in Network tab)

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M005
**Test Name**: Change Task Status - IN_PROGRESS to DONE

**Steps**:
1. Task in IN_PROGRESS state
2. Click status dropdown
3. Select "DONE"
4. Verify status changed

**Expected Result**:
- ✅ Status updates to DONE
- ✅ Task may be visually de-emphasized (strikethrough or grayed out)
- ✅ completedAt timestamp recorded (visible in DevTools if inspected)
- ✅ Toast shows success

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M006
**Test Name**: Edit Task

**Steps**:
1. Click edit/pencil icon on task
2. Change title to "Updated Task Title"
3. Change priority to "LOW"
4. Click save

**Expected Result**:
- ✅ Edit form appears with current values
- ✅ Changes reflected in list
- ✅ Title updated
- ✅ Priority color changes
- ✅ Toast shows success

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M007
**Test Name**: Delete Task

**Steps**:
1. Click delete/trash icon on task
2. Confirm deletion in dialog

**Expected Result**:
- ✅ Confirmation dialog appears
- ✅ Task removed from list
- ✅ Toast shows success
- ✅ Task no longer accessible

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M008
**Test Name**: View Tasks List - Pagination

**Steps**:
1. Create 15 tasks in a project
2. Observe tasks list

**Expected Result**:
- ✅ Tasks displayed (may be paginated or scrollable)
- ✅ All tasks visible when scrolling
- ✅ List remains usable with many tasks
- ✅ No performance issues

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: TASK-M009
**Test Name**: Empty Tasks State

**Steps**:
1. Create project with no tasks
2. View project

**Expected Result**:
- ✅ Empty state message (e.g., "No tasks")
- ✅ Emoji or icon
- ✅ "New Task" CTA button visible
- ✅ Tasks list not shown

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 4: SEARCH & FILTERS

### Test ID: SEARCH-M001
**Test Name**: Search Tasks by Title

**Steps**:
1. Create tasks: "Buy groceries", "Call client", "Buy office supplies"
2. Enter "Buy" in search box
3. Observe results

**Expected Result**:
- ✅ Search box accepts input
- ✅ Matching tasks displayed ("Buy groceries", "Buy office supplies")
- ✅ Non-matching tasks hidden ("Call client")
- ✅ Results update as you type (debounced, ~300ms)

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: SEARCH-M002
**Test Name**: Search - Case Insensitive

**Steps**:
1. Search for "buy" (lowercase)
2. Search for "BUY" (uppercase)
3. Search for "Buy" (mixed case)

**Expected Result**:
- ✅ All three searches return same results
- ✅ Case doesn't matter
- ✅ Partial matches work

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: SEARCH-M003
**Test Name**: Search - Clear Results

**Steps**:
1. Enter search term
2. Clear search box
3. Observe tasks list

**Expected Result**:
- ✅ All tasks reappear
- ✅ List returns to normal
- ✅ No tasks permanently hidden

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: FILTER-M001
**Test Name**: Filter by Status - TODO

**Steps**:
1. Create tasks with different statuses:
   - Task 1: TODO
   - Task 2: IN_PROGRESS
   - Task 3: DONE
2. Click "Status" filter
3. Select "TODO"
4. Observe results

**Expected Result**:
- ✅ Filter controls appear
- ✅ Only TODO tasks displayed
- ✅ Other statuses hidden
- ✅ Filter indicator shows "TODO" selected

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: FILTER-M002
**Test Name**: Filter by Status - All Statuses

**Steps**:
1. Apply TODO filter
2. Click "All" or clear filter
3. Observe results

**Expected Result**:
- ✅ All tasks reappear
- ✅ All statuses shown
- ✅ Filter reset

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: FILTER-M003
**Test Name**: Filter by Priority - HIGH

**Steps**:
1. Create tasks with different priorities:
   - Task 1: HIGH
   - Task 2: MEDIUM
   - Task 3: LOW
2. Click "Priority" filter
3. Select "HIGH"

**Expected Result**:
- ✅ Only HIGH priority tasks shown
- ✅ Color indicator visible (RED)
- ✅ Other priorities hidden

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: FILTER-M004
**Test Name**: Filter by Priority - MEDIUM

**Steps**:
1. Select "MEDIUM" in priority filter
2. Observe results

**Expected Result**:
- ✅ Only MEDIUM priority tasks shown
- ✅ Color indicator visible (YELLOW)

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: FILTER-M005
**Test Name**: Combine Filters - Status AND Priority

**Steps**:
1. Create diverse tasks (multiple statuses, priorities)
2. Select Status = "TODO"
3. Select Priority = "HIGH"
4. Observe results

**Expected Result**:
- ✅ Only TODO AND HIGH priority tasks shown
- ✅ Other combinations hidden
- ✅ Both filters applied simultaneously

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: FILTER-M006
**Test Name**: Clear All Filters

**Steps**:
1. Apply multiple filters
2. Click "Clear Filters" button (or similar)

**Expected Result**:
- ✅ All filters reset
- ✅ All tasks reappear
- ✅ Filter indicators cleared

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 5: WEBSOCKET NOTIFICATIONS

### Test ID: WS-M001
**Test Name**: Notification Panel Visible

**Steps**:
1. Log in successfully
2. Look at header/dashboard

**Expected Result**:
- ✅ Notification bell icon visible in header
- ✅ No badge initially (no notifications)
- ✅ Clicking bell opens notification panel

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: WS-M002
**Test Name**: Overdue Notification - Trigger

**Steps**:
1. Create task with due date 5 days ago
2. Set status to TODO (must not be DONE)
3. Wait up to 60 seconds (or refresh if needed)
4. Check notification panel

**Expected Result**:
- ✅ Notification bell shows badge with count
- ✅ Notification panel shows OVERDUE alert
- ✅ Red background on notification card
- ✅ Contains task name and "Overdue" label

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: WS-M003
**Test Name**: Overdue Notification - Not for DONE Tasks

**Steps**:
1. Create task with due date 5 days ago
2. Set status to DONE
3. Wait 60 seconds
4. Check notification panel

**Expected Result**:
- ✅ NO overdue notification appears
- ✅ Completed tasks excluded from notifications

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: WS-M004
**Test Name**: Due Soon Notification - Within 3 Days

**Steps**:
1. Create task with due date tomorrow
2. Set status to TODO
3. Wait up to 60 seconds
4. Check notification panel

**Expected Result**:
- ✅ Notification appears
- ✅ Yellow background (warning color)
- ✅ "Due in X days" label
- ✅ Task name visible

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: WS-M005
**Test Name**: Due Soon Notification - Beyond 3 Days

**Steps**:
1. Create task with due date 5 days from now
2. Set status to TODO
3. Wait 60 seconds
4. Check notification panel

**Expected Result**:
- ✅ NO due-soon notification appears
- ✅ Only tasks within 3-day window notified

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: WS-M006
**Test Name**: Dismiss Notification

**Steps**:
1. Have a notification in panel
2. Click dismiss/close button on notification
3. Observe notification panel

**Expected Result**:
- ✅ Notification removed from list
- ✅ Badge count decreases
- ✅ Doesn't reappear (acknowledged)

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: WS-M007
**Test Name**: Notification Panel Toggle

**Steps**:
1. Click notification bell icon to open panel
2. Observe panel opens
3. Click elsewhere or bell again to close
4. Observe panel closes

**Expected Result**:
- ✅ Panel opens/closes smoothly
- ✅ Notifications visible when open
- ✅ Panel properly positioned

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 6: AUTHORIZATION & MULTI-USER ISOLATION

### SETUP: Create 2 Test Users
- [ ] User A: Login with Google (e.g., test.a@gmail.com)
- [ ] User B: Login with GitHub (e.g., different account)

---

### Test ID: AUTHZ-M001
**Test Name**: User A Cannot See User B Projects

**Steps**:
1. Log in as User A
2. Create project "User A Project"
3. Note the project ID or URL
4. Log out
5. Log in as User B
6. Navigate to /dashboard/projects
7. Observe projects list

**Expected Result**:
- ✅ User A's project NOT visible in User B's list
- ✅ User B only sees User B's projects
- ✅ Complete data isolation

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTHZ-M002
**Test Name**: User B Cannot Access User A Project Detail

**Steps**:
1. Note User A's project URL (e.g., /projects/123)
2. Log out
3. Log in as User B
4. Try to navigate to User A's project URL directly
5. Observe response

**Expected Result**:
- ✅ 403 Forbidden or redirect to error page
- ✅ Cannot view User A's project
- ✅ Project detail page not accessible

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTHZ-M003
**Test Name**: User B Cannot Create Task in User A Project

**Steps**:
1. While logged in as User B
2. Try to POST to User A's project task endpoint (via API or UI hack)
3. Observe response

**Expected Result**:
- ✅ 403 Forbidden error
- ✅ Task not created
- ✅ Cannot add tasks to other user's project

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTHZ-M004
**Test Name**: User B Cannot Edit User A Project

**Steps**:
1. While logged in as User B
2. Try to edit User A's project (via API or UI hack)
3. Observe response

**Expected Result**:
- ✅ 403 Forbidden error
- ✅ Project not modified
- ✅ Only owner can edit

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTHZ-M005
**Test Name**: User B Cannot Delete User A Project

**Steps**:
1. While logged in as User B
2. Try to delete User A's project
3. Observe response

**Expected Result**:
- ✅ 403 Forbidden error
- ✅ Project not deleted
- ✅ Only owner can delete

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTHZ-M006
**Test Name**: Each User Owns Their Tasks

**Steps**:
1. User A creates Project A and Task A1
2. User B creates Project B and Task B1
3. User A views Project A
4. Verify only Task A1 visible (not B1)
5. Log out, log in as User B
6. Verify only Task B1 visible (not A1)

**Expected Result**:
- ✅ Users only see their own tasks
- ✅ No cross-user task visibility
- ✅ Complete isolation maintained

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: AUTHZ-M007
**Test Name**: Unauthenticated Cannot Access API

**Steps**:
1. Open browser DevTools → Application → Cookies
2. Delete session cookie
3. Try to access /dashboard
4. Try to call API endpoint (via console or API tester)

**Expected Result**:
- ✅ 401 Unauthorized on all API calls
- ✅ Redirected to login page
- ✅ Cannot bypass authentication

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 7: RESPONSIVE DESIGN

### Test ID: RESP-M001
**Test Name**: Mobile View (375px)

**Steps**:
1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Set viewport to 375px width
4. Navigate through app

**Expected Result**:
- ✅ Sidebar hidden by default
- ✅ Sidebar toggle button visible
- ✅ Content full-width
- ✅ Single-column layout
- ✅ All buttons touch-friendly (44px+)
- ✅ No horizontal scroll
- ✅ Text readable without zoom

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: RESP-M002
**Test Name**: Tablet View (768px)

**Steps**:
1. Set viewport to 768px width
2. Navigate through app

**Expected Result**:
- ✅ Sidebar visible
- ✅ Two-column grid layout on projects
- ✅ Proper spacing
- ✅ All elements visible
- ✅ No horizontal scroll

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: RESP-M003
**Test Name**: Desktop View (1920px)

**Steps**:
1. Set viewport to 1920px width
2. Navigate through app

**Expected Result**:
- ✅ Sidebar always visible
- ✅ Three-column grid layout on projects
- ✅ Optimal spacing
- ✅ Full layout utilized
- ✅ Professional appearance

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 8: ACCESSIBILITY

### Test ID: A11Y-M001
**Test Name**: Keyboard Navigation - Tab Key

**Steps**:
1. Press Tab multiple times
2. Observe focus moving between interactive elements
3. Verify focus indicators visible

**Expected Result**:
- ✅ Focus ring visible on all interactive elements
- ✅ Tab order logical (left-to-right, top-to-bottom)
- ✅ Can reach all buttons and links
- ✅ No keyboard traps

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: A11Y-M002
**Test Name**: Keyboard Navigation - Enter Key

**Steps**:
1. Tab to a button (e.g., "New Project")
2. Press Enter
3. Verify action triggers (e.g., form opens)

**Expected Result**:
- ✅ Enter activates buttons/links
- ✅ Forms submit with Enter
- ✅ No clicks required for keyboard users

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: A11Y-M003
**Test Name**: Keyboard Navigation - Escape Key

**Steps**:
1. Open a modal/form
2. Press Escape
3. Verify modal closes

**Expected Result**:
- ✅ Escape closes modals
- ✅ Escape dismisses dialogs
- ✅ Focus returns to trigger button

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: A11Y-M004
**Test Name**: Form Labels Associated

**Steps**:
1. Open form (e.g., create project)
2. Inspect elements in DevTools
3. Verify input labels have htmlFor attribute

**Expected Result**:
- ✅ All inputs have associated labels
- ✅ Labels have htmlFor matching input id
- ✅ Screen readers can announce labels

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: A11Y-M005
**Test Name**: Required Field Indicators

**Steps**:
1. View any form
2. Observe required fields

**Expected Result**:
- ✅ Required fields marked with asterisk (*)
- ✅ Clear visual indication
- ✅ Aria-required on inputs (inspect)

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: A11Y-M006
**Test Name**: Heading Hierarchy

**Steps**:
1. Open DevTools → Accessibility tab (or use WAVE extension)
2. Check heading structure
3. Or manually: H1 should be unique per page

**Expected Result**:
- ✅ Only one H1 per page
- ✅ H2/H3/etc. in proper order
- ✅ No skipped heading levels
- ✅ Hierarchical structure logical

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 9: PERFORMANCE & STABILITY

### Test ID: PERF-M001
**Test Name**: Page Load Time - Dashboard

**Steps**:
1. Open DevTools → Network tab
2. Clear cache (Ctrl+Shift+Delete)
3. Navigate to dashboard
4. Observe page load time

**Expected Result**:
- ✅ Page loads in <3 seconds
- ✅ No console errors
- ✅ All images/resources load
- ✅ Responsive to user input

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PERF-M002
**Test Name**: Search Performance - 300ms Debounce

**Steps**:
1. Click search box
2. Type quickly: "test query"
3. Observe Network tab
4. Note number of API requests

**Expected Result**:
- ✅ Only 1 API request (debounced)
- ✅ Not 11 requests (one per keystroke)
- ✅ Response <300ms

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: PERF-M003
**Test Name**: Large Task List Performance

**Steps**:
1. Create 100+ tasks in a project
2. View the project
3. Scroll through list
4. Observe performance

**Expected Result**:
- ✅ List loads without freezing
- ✅ Scrolling smooth
- ✅ No lag or stuttering
- ✅ Pagination or virtual scrolling working

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 10: ERROR HANDLING

### Test ID: ERROR-M001
**Test Name**: Error Banner Display

**Steps**:
1. Trigger an error (e.g., API failure)
2. Or intentionally break API temporarily
3. Try to fetch data

**Expected Result**:
- ✅ Error banner appears at top of page
- ✅ Error message clear and helpful
- ✅ Close/dismiss button available
- ✅ Not a browser alert

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: ERROR-M002
**Test Name**: Error Banner Dismissible

**Steps**:
1. Display an error
2. Click close button on error banner

**Expected Result**:
- ✅ Error banner disappears
- ✅ User can continue using app
- ✅ Content remains accessible

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: ERROR-M003
**Test Name**: Console - No Critical Errors

**Steps**:
1. Open DevTools → Console tab
2. Perform normal user actions
3. Observe console for errors

**Expected Result**:
- ✅ No red errors in console
- ✅ Warnings acceptable (deprecation notices)
- ✅ No JavaScript exceptions
- ✅ No network 5XX errors

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SECTION 11: DATA INTEGRITY

### Test ID: DATA-M001
**Test Name**: Project Ownership Persists

**Steps**:
1. Create project as User A
2. Log out
3. Log in as User A again
4. Navigate to projects

**Expected Result**:
- ✅ Project still there
- ✅ Data persisted to database
- ✅ No data loss on logout/login

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: DATA-M002
**Test Name**: Task Status Persists

**Steps**:
1. Create task in TODO status
2. Change to IN_PROGRESS
3. Reload page (F5)
4. Verify status is IN_PROGRESS

**Expected Result**:
- ✅ Status persisted after reload
- ✅ Database transaction completed
- ✅ Not reverted on page refresh

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

### Test ID: DATA-M003
**Test Name**: Cascade Delete - Project to Tasks

**Steps**:
1. Create project with 3 tasks
2. Delete the project
3. Try to access the project tasks via direct URL or API

**Expected Result**:
- ✅ Tasks automatically deleted
- ✅ No orphaned tasks in database
- ✅ Cannot access deleted tasks

**Pass**: [ ]  **Fail**: [ ]

**Notes**: _______________________________

---

## SUMMARY

### Test Results
| Category | Tests | Passed | Failed | Notes |
|----------|-------|--------|--------|-------|
| Authentication | 6 | [ ] | [ ] | |
| Projects | 7 | [ ] | [ ] | |
| Tasks | 9 | [ ] | [ ] | |
| Search & Filters | 6 | [ ] | [ ] | |
| WebSocket | 7 | [ ] | [ ] | |
| Authorization | 7 | [ ] | [ ] | |
| Responsive | 3 | [ ] | [ ] | |
| Accessibility | 6 | [ ] | [ ] | |
| Performance | 3 | [ ] | [ ] | |
| Error Handling | 3 | [ ] | [ ] | |
| Data Integrity | 3 | [ ] | [ ] | |
| **TOTAL** | **61** | [ ] | [ ] | |

### Overall Result
- [ ] **ALL PASS** - Ready for production
- [ ] **PASS WITH NOTES** - Minor issues found, ready with caveats
- [ ] **FAIL** - Critical issues found, do not deploy

### Critical Issues Found
(List any critical failures here)

1. _______________________________
2. _______________________________
3. _______________________________

### Minor Issues / Notes
(List any non-critical findings)

1. _______________________________
2. _______________________________

### Sign-Off
**Tester Name**: _______________  
**Tester Title**: _______________  
**Test Date**: _______________  
**Environment**: _______________  
**Browser/OS**: _______________  

**Signature**: _______________________________

**Date**: _______________

---

**Next Steps**:
- [ ] Document any issues found
- [ ] Create bug tickets for failures
- [ ] Re-test after fixes
- [ ] Obtain stakeholder approval
- [ ] Deploy to production

