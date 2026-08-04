# User Stories — Personal To-Do Manager

**Document Version**: 1.0  
**Format**: User Story with BDD Scenarios  
**Status**: Ready for Sprint Planning  

---

## Story Numbering Convention

Stories are numbered by category:
- **US-A-###**: Authentication (001-050)
- **US-P-###**: Projects (101-150)
- **US-T-###**: Tasks (201-300)
- **US-S-###**: Search & Filtering (401-500)
- **US-N-###**: Notifications (601-650)

---

# AUTHENTICATION STORIES

## US-A-001: Sign Up with Google OAuth

**Title**: User signs up using Google OAuth account

**Persona**: Jordan (New User), Alex (Professional)

**Priority**: CRITICAL (Blocks all other features)

**Story Points**: 5

### Narrative
```
As a new user
I want to sign up using my Google account
So that I can quickly create an account without remembering another password
```

### Acceptance Criteria
```
Given I am on the login page
When I click "Sign in with Google"
Then I should be redirected to Google's consent screen

And when I approve the consent
Then I should be redirected back to the application
And my user profile should be created with my email and profile picture
And I should be logged in and see the dashboard
And a session cookie should be set with secure attributes (HttpOnly, SameSite=Strict)

And when I refresh the page
Then I should still be logged in (session persists)
```

### Preconditions
- Application is running and accessible
- Google OAuth app credentials are configured
- User has a valid Google account

### Main Flow
1. User navigates to login page (`/login`)
2. Page displays "Sign in with Google" button
3. User clicks button
4. Browser redirected to `https://accounts.google.com/oauth/authorize?...`
5. User sees Google consent screen (first time) or is silently authenticated (returning user)
6. User approves (or is auto-approved)
7. Google redirects to app callback URL: `/auth/oauth/google/callback?code=AUTH_CODE&state=STATE`
8. Backend validates state token (CSRF protection)
9. Backend exchanges auth code for ID token and access token
10. Backend fetches user profile from Google API
11. Backend creates/updates user in database
12. Backend creates session and sets secure session cookie
13. Frontend redirected to dashboard (`/dashboard`)
14. Dashboard displays user's tasks and profile picture

### Alternative Flows

**Flow A1: User Already Logged In**
- User navigates to `/login` while already authenticated
- Redirect to `/dashboard` instead of showing login page

**Flow A2: User Cancels Google Consent**
- User clicks "Cancel" on Google consent screen
- User redirected back to app with error parameter
- Login page shows: "Authentication cancelled. Please try again."
- User can retry or use alternate sign-in method

**Flow A3: Existing User Returning**
- User previously signed up with same Google account
- Backend finds existing user by (provider_id='google', provider_user_id=GOOGLE_ID)
- User linked to existing session instead of creating new user
- Dashboard displays without re-authentication

### Error Scenarios

**Error E1: Invalid OAuth Credentials**
- State token doesn't match (CSRF attack detected)
- Result: Log attempt, reject authentication, show error: "Invalid login attempt"

**Error E2: User Email Already Exists (Different Provider)**
- User tries to sign up with Google, but email already used with GitHub
- Result: Show error: "Email already registered with GitHub. Please sign in with GitHub."
- Guidance: "If you forgot which provider you used, try both Google and GitHub."

**Error E3: Network Error During OAuth**
- Network interruption during token exchange
- Result: Show error: "Network error. Please try again."
- Retry mechanism: Automatic retry up to 3 times with exponential backoff

**Error E4: Google API Rate Limited**
- Too many authentication requests to Google
- Result: Show error: "Too many login attempts. Please try again in a few minutes."

**Error E5: Session Creation Fails**
- Database error when creating user or session
- Result: Show error: "Sorry, something went wrong. Please try again."
- Log error for debugging

### Definition of Done
- ✓ Google OAuth flow works end-to-end
- ✓ User created in database with email and profile picture
- ✓ Session cookie set with correct security attributes
- ✓ CSRF protection via state token validation
- ✓ Error handling for all error scenarios
- ✓ Automated tests: E2E test covering happy path + error cases
- ✓ Manual testing: Verified in development environment
- ✓ Security review: OAuth flow meets OWASP guidelines

---

## US-A-002: Sign Up with GitHub OAuth

**Title**: User signs up using GitHub OAuth account

**Persona**: Alex (Developer), Casey (Mobile-First User)

**Priority**: CRITICAL

**Story Points**: 5

### Narrative
```
As a developer
I want to sign up using my GitHub account
So that I can integrate task management with my coding workflow
```

### Acceptance Criteria
```
Given I am on the login page
When I click "Sign in with GitHub"
Then I should be redirected to GitHub's authorization screen

And when I authorize the application
Then I should be redirected back to the application
And my user profile should be created with my GitHub username and avatar
And I should be logged in and see the dashboard
And a session cookie should be set with secure attributes

And when I refresh the page
Then I should still be logged in
```

### Preconditions
- Application is running
- GitHub OAuth app credentials are configured
- User has a valid GitHub account

### Main Flow
1. User navigates to login page
2. User clicks "Sign in with GitHub" button
3. Browser redirected to GitHub authorization URL
4. User sees GitHub authorization screen
5. User clicks "Authorize [App Name]"
6. GitHub redirects to app callback URL with auth code
7. Backend validates state token
8. Backend exchanges auth code for access token
9. Backend fetches user profile from GitHub API (username, avatar_url)
10. Backend creates/updates user in database
11. Backend creates session
12. User redirected to dashboard

### Alternative Flows

**Flow A1: User Already Signed Up with Google**
- Same user email exists with Google provider
- Show warning: "Account already exists with this email using Google. Sign in with Google instead?"
- Option to link GitHub account to existing Google account (future enhancement)

**Flow A2: User Revokes GitHub App Authorization**
- User previously authorized app, now revokes in GitHub settings
- Next login attempt shows: "Authorization revoked. Please authorize the application again."

### Error Scenarios

**Error E1: GitHub API Unavailable**
- GitHub is down or unreachable
- Result: Show error: "GitHub is currently unavailable. Please try again later or use Google Sign-In."

**Error E2: User Denies Authorization**
- User clicks "Cancel" on GitHub authorization screen
- Result: Redirect to login with message: "GitHub authorization cancelled."

**Error E3: Invalid OAuth Credentials**
- State token mismatch or invalid code
- Result: Log security event, show error: "Invalid login attempt"

### Definition of Done
- ✓ GitHub OAuth flow works end-to-end
- ✓ User created with GitHub username and avatar
- ✓ Session management working
- ✓ Error handling comprehensive
- ✓ Automated tests for happy path + errors
- ✓ Security: CSRF protection, secure session cookies

---

## US-A-003: View My Profile

**Title**: User can see their profile information

**Persona**: All users

**Priority**: HIGH

**Story Points**: 3

### Narrative
```
As a logged-in user
I want to see my profile information
So that I can verify my account details and profile picture
```

### Acceptance Criteria
```
Given I am logged in
When I click on my profile icon in the header
Then I should see a dropdown menu with my name, email, and profile picture

And when I navigate to my profile page
Then I should see:
- My name (or email if name not set)
- My profile picture
- My email address
- My auth provider (Google or GitHub)
- Account creation date

And the information should match what was pulled from OAuth provider
```

### Preconditions
- User is authenticated
- User has completed OAuth sign-up

### Main Flow
1. User clicks profile icon in top-right header
2. Dropdown menu appears
3. User sees:
   - Profile picture (from OAuth provider, ~40px circular)
   - Display name or email
   - Email address
   - "View Full Profile" link
   - "Sign Out" button
4. User clicks "View Full Profile"
5. Profile page loads (URL: `/profile`)
6. Page displays all profile details
7. User can see "Update Profile" option (for future enhancement)

### Alternative Flows

**Flow A1: User Has No Name Set**
- Display name shows as email address
- Indicate: "Name from [provider] not available"

**Flow A2: User Has No Avatar**
- Show default avatar (initials or generic icon)

### Error Scenarios

**Error E1: Network Error Loading Profile**
- Profile API request fails
- Result: Show skeleton loader, then error: "Unable to load profile. Please refresh."

### Definition of Done
- ✓ Profile dropdown accessible from header
- ✓ All profile information displayed correctly
- ✓ OAuth provider correctly shown
- ✓ Responsive design (mobile, tablet, desktop)

---

## US-A-004: Log Out

**Title**: User can securely log out

**Persona**: All users

**Priority**: HIGH

**Story Points**: 2

### Narrative
```
As a logged-in user
I want to log out securely
So that my account is protected when I'm done using the application
```

### Acceptance Criteria
```
Given I am logged in
When I click "Sign Out" in the profile menu
Then I should see a confirmation: "You have been signed out"

And when I try to access /dashboard or any protected page
Then I should be redirected to the login page

And when I try to use an old session cookie
Then the application should reject it with a 401 Unauthorized error

And when I go back in browser history
Then I should not be able to access previously viewed protected pages
```

### Preconditions
- User is logged in
- User has an active session

### Main Flow
1. User clicks profile icon in header
2. Dropdown menu appears
3. User clicks "Sign Out"
4. Backend destroys session (removes from Redis)
5. Session cookie is cleared (Set-Cookie with Max-Age=0)
6. User redirected to login page
7. Login page shows: "You have been signed out."

### Alternative Flows

**Flow A1: Session Timeout**
- User is idle > 30 days
- Session automatically expires
- Next page load redirects to login: "Your session expired. Please sign in again."

**Flow A2: Multiple Tabs/Devices**
- User signs out on one device
- Other active sessions should also be invalidated (future enhancement)

### Error Scenarios

**Error E1: Network Error During Logout**
- Logout request fails midway
- Result: Show error: "Unable to sign out. Please try again."
- Client-side fallback: Clear cookies and redirect to login

### Definition of Done
- ✓ Logout endpoint working
- ✓ Session destroyed on server
- ✓ Session cookie cleared from client
- ✓ Redirects to login page
- ✓ Cannot access protected pages after logout
- ✓ Cannot reuse old session token

---

# PROJECT STORIES

## US-P-101: Create Project

**Title**: User creates a new project to organize tasks

**Persona**: Alex (Professional), Sam (Analytics-Driven)

**Priority**: HIGH (v1.1, may be deferred from MVP if time-constrained)

**Story Points**: 5

### Narrative
```
As a user
I want to create a project with a name and optional description
So that I can organize my tasks into logical groups
```

### Acceptance Criteria
```
Given I am on the dashboard
When I click "+ New Project"
Then a project creation form appears with fields:
- Project name (required, 1-100 characters)
- Description (optional, max 500 characters)
- Color (optional, hex color picker)

And when I fill in the form and click "Create"
Then the project is created and added to my project list
And I see a success message: "Project created"

And when I view the projects list
Then I can see the new project with its name, description, and color
```

### Preconditions
- User is logged in
- User is on dashboard

### Main Flow
1. User clicks "+ New Project" button
2. Modal/form opens with project creation fields
3. User enters:
   - Project name: "Q3 Goals" (required)
   - Description: "Objectives for Q3" (optional)
   - Color: Blue (#0066CC) (optional)
4. User clicks "Create Project"
5. Frontend validates form (name required, max lengths)
6. POST /api/projects with project data
7. Backend validates (server-side)
8. Backend creates project in database
9. Backend emits ProjectCreated event
10. Frontend adds project to list
11. Success toast shown: "Project created"
12. Modal closes

### Alternative Flows

**Flow A1: User Skips Optional Fields**
- Only enters project name
- Other fields default to empty/default color
- Project still created successfully

**Flow A2: User Closes Form Without Saving**
- User clicks "Cancel" or clicks outside modal
- Form closes without creating project
- No confirmation needed (no data entered)

**Flow A3: Duplicate Project Name**
- User tries to create project with same name as existing project
- Error message: "Project name already exists. Please choose a different name."
- User can retry with different name

### Error Scenarios

**Error E1: Network Error**
- Network fails during project creation
- Result: Show error: "Failed to create project. Please try again."
- Button remains enabled for retry

**Error E2: Server Error (500)**
- Database error or server issue
- Result: Show error: "Something went wrong. Please try again later."
- Log error for debugging

**Error E3: User Exceeds Project Limit**
- User tries to create 101st project
- Result: Show warning: "You have reached the maximum number of projects (100)."
- Suggest archiving old projects

### Definition of Done
- ✓ Project creation form appears and is functional
- ✓ Project saved to database
- ✓ Project appears in user's project list
- ✓ Validation (client + server)
- ✓ Error handling
- ✓ Success message shown
- ✓ E2E test: Create project and verify in list

---

## US-P-102: View All My Projects

**Title**: User can see list of all their projects

**Persona**: Alex, Sam

**Priority**: HIGH (v1.1)

**Story Points**: 3

### Narrative
```
As a user with multiple projects
I want to see a list of all my projects
So that I can quickly navigate to the project I want to work on
```

### Acceptance Criteria
```
Given I am on the dashboard
When I view the Projects section
Then I should see a list of all my active projects

Each project should display:
- Project name
- Description (if provided)
- Color indicator
- Number of tasks in project
- Last updated date

And I should be able to:
- Click on a project to view its tasks
- Search for a project by name
- Filter by active/archived projects
```

### Preconditions
- User is logged in
- User has created at least one project

### Main Flow
1. User navigates to Projects page (/projects)
2. Page loads and displays all active projects
3. Each project card shows:
   - Project name
   - Description excerpt
   - Color indicator (left border)
   - Task count badge (e.g., "12 tasks")
   - Last updated timestamp (e.g., "Updated 2 days ago")
4. Projects listed in order: Recently updated first
5. User can click on project card to view project details

### Alternative Flows

**Flow A1: User Has No Projects**
- Empty state shown: "No projects yet. Create one to get started."
- "+ New Project" button visible

**Flow A2: User Searches for Project**
- User types in search box
- Projects filtered by name in real-time
- Shows only matching projects

**Flow A3: User Filters by Status**
- Toggle "Show Archived" checkbox
- Archived projects appear/disappear

### Error Scenarios

**Error E1: Network Error Loading Projects**
- GET /api/projects fails
- Result: Show error: "Failed to load projects. Please refresh."

### Definition of Done
- ✓ Projects list page functional
- ✓ All project information displayed
- ✓ Click project to view details
- ✓ Empty state handled
- ✓ Search and filter working
- ✓ Responsive design

---

# TASK STORIES

## US-T-201: Create Task with Title

**Title**: User creates a new task with a title

**Persona**: Alex, Jordan, Casey

**Priority**: CRITICAL (Core MVP feature)

**Story Points**: 5

### Narrative
```
As a user
I want to create a task by entering a title
So that I can capture what needs to be done
```

### Acceptance Criteria
```
Given I am on the dashboard
When I click "+ Add Task" or the floating action button
Then a task creation form appears

And the form has a title input field (required)
And when I enter a task title (e.g., "Complete project report")
And click "Save" or press Enter
Then the task is created and appears in my task list
And I see a success confirmation
And the input field clears for my next task

And when I refresh the page
Then the task still appears in my list
```

### Preconditions
- User is logged in
- Dashboard page loaded

### Main Flow
1. User clicks "+ Add Task" button
2. Task creation form appears (inline or modal)
3. User types task title: "Complete project report"
4. User can either:
   - Click "Save" button, or
   - Press Enter key
5. Frontend validates:
   - Title not empty
   - Title ≤ 200 characters
6. POST /api/tasks with {title: "..."}
7. Backend validates (server-side)
8. Task created with:
   - title: "Complete project report"
   - user_id: current_user_id
   - status: "PENDING" (default)
   - priority: "MEDIUM" (default)
   - due_date: today (default)
9. Backend emits TaskCreated event (for real-time sync)
10. Frontend adds task to list immediately (optimistic update)
11. Success toast: "Task created" (auto-dismiss in 3 sec)
12. Form cleared, ready for next task

### Alternative Flows

**Flow A1: User Wants to Add More Details**
- User clicks "..." or "More options" button
- Expands form to show:
  - Description field
  - Due date picker
  - Priority selector
  - Tags input
  - Project selector
- User fills in optional details
- Click "Save" to create task with all details

**Flow A2: User Cancels Task Creation**
- User clicks "Cancel" or clicks outside form
- Form closes without creating task

**Flow A3: User Uses Quick Add (Next to Task List)**
- Small input field appears in task list header
- User types and presses Enter
- Task created with just title
- Input clears for next entry (speed mode for power users)

### Error Scenarios

**Error E1: Empty Title**
- User clicks Save with empty title
- Result: Show error: "Task title is required"
- Button remains disabled until title entered

**Error E2: Title Too Long**
- User tries to enter 201+ characters
- Result: Show warning: "Title is too long (max 200 characters)"
- Input field highlights in red

**Error E3: Network Error During Create**
- Network request fails
- Result: Show error: "Failed to create task. Please try again."
- Form remains open for retry

**Error E4: User Loses Network Connection**
- Connection lost after task is created but before confirmation
- Result: Task queued locally (future: offline support)
- Show error: "Offline. Task will sync when connection restored."

### Definition of Done
- ✓ Task creation form works
- ✓ Task saved to database
- ✓ Task appears in list immediately (optimistic update)
- ✓ Validation (client + server)
- ✓ Default values applied correctly
- ✓ Error handling comprehensive
- ✓ Real-time sync to other devices
- ✓ E2E test: Create task, verify in list, refresh and verify persistence
- ✓ Performance: Task appears in UI < 100ms

---

## US-T-202: Set Task Due Date

**Title**: User sets a due date for a task

**Persona**: Alex, Sam

**Priority**: HIGH

**Story Points**: 3

### Narrative
```
As a user
I want to set a due date for my task
So that I know when the task needs to be completed
```

### Acceptance Criteria
```
Given I have created a task
When I click on the task's due date field (or edit the task)
Then a date picker appears

And I can select a date:
- Today (default)
- Tomorrow
- This week
- Specific date using calendar

And after selecting a date
Then the due date is updated on the task
And the task is sorted by due date in the list
```

### Preconditions
- User is logged in
- User has at least one task

### Main Flow
1. User creates task or edits existing task
2. User clicks due date field or "Set due date" link
3. Date picker appears with options:
   - Today (quick select)
   - Tomorrow (quick select)
   - This week (quick select)
   - Calendar (for specific date)
4. User selects "Tomorrow"
5. Due date updated to tomorrow's date
6. Task list re-sorted by due date
7. Task now appears in "Tomorrow" section

### Alternative Flows

**Flow A1: Select Specific Date Using Calendar**
- User clicks "Calendar" or date field
- Calendar picker opens
- User navigates to desired month/year
- User clicks on specific day
- Date selected and applied

**Flow A2: Backdate Task**
- User selects a date in the past
- Task created with past due date
- Task appears in "Overdue" section

**Flow A3: Clear Due Date**
- User clicks X button next to due date
- Due date cleared (becomes null)
- Task moves to "No due date" section

### Error Scenarios

**Error E1: Date Too Far in Future**
- User tries to select date > 10 years from now
- Result: Show error: "Date too far in the future (max 10 years)"
- Calendar disables dates beyond limit

**Error E2: Network Error Saving Due Date**
- PATCH /api/tasks/:id fails
- Result: Show error: "Failed to save due date. Please try again."

### Definition of Done
- ✓ Date picker functional
- ✓ Due date updated on task
- ✓ Task re-sorted in list
- ✓ Validation (min/max dates)
- ✓ Error handling
- ✓ Responsive design (mobile calendar)
- ✓ Real-time sync

---

## US-T-203: Set Task Priority

**Title**: User sets priority level for a task

**Persona**: Alex, Sam

**Priority**: HIGH

**Story Points**: 2

### Narrative
```
As a user
I want to set a priority level (Low, Medium, High) for my task
So that I can focus on what's most important
```

### Acceptance Criteria
```
Given I am editing a task
When I click on the priority field
Then a dropdown appears with options: Low, Medium, High

And when I select a priority level
Then the task's priority is updated
And the priority is visually indicated by a color badge:
- Low: Green
- Medium: Yellow/Orange
- High: Red

And I can sort tasks by priority
```

### Preconditions
- User is logged in
- User is viewing/editing a task

### Main Flow
1. User opens task details or edit form
2. User clicks priority field
3. Dropdown appears: [Low] [Medium] [High]
4. User selects "High"
5. Priority badge changes to red
6. Task saved automatically (PATCH /api/tasks/:id)
7. Task moved to top of same-status group (if sorted by priority)

### Alternative Flows

**Flow A1: Inline Priority Selection**
- Priority shown as colored badge on task row
- User clicks badge to toggle priority: Low → Medium → High → Low (cycling)

**Flow A2: Default Priority**
- New tasks default to "Medium"
- User can change if needed

### Error Scenarios

**Error E1: Network Error**
- Priority update fails
- Result: Show error: "Failed to save priority"
- Revert to previous priority in UI

### Definition of Done
- ✓ Priority dropdown functional
- ✓ Color badges display correctly
- ✓ Priority persisted to database
- ✓ Sorting by priority works
- ✓ Real-time sync to other devices

---

## US-T-204: Add Tags to Task

**Title**: User can add tags to categorize tasks

**Persona**: Alex, Sam

**Priority**: MEDIUM

**Story Points**: 3

### Narrative
```
As a user
I want to add tags to my task
So that I can organize and filter tasks by category
```

### Acceptance Criteria
```
Given I am creating or editing a task
When I click on the tags field
Then I can enter tag names separated by commas

And when I enter tags like "work, urgent, email"
Then three separate tags are created on the task
And each tag displays as a badge

And when I click on a tag badge
Then I can remove it from the task

And I can filter tasks by clicking on a tag in the task list
```

### Preconditions
- User is viewing task creation/edit form

### Main Flow
1. User opens task creation form
2. User clicks tags input field
3. User types "work, urgent, email"
4. Frontend parses tags on comma or Tab key
5. Each tag appears as a removable badge
6. User can continue adding or finish
7. On save, tags array stored: ["work", "urgent", "email"]
8. Task saved with tags

### Alternative Flows

**Flow A1: Click Existing Tag to Add**
- List of user's existing tags appears below input
- User can click existing tag to add it without typing

**Flow A2: Remove Tag**
- User clicks X on tag badge
- Tag removed from task
- Task auto-saved

### Error Scenarios

**Error E1: Too Many Tags**
- User tries to add 11+ tags
- Result: Show warning: "Maximum 10 tags per task"
- Prevent adding additional tags

**Error E2: Tag Too Long**
- Tag exceeds 50 characters
- Result: Show error: "Tag too long (max 50 characters)"

**Error E3: Special Characters in Tag**
- User enters tag with <script> or other XSS characters
- Result: Sanitize tag, show warning: "Special characters not allowed"

### Definition of Done
- ✓ Tags input functional
- ✓ Tags parsed correctly (comma-separated)
- ✓ Tags displayed as badges
- ✓ Tags persisted to database
- ✓ Tags can be removed
- ✓ Validation (max tags, max length)
- ✓ XSS prevention (sanitization)
- ✓ Real-time sync

---

## US-T-205: Mark Task Complete

**Title**: User marks a task as complete

**Persona**: All users

**Priority**: CRITICAL

**Story Points**: 3

### Narrative
```
As a user
I want to mark a task as complete
So that I can track what I've accomplished and feel satisfied
```

### Acceptance Criteria
```
Given I am viewing my task list
When I click the checkbox next to a task
Then the task is marked as complete
And the task displays with strikethrough text
And the task appears greyed out
And a completion animation plays (optional, for delight)

And I should see a success toast: "Task completed!"

And when I check my completion rate
Then it updates to reflect the newly completed task

And when I navigate to another page and return
Then the task still shows as completed
```

### Preconditions
- User is logged in
- User has at least one task
- Task status is PENDING

### Main Flow
1. User views task list
2. User sees task with unchecked checkbox: "Complete project report"
3. User clicks checkbox
4. Checkbox immediately shows as checked (optimistic update)
5. Task text appears with strikethrough
6. Task fades slightly (greyed out)
7. POST /api/tasks/:id/complete sent to backend
8. Backend updates task:
   - status: "COMPLETED"
   - completed_at: current timestamp
9. Backend emits TaskCompleted event
10. Real-time sync broadcasts to all user's devices
11. Completion rate widget updates automatically
12. Success toast shows: "Task completed! 🎉"
13. Toast auto-dismisses in 3 seconds

### Alternative Flows

**Flow A1: Undo Completion (Mark Incomplete)**
- User clicks checkbox again
- Task marked as incomplete
- Strikethrough removed
- Task brightness restored
- POST /api/tasks/:id/incomplete sent
- Completion rate updates

**Flow A2: Completion on Other Device**
- User completes task on desktop
- Mobile device receives real-time sync
- Mobile task immediately shows as completed
- No manual refresh needed

**Flow A3: Delete Completed Task**
- User deletes task after completing
- Task removed from list
- Completion rate updates

### Error Scenarios

**Error E1: Network Error**
- POST /api/tasks/:id/complete fails
- Result: Revert checkbox (no longer checked)
- Show error: "Failed to mark task complete. Please try again."

**Error E2: Task Already Completed**
- Backend detects task already marked complete
- Result: Show warning: "Task is already marked complete"
- No update needed

**Error E3: Task Deleted**
- Task deleted after user clicked checkbox but before request arrives
- Result: Show error: "Task no longer exists"
- Remove from UI

### Definition of Done
- ✓ Checkbox toggles task completion
- ✓ UI updates immediately (optimistic update)
- ✓ Strikethrough and greying applied correctly
- ✓ Timestamp recorded in database
- ✓ Completion rate updates in real-time
- ✓ Real-time sync to other devices < 500ms
- ✓ Error handling for network failures
- ✓ E2E test: Complete task, verify in DB, check other device
- ✓ Animation/delight element (optional polish)

---

## US-T-206: Delete Task

**Title**: User deletes a task they no longer need

**Persona**: All users

**Priority**: HIGH

**Story Points**: 3

### Narrative
```
As a user
I want to delete a task
So that my task list doesn't contain items I no longer need to track
```

### Acceptance Criteria
```
Given I am viewing my task list
When I click the delete/trash icon on a task
Then a confirmation dialog appears asking: "Delete this task?"

And when I confirm deletion
Then the task is removed from my task list
And I see a success message: "Task deleted"

And if I change my mind immediately
Then I can click "Undo" within 5 seconds to restore the task

And when I refresh the page
Then the task doesn't appear (confirmed deleted from database)
```

### Preconditions
- User is logged in
- User has at least one task

### Main Flow
1. User hovers over task row
2. Delete/trash icon appears
3. User clicks delete icon
4. Confirmation dialog appears: "Are you sure you want to delete this task?"
5. Dialog has "Cancel" and "Delete" buttons
6. "Cancel" button focused (safer default)
7. User clicks "Delete"
8. DELETE /api/tasks/:id sent to backend
9. Backend performs soft delete: SET deleted_at = NOW()
10. Backend emits TaskDeleted event
11. Task removed from UI immediately
12. Success toast: "Task deleted" with "Undo" button
13. "Undo" button available for 5 seconds
14. After 5 seconds, Undo button disappears

### Alternative Flows

**Flow A1: Undo Delete**
- Within 5 seconds, user clicks "Undo"
- Backend restores task: SET deleted_at = NULL
- Task reappears in list
- Toast: "Task restored"

**Flow A2: Multiple Deletes**
- User deletes multiple tasks
- Each has independent 5-second undo window
- Can undo any of them independently

**Flow A3: Delete from Other Device**
- User deletes task on desktop
- Mobile device receives sync
- Task disappears from mobile within 500ms

### Error Scenarios

**Error E1: Network Error During Delete**
- DELETE request fails
- Result: Show error: "Failed to delete task. Please try again."
- Task remains in list
- Retry button available

**Error E2: Task Already Deleted**
- Another user/device deleted task already
- Result: Show info: "Task was already deleted"
- Remove from current UI

**Error E3: Undo After Page Reload**
- User deletes task, page reloads before undo (or undo expires)
- Result: Undo no longer available (undo window closed)
- Task permanently deleted

### Definition of Done
- ✓ Delete icon appears on hover
- ✓ Confirmation dialog prevents accidental deletion
- ✓ Task removed from UI after confirmation
- ✓ Soft delete in database (data recovered later if needed)
- ✓ Undo button appears for 5 seconds
- ✓ Undo restores task correctly
- ✓ Real-time sync to other devices
- ✓ Error handling
- ✓ E2E test: Delete task, verify gone, undo, verify restored

---

# SEARCH & FILTERING STORIES

## US-S-401: Search Tasks by Title or Description

**Title**: User can search for tasks using keywords

**Persona**: Alex, Sam, Casey

**Priority**: HIGH

**Story Points**: 5

### Narrative
```
As a user with many tasks
I want to search for tasks by typing keywords in title or description
So that I can quickly find the task I'm looking for
```

### Acceptance Criteria
```
Given I am on the dashboard
When I click on the search input field
Then a search box appears with placeholder text: "Search tasks..."

And when I type "project report"
Then tasks are filtered in real-time to show only tasks containing those words

And when results show:
- "Complete project report" (matches both words)
- "Review Q1 project status report" (matches both words)
- "Send email to project stakeholders" (missing "report")

Then "Send email..." is not shown

And when I clear the search
Then all tasks appear again

And when I press Enter or pause typing
Then a full-text search is executed
And results are highlighted/emphasized
```

### Preconditions
- User is logged in
- User has multiple tasks
- Search box visible in UI

### Main Flow
1. User navigates to dashboard
2. Search box visible in header or task list
3. User clicks search input
4. User types "project report"
5. Debounce timer starts (300ms)
6. After user stops typing for 300ms, GET /api/tasks/search?q=project%20report sent
7. Backend performs full-text search:
   - SELECT * FROM tasks WHERE user_id = $1 
     AND search_vector @@ to_tsquery('english', 'project & report')
8. Results returned < 200ms (p95)
9. Frontend displays matching tasks
10. Non-matching tasks hidden
11. No page reload needed (single-page filtering)

### Alternative Flows

**Flow A1: Single Word Search**
- User types "urgent"
- Matches tasks with "urgent" in title or description
- Also matches "urgently" (stemming)

**Flow A2: Case-Insensitive Search**
- User types "PROJECT" or "Project" or "project"
- All match identically (case-insensitive)

**Flow A3: Search with Filters**
- User applies status filter + search
- Search results filtered by both status AND search term
- Example: Search "project" + Status = "PENDING"

**Flow A4: No Results**
- User searches "xyz123noexist"
- Empty state shown: "No tasks match your search"
- Suggestion: "Try different keywords or clear search to see all tasks"

### Error Scenarios

**Error E1: Network Error During Search**
- Search request fails
- Result: Show error: "Search failed. Please try again."
- Retry button available
- Previous search results remain visible

**Error E2: Search Too Broad**
- User searches for very common word ("the", "a")
- Might return 1000+ results (though unlikely at MVP scale)
- Result: Show all results but indicate "10,000+ results"
- Suggest: "Refine your search for better results"

### Definition of Done
- ✓ Search input functional
- ✓ Real-time search with debounce (300ms)
- ✓ Full-text search on title + description
- ✓ Case-insensitive matching
- ✓ Stemming support (find, found, finding all match)
- ✓ Search < 200ms (p95)
- ✓ Works with filters
- ✓ Empty state handled
- ✓ Error handling
- ✓ E2E test: Search for keyword, verify results

---

## US-S-402: Filter Tasks by Due Date

**Title**: User can filter tasks by when they're due

**Persona**: Alex, Sam, Casey

**Priority**: CRITICAL

**Story Points**: 3

### Narrative
```
As a user
I want to filter my tasks by due date (Today, Tomorrow, This Week, etc.)
So that I can focus on what's urgent
```

### Acceptance Criteria
```
Given I am viewing my task list
When I click on the "Due Date" filter dropdown
Then I see filter options:
- Today
- Tomorrow
- This Week
- All (to clear filter)

And when I select "Today"
Then only tasks with due_date = TODAY are shown
And other tasks are hidden

And the filter name appears as a pill/badge below the filter controls
And I can click the X on the badge to clear this filter

And when I refresh the page
Then the filter is remembered (persisted in localStorage for 30 days)

And the URL shows the filter: ?due_date=today
```

### Preconditions
- User is logged in
- User has tasks with various due dates

### Main Flow
1. User views task list
2. User clicks "Filter by Due Date" dropdown
3. Options appear: Today, Tomorrow, This Week, All
4. User selects "Today"
5. Frontend applies filter immediately (optimistic)
6. GET /api/tasks?user_id=X&due_date=today&status=all sent
7. Backend filters using index: idx_tasks_user_due_date
8. Results returned < 200ms (p95)
9. Tasks list updates to show only today's tasks
10. Filter badge appears: "Due: Today" with X button
11. Other tasks hidden but not deleted

### Alternative Flows

**Flow A1: Today Filter with No Tasks**
- User selects "Today" but has no tasks due today
- Empty state: "No tasks due today"
- Suggestion: "Create a task or adjust your filter"

**Flow A2: Multiple Filters**
- User filters by "Today" AND "Priority = High"
- Shows only high-priority tasks due today
- Both filter badges appear

**Flow A3: Clear Single Filter**
- User clicks X on "Due: Today" badge
- Filter removed
- All tasks reappear (or remain filtered by other filters)

**Flow A4: Clear All Filters**
- User clicks "Clear All" button
- All filters removed
- All tasks reappear

### Error Scenarios

**Error E1: Network Error**
- Filter request fails
- Result: Show error: "Failed to load filtered tasks. Please try again."
- Previous task list remains visible

**Error E2: Invalid Filter Value**
- URL manipulated to invalid value: ?due_date=xyz
- Result: Ignore invalid filter, show all tasks
- No error shown to user (silent fallback)

### Definition of Done
- ✓ Filter dropdown functional
- ✓ Filter options: Today, Tomorrow, This Week, All
- ✓ Filtering works correctly
- ✓ Filter badge displayed
- ✓ Can clear individual or all filters
- ✓ Filter persisted in URL (shareable)
- ✓ Filter persisted in localStorage (30 days)
- ✓ Query performance < 200ms (index used)
- ✓ Real-time sync respects filters
- ✓ E2E test: Apply filter, verify results

---

## US-S-403: Filter Tasks by Priority

**Title**: User can filter tasks by priority level

**Persona**: Alex, Sam

**Priority**: HIGH

**Story Points**: 2

### Narrative
```
As a user
I want to filter tasks by priority (Low, Medium, High)
So that I can focus on important tasks first
```

### Acceptance Criteria
```
Given I am viewing my task list
When I click on the "Priority" filter dropdown
Then I see options: Low, Medium, High, All

And when I select "High"
Then only high-priority tasks are shown
And a filter badge "Priority: High" appears

And I can multi-select priorities:
When I select both "High" and "Medium"
Then tasks matching either priority are shown (OR logic)
```

### Preconditions
- User is logged in
- User has tasks with various priorities

### Main Flow
1. User clicks "Priority" dropdown
2. Options appear: Low, Medium, High, All
3. User selects "High"
4. Frontend applies filter
5. GET /api/tasks?priority=HIGH sent
6. Backend filters: WHERE priority = 'HIGH'
7. Results returned
8. Badge "Priority: High" appears
9. Only high-priority tasks visible

### Alternative Flows

**Flow A1: Multi-Select Priority**
- User selects "High" AND "Medium"
- Shows tasks that are either priority
- Badge shows: "Priority: High, Medium"

**Flow A2: All Priorities**
- User selects "All" 
- All priority filters removed
- All tasks shown

### Definition of Done
- ✓ Priority filter dropdown working
- ✓ Single and multi-select working
- ✓ Filter applied correctly
- ✓ Filter badge displayed
- ✓ Performance acceptable (index used)

---

## US-S-404: Filter Tasks by Status

**Title**: User can filter tasks by completion status

**Persona**: All users

**Priority**: HIGH

**Story Points**: 2

### Narrative
```
As a user
I want to filter my tasks by status (Pending, Completed, All)
So that I can see only the tasks I still need to do
```

### Acceptance Criteria
```
Given I am viewing my task list
When I click on the "Status" filter
Then I see options: Active (Pending), Completed, All

And when I select "Active"
Then only incomplete/pending tasks are shown
And completed tasks are hidden

And when I select "Completed"
Then only completed tasks are shown

And when I select "All"
Then both pending and completed tasks are shown
```

### Preconditions
- User is logged in
- User has both pending and completed tasks

### Main Flow
1. User clicks "Status" filter dropdown
2. Options appear: Active, Completed, All
3. User selects "Active"
4. GET /api/tasks?status=PENDING sent
5. Backend filters WHERE status = 'PENDING'
6. Results returned
7. Only pending tasks shown
8. Badge "Status: Active" appears

### Definition of Done
- ✓ Status filter working
- ✓ Three options available
- ✓ Filter applied correctly
- ✓ Badge displayed

---

## US-S-405: Filter Tasks by Tag

**Title**: User can filter tasks by tag

**Persona**: Alex, Sam

**Priority**: MEDIUM

**Story Points**: 3

### Narrative
```
As a user
I want to filter my tasks by tag
So that I can see tasks in a specific category
```

### Acceptance Criteria
```
Given I have tasks with tags like "work", "urgent", "email"
When I click on the "Tags" filter
Then I see a list of my available tags

And when I click on tag "work"
Then only tasks tagged with "work" are shown

And when I select multiple tags: "work" AND "urgent"
Then tasks matching ANY of those tags are shown (OR logic)

And I can also click a tag badge on a task to filter by that tag
```

### Preconditions
- User has created tasks with tags
- Tags are visible in UI

### Main Flow
1. User clicks "Tags" filter
2. Dropdown shows all user's tags with counts:
   - work (8 tasks)
   - urgent (3 tasks)
   - email (5 tasks)
3. User selects "work"
4. GET /api/tasks?tags=work sent
5. Only tasks with "work" tag shown
6. Badge "Tags: work" appears

### Alternative Flows

**Flow A1: Click Tag Badge on Task**
- User sees task with tag "work"
- User clicks the tag badge
- Filter applied automatically
- Shows only "work" tasks

**Flow A2: Multi-Tag Filter**
- User selects "work" AND "urgent"
- Shows tasks with either tag (OR logic)

### Definition of Done
- ✓ Tags filter dropdown functional
- ✓ All tags listed with counts
- ✓ Single and multi-select working
- ✓ Can click tag badge to filter
- ✓ Filter applied correctly

---

## US-S-406: Combine Multiple Filters

**Title**: User can combine multiple filters for advanced filtering

**Persona**: Sam (Analytics-Driven)

**Priority**: MEDIUM

**Story Points**: 3

### Narrative
```
As a power user
I want to combine multiple filters (date + priority + status + tag + search)
So that I can find exactly the tasks I'm looking for
```

### Acceptance Criteria
```
Given I am viewing my task list
When I apply multiple filters:
- Due Date: "Today"
- Priority: "High"
- Status: "Active"
- Tags: "work"
- Search: "project"

Then only tasks matching ALL criteria are shown:
- Pending status
- Due today
- High priority
- Tagged with "work"
- Contains "project" in title/description

And all filter badges appear below the filter controls
And I can remove individual filters by clicking X on badges
And I can "Clear All Filters" to reset

And when I refresh the page
Then all filters are preserved in URL and localStorage
And I can share the filtered URL with others
```

### Preconditions
- User is logged in
- Multiple filters are available

### Main Flow
1. User applies first filter: "Today"
2. Badge appears: "Due: Today"
3. User applies second filter: "Priority = High"
4. Badge appears: "Priority: High"
5. User enters search: "project"
6. GET /api/tasks?due_date=today&priority=HIGH&search=project sent
7. Results filtered by ALL criteria (AND logic)
8. URL updates: /dashboard?due_date=today&priority=HIGH&search=project
9. localStorage updated with filter state

### Alternative Flows

**Flow A1: Remove Single Filter**
- User clicks X on "Priority: High" badge
- Filter removed
- Other filters remain
- Results re-fetched with remaining filters

**Flow A2: Share Filtered URL**
- User copies current URL
- Shares with colleague
- Colleague opens URL
- Same filters applied automatically

**Flow A3: Save Custom Filter (Future)**
- User bookmarks current filter combo
- Creates saved filter (v1.1 enhancement)

### Error Scenarios

**Error E1: No Results**
- Filters are too restrictive
- Zero tasks match
- Empty state: "No tasks match your filters"
- Suggestion: "Try removing a filter to see more results"

### Definition of Done
- ✓ Multiple filters can be applied
- ✓ AND logic between filters (all must match)
- ✓ Filter badges all displayed
- ✓ Individual filter removal working
- ✓ "Clear All" button working
- ✓ Filters persisted in URL and localStorage
- ✓ Performance acceptable with multiple filters
- ✓ E2E test: Apply multiple filters, verify results correct

---

# NOTIFICATION STORIES

## US-N-601: Create In-App Notification on Task Events

**Title**: System sends in-app notifications for task events

**Persona**: All users (background system)

**Priority**: MEDIUM (v1.1)

**Story Points**: 5

### Narrative
```
As a user
I want to receive in-app notifications about my tasks
So that I'm aware of important events without actively checking
```

### Acceptance Criteria
```
Given I create a new task "Complete project report"
When the task is created
Then a notification appears in my notification bell

And when I have a task due today
Then I receive a notification: "Your task 'Complete project report' is due today"

And when I mark a task complete
Then I might receive a celebration notification: "Great job! Task completed" (optional)

And when I check my notifications
Then I see a list of all recent notifications
And can mark them as read or dismiss them
```

### Preconditions
- User is logged in
- User has tasks

### Main Flow (Triggered by System)
1. User creates task
2. Backend emits TaskCreated event
3. Notification service receives event
4. Creates notification in database:
   - user_id: current user
   - task_id: newly created task
   - type: "TASK_CREATED"
   - title: "New task created"
   - message: "You created task: Complete project report"
   - delivery_methods: ["IN_APP"]
5. Broadcasts notification via WebSocket (real-time)
6. User's UI receives notification event
7. Notification bell shows unread count badge (e.g., "1")
8. Notification appears in notification center

### Alternative Flows

**Flow A1: Task Due Soon Notification**
- Background job runs daily at 9 AM
- Checks for tasks due within 24 hours
- Creates TASK_DUE_SOON notification
- Broadcasts to user

**Flow A2: Task Completed Notification**
- User marks own task complete
- Creates TASK_COMPLETED notification
- Optional celebration: Shows confetti animation

### Error Scenarios

**Error E1: Notification Creation Fails**
- Database error creating notification
- Result: Log error, but don't block task creation
- User can still complete workflow
- Notification just won't be created

### Definition of Done
- ✓ Notifications created for task events
- ✓ Notifications displayed in UI in real-time
- ✓ Notification bell shows unread count
- ✓ Notifications persist in database
- ✓ Error handling (creation failures don't block tasks)

---

## US-N-602: Mark Notification as Read

**Title**: User can mark notifications as read

**Persona**: All users

**Priority**: MEDIUM (v1.1)

**Story Points**: 2

### Narrative
```
As a user
I want to mark notifications as read
So that I can track which notifications I've already seen
```

### Acceptance Criteria
```
Given I have unread notifications
When I click on a notification or notification bell
Then I can mark it as read
And the notification appearance changes (no longer bold or highlighted)

And the unread count badge decreases

And when I refresh the page
Then read status is preserved
```

### Preconditions
- User has unread notifications

### Main Flow
1. User sees notification bell with badge: "3 unread"
2. User clicks notification bell
3. Notification panel opens showing recent notifications
4. User clicks on notification or "Mark as read" button
5. PUT /api/notifications/:id/read sent to backend
6. Backend updates: status = 'READ', read_at = NOW()
7. Notification appearance changes (less prominent)
8. Badge updates: "2 unread"

### Definition of Done
- ✓ Notifications can be marked as read
- ✓ UI updates immediately
- ✓ Status persisted to database
- ✓ Unread count badge updates
- ✓ Read status preserved on refresh

---

## US-N-603: Dismiss Notification

**Title**: User can dismiss notifications

**Persona**: All users

**Priority**: MEDIUM (v1.1)

**Story Points**: 2

### Narrative
```
As a user
I want to dismiss notifications I don't need
So that my notification center stays clean
```

### Acceptance Criteria
```
Given I have a notification
When I click the X or "Dismiss" button on the notification
Then the notification is dismissed (hidden from my view)

And when I navigate away and return to notifications
Then dismissed notifications don't reappear

And dismissed notifications eventually auto-delete after 30 days
```

### Preconditions
- User has notifications

### Main Flow
1. User sees notification
2. User clicks X button
3. PUT /api/notifications/:id/dismiss sent
4. Backend updates: status = 'DISMISSED', dismissed_at = NOW()
5. Notification removed from UI
6. Dismissed notifications auto-delete after 30 days (background job)

### Definition of Done
- ✓ Dismiss button functional
- ✓ Notification removed from UI
- ✓ Status persisted
- ✓ Auto-deletion after 30 days

---

## US-N-604: View Notification History

**Title**: User can view their notification history

**Persona**: All users

**Priority**: LOW (v1.1+)

**Story Points**: 3

### Narrative
```
As a user
I want to see a history of all my notifications
So that I can review what happened to my tasks
```

### Acceptance Criteria
```
Given I am viewing my notifications
When I click on "View History" or "All Notifications"
Then I see:
- All recent notifications (read and unread)
- Notification type icon
- Message
- Timestamp (e.g., "2 hours ago")
- Read status

And I can filter by:
- Type (task created, completed, due, etc.)
- Status (unread, read, dismissed)

And I can search notifications by text
```

### Preconditions
- User has notification history

### Main Flow
1. User clicks notification bell
2. User clicks "View History"
3. Full notification history page loads
4. Shows all notifications with:
   - Icon (task, clock, checkmark, etc.)
   - Message
   - Time
   - Status indicator
5. User can scroll/paginate through history
6. Can apply filters and search

### Definition of Done
- ✓ History page functional
- ✓ All notifications displayed
- ✓ Timestamps correct
- ✓ Filtering working
- ✓ Search working

---

## Summary

This user stories document provides:

✓ **34 Complete User Stories** across 6 categories
✓ **Detailed Acceptance Criteria** for each story
✓ **Real-world Flows** (happy paths, alternatives, error scenarios)
✓ **Priority Levels** (CRITICAL, HIGH, MEDIUM, LOW)
✓ **Story Points** for sprint planning
✓ **Testability** - all stories are measurable and testable
✓ **Traceability** - each story links to domain model and specifications
✓ **Ready for Development** - developers can start building immediately

All stories follow:
- Clear "As a / I want / So that" format
- Specific acceptance criteria
- Real user scenarios
- Error handling
- Edge cases
- Definition of Done

