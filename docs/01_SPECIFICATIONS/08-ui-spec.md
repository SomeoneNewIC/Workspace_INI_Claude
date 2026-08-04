# Phase 8: UI Specification

**Version**: 1.0  
**Status**: Design Phase  
**Date**: 2026-07-23  
**Designer**: Senior Product Designer  

---

## Executive Summary

Complete UI specification for Personal To-Do Manager MVP. Covers 7 primary screens with detailed component breakdowns, user interactions, state management, and ASCII wireframes. Design principles: simplicity, clarity, accessibility, responsive across devices.

**Design Philosophy**:
- **Minimalist**: Focus on core task management (no distractions)
- **Responsive**: Mobile-first, scales to desktop
- **Dark Mode Ready**: Color palette works for both light and dark themes
- **Keyboard Accessible**: All interactions keyboard-navigable
- **Real-Time**: WebSocket notifications update UI instantly (Phase 7)

---

## Screen Overview

| Screen | Purpose | Primary Action | State |
|--------|---------|-----------------|-------|
| Login | OAuth authentication | Sign in with Google/GitHub | Public (unauthenticated) |
| Dashboard | Task management hub | Create project, view tasks | Authenticated |
| Project Sidebar | Navigation, organization | Switch projects | Authenticated |
| Task List | View tasks by project | Select, filter, search | Authenticated |
| Create Task Modal | Add new task | Fill form, submit | Authenticated |
| Edit Task Modal | Modify task details | Update form, save | Authenticated |
| Notifications Panel | Real-time alerts | View, subscribe, dismiss | Authenticated |

---

## 1. Login Screen

### Purpose

First-time authentication or returning user login. OAuth flow via Google or GitHub. Session-based, no password management.

### Components

#### Header
- **Logo/Branding**: "ToDoManager" + icon
- **Tagline**: "Organize your tasks in real-time"
- **Subtitle**: Optional: "Simple, focused task management"

#### OAuth Buttons
- **Google Button**
  - Icon: Google "G" logo
  - Text: "Continue with Google"
  - Background: White
  - Border: 1px light gray
  - Hover: Light gray background
  - Active: Darker gray background

- **GitHub Button**
  - Icon: GitHub Octocat logo
  - Text: "Continue with GitHub"
  - Background: White
  - Border: 1px light gray
  - Hover: Light gray background
  - Active: Darker gray background

#### Footer
- **Links**: Privacy Policy, Terms of Service
- **Status**: Version, build date
- **Language**: English only (Phase 1)

### User Actions

**Primary**:
1. Click "Continue with Google" → OAuth redirect to Google
2. Click "Continue with GitHub" → OAuth redirect to GitHub
3. Authenticate with OAuth provider
4. Authorize access (email, profile)
5. Return to app with session cookie
6. Redirect to Dashboard

**Secondary**:
- Click privacy/terms links → External page (new tab)
- Back button (if coming from app) → Return to dashboard

### Empty States

**On First Load**:
```
┌─────────────────────────────────────┐
│                                     │
│         🎯 ToDoManager              │
│   Organize your tasks in real-time  │
│                                     │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Continue with Google        │   │
│  └──────────────────────────────┘   │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Continue with GitHub        │   │
│  └──────────────────────────────┘   │
│                                     │
│     Privacy | Terms | Version 1.0   │
│                                     │
└─────────────────────────────────────┘
```

### Loading States

**OAuth Redirect Loading**:
```
┌─────────────────────────────────────┐
│                                     │
│         🎯 ToDoManager              │
│                                     │
│      Redirecting to Google...       │
│           ⏳ (spinner)              │
│                                     │
│        Please wait...               │
│                                     │
└─────────────────────────────────────┘
```

**Return from OAuth** (automatic):
```
┌─────────────────────────────────────┐
│                                     │
│      Setting up your account...     │
│           ⏳ (spinner)              │
│                                     │
│   Authenticating and loading data   │
│                                     │
└─────────────────────────────────────┘
```

### Validation States

**OAuth Validation** (client-side minimal):
- Buttons disabled during redirect (prevent double-click)
- Disabled text: "Signing in..."

### Error States

**OAuth Failure**:
```
┌─────────────────────────────────────┐
│                                     │
│         🎯 ToDoManager              │
│                                     │
│   ⚠️ Authentication failed          │
│   Unable to sign in with Google     │
│                                     │
│   Error: Invalid credentials        │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Try Again                   │   │
│  └──────────────────────────────┘   │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Continue with GitHub        │   │
│  └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

**Network Error**:
```
┌─────────────────────────────────────┐
│                                     │
│   ⚠️ Connection Error               │
│   Unable to connect to server       │
│                                     │
│   Please check your internet and    │
│   try again.                        │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Retry                       │   │
│  └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

---

## 2. Dashboard

### Purpose

Main authenticated hub. Shows all projects and tasks. Primary gateway to create, filter, search, and manage tasks. Real-time notifications visible.

### Layout Structure

```
┌───────────────────────────────────────────────────────┐
│  [≡]  ToDoManager  [🔔 2]  [👤 ▼]                     │
├──────────────────────┬────────────────────────────────┤
│                      │                                │
│  [My Projects]       │                                │
│  ├─ Work             │  Dashboard                     │
│  ├─ Personal         │  ┌─────────────────────────┐   │
│  ├─ Q3 Planning      │  │ [⊕ New Project]         │   │
│  └─ [⊕]             │  └─────────────────────────┘   │
│                      │                                │
│  [Archive]           │  Tasks                        │
│  [Settings]          │  ┌─────────────────────────┐   │
│  [Logout]            │  │ [🔍 Search...]         │   │
│                      │  └─────────────────────────┘   │
│                      │                                │
│                      │  Filters: [All ▼] [Status ▼]  │
│                      │  Sort: [Due Date ▼]            │
│                      │                                │
│                      │  ┌─────────────────────────┐   │
│                      │  │ ☐ Complete proposal    │   │
│                      │  │   (Work) • Due today   │   │
│                      │  └─────────────────────────┘   │
│                      │  ┌─────────────────────────┐   │
│                      │  │ ☐ Review budget        │   │
│                      │  │   (Personal) • 2 days  │   │
│                      │  └─────────────────────────┘   │
│                      │  ┌─────────────────────────┐   │
│                      │  │ ☑ Team standup         │   │
│                      │  │   (Work) • Completed   │   │
│                      │  └─────────────────────────┘   │
│                      │                                │
└──────────────────────┴────────────────────────────────┘
```

### Components

#### Top Navigation Bar
- **Hamburger Menu**: Opens/closes sidebar (mobile)
- **Logo**: ToDoManager + branding
- **Search Button**: Global search (⌘K / Ctrl+K)
- **Notification Badge**: Count of unread notifications
- **Profile Dropdown**: User avatar, settings, logout

#### Left Sidebar (Collapsible)
- **Project List**:
  - Active project highlighted
  - Icon + name per project
  - Click to switch project
  - Sorting: Custom order (drag-able)
- **Add Project Button**: [⊕] New Project (desktop)
- **Secondary Navigation**:
  - Archive (view archived projects/tasks)
  - Settings
  - Logout

#### Main Content Area
- **Header**: "Dashboard" title with filters/sort
- **Search Bar**: Full-width search input with icon
- **Filter Controls**:
  - By project: Dropdown (All Projects / specific project)
  - By status: Dropdown (All / Todo / In Progress / Done)
  - By priority: Dropdown (optional, future)
- **Sort Controls**:
  - Dropdown: Due Date, Created, Priority
  - Direction: Ascending / Descending
- **Task List**:
  - Each task as card/row
  - Click to edit
  - Checkbox to mark done/undo
  - Hover actions: Edit, Delete, Archive

#### Notifications Panel (Right or Floating)
- **Position**: Right side (desktop) or floating bottom-right (mobile)
- **Badge**: Red dot (unread), number count
- **Mini Panel**: 3-5 most recent notifications
- **Open Full**: "View All Notifications" link

### User Actions

**Project Navigation**:
1. Click project in sidebar → Filter tasks to show only that project
2. Click [⊕] New Project → Open create project modal
3. Long-press/right-click project → Context menu (rename, archive, delete)

**Task Management**:
1. Click task → Open edit modal
2. Check checkbox → Mark task complete (instant update)
3. Uncheck checkbox → Mark task incomplete
4. Click [⊕ New Task] → Open create task modal
5. Search in search bar → Real-time filter by title/description
6. Click filter dropdown → Apply filter
7. Drag task → Reorder (optional, Phase 8.1)

**Notifications**:
1. Click notification badge → Open notifications panel
2. Click notification → Scroll to corresponding task
3. Click notification settings → Subscribe/unsubscribe to categories

**Account**:
1. Click profile avatar → Show dropdown menu
2. Click Settings → Open settings page
3. Click Logout → Log out and return to login screen

### Empty States

**No Projects** (brand new user):
```
┌─────────────────────────────────────────────────────┐
│                                                     │
│                    Dashboard                        │
│                                                     │
│              No projects yet.                       │
│                                                     │
│        Create your first project to get started.    │
│                                                     │
│        ┌──────────────────────────────────┐        │
│        │  ⊕ Create First Project          │        │
│        └──────────────────────────────────┘        │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**No Tasks in Project**:
```
┌─────────────────────────────────────────────────────┐
│                                                     │
│                    Dashboard                        │
│                                                     │
│              No tasks in this project.              │
│                                                     │
│        Ready to be productive? Add a task.          │
│                                                     │
│        ┌──────────────────────────────────┐        │
│        │  ⊕ Create Task                   │        │
│        └──────────────────────────────────┘        │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Search No Results**:
```
┌─────────────────────────────────────────────────────┐
│  Search: "xyz"                                      │
│                                                     │
│         No tasks found matching "xyz"              │
│                                                     │
│         Try different keywords or clear filters.   │
│                                                     │
│         ┌──────────────────────────────────┐       │
│         │  Clear Search                    │       │
│         └──────────────────────────────────┘       │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Loading States

**Dashboard Loading** (initial page load):
```
┌─────────────────────────────────────────────────────┐
│                                                     │
│        Loading projects and tasks...                │
│              ⏳ (animated spinner)                 │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Task List Loading** (after filter/search change):
```
┌─────────────────────────────────────────────────────┐
│  Filters: [Work ▼] [Status ▼]                       │
│  ⏳ Updating task list...                           │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Notification Loading** (if WebSocket connecting):
```
┌─────────────────────────────────────────────────────┐
│  [🔔 ⏳] (connecting to notifications...)            │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Validation States

**Search Input**:
- Empty → Show placeholder "Search tasks..."
- Typing → Show clear button (X)
- > 200 characters → Truncate or show warning

**Filter Selection**:
- Active filter → Highlighted/bold
- Selection → Immediately applies (no "Apply" button)

### Error States

**Failed to Load Projects**:
```
┌─────────────────────────────────────────────────────┐
│                                                     │
│    ⚠️ Failed to load projects                      │
│    Unable to fetch your projects                   │
│                                                     │
│    ┌──────────────────────────────────┐            │
│    │  Retry                           │            │
│    └──────────────────────────────────┘            │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Task Action Failed** (delete, mark complete, etc.):
```
┌─────────────────────────────────────────────────────┐
│                                                     │
│    ⚠️ Failed to update task                        │
│    Could not mark task as complete                 │
│                                                     │
│    Error: Server error (500)                       │
│                                                     │
│    ┌──────────────────────────────────┐            │
│    │  Retry                           │            │
│    └──────────────────────────────────┘            │
│    ┌──────────────────────────────────┐            │
│    │  Dismiss                         │            │
│    └──────────────────────────────────┘            │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**Network Disconnected**:
```
┌─────────────────────────────────────────────────────┐
│  [🔴 Connection Lost] (will reconnect...)           │
│                                                     │
│  Changes will sync when you're back online.        │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 3. Project Sidebar

### Purpose

Project navigation and organization. Switch between projects, create new projects, manage archived projects. Visible on all authenticated pages.

### Components

#### Project List
- **Heading**: "My Projects"
- **Items**: One per project
  - Icon (optional, emoji or generic folder)
  - Project name
  - Task count (e.g., "5 tasks")
  - Selected state: Bold, highlight color
- **Add Button**: [⊕] New Project (at bottom)

#### Archive Section
- **Heading**: "Archive" (collapsible)
- **Items**: Archived projects (read-only)
- **Restore**: Long-press/right-click → Restore option

#### Actions Menu
- **Settings**: User settings, preferences
- **Logout**: Sign out and return to login

### User Actions

**Project Operations**:
1. Click project → Switch to project (highlights selected)
2. Hover project → Show quick actions (⋮ menu)
   - Edit project name
   - Archive project
   - Delete project
3. Click [⊕] → Create new project modal

**Archive**:
1. Click "Archive" → Expand/collapse archived projects
2. Click archived project → View archived tasks
3. Right-click archived project → Restore option

**Settings**:
1. Click Settings → Open settings page
2. Available settings:
   - Notification preferences (OVERDUE, DUE_SOON)
   - Theme (light/dark)
   - Timezone
   - Email preferences

**Logout**:
1. Click Logout → Confirmation dialog
2. Confirm → Clear session, return to login

### Empty States

**First Time (No Projects)**:
```
┌──────────────────────────────┐
│  My Projects                 │
│                              │
│  No projects yet.            │
│  Create one to get started.  │
│                              │
│  ┌─────────────────────────┐ │
│  │  ⊕ New Project          │ │
│  └─────────────────────────┘ │
│                              │
└──────────────────────────────┘
```

**Archive Empty**:
```
┌──────────────────────────────┐
│  Archive                     │
│                              │
│  No archived projects.       │
│                              │
└──────────────────────────────┘
```

### Loading States

**Projects Loading** (on initial load):
```
┌──────────────────────────────┐
│  My Projects                 │
│  ⏳ Loading projects...       │
│                              │
└──────────────────────────────┘
```

### Validation States

**Project Name Input** (when renaming):
- 1-50 characters allowed
- Real-time validation
- "Clear" button visible while typing
- Green checkmark when valid

### Error States

**Failed to Load Projects**:
```
┌──────────────────────────────┐
│  My Projects                 │
│                              │
│  ⚠️ Failed to load projects   │
│                              │
│  ┌─────────────────────────┐ │
│  │  Retry                  │ │
│  └─────────────────────────┘ │
│                              │
└──────────────────────────────┘
```

**Delete Project Failed**:
```
┌──────────────────────────────┐
│                              │
│  ⚠️ Failed to delete          │
│  Project not deleted         │
│                              │
│  ┌─────────────────────────┐ │
│  │  Retry                  │ │
│  └─────────────────────────┘ │
│                              │
└──────────────────────────────┘
```

---

## 4. Task List

### Purpose

Display all tasks in selected project with filtering, sorting, and real-time updates. Primary content area on dashboard.

### Components

#### Task Item (Card/Row View)

**Card Layout** (Desktop):
```
┌────────────────────────────────────────────────┐
│ ☐  Complete project proposal                  │
│     (Work) • Due today • Priority: High        │
│     Status: Todo                              │
│     Last updated: 2 hours ago                 │
│     [⋮ More] [Edit] [Delete]                 │
└────────────────────────────────────────────────┘
```

**List Layout** (Mobile):
```
┌──────────────────────────────┐
│ ☐ Complete proposal          │
│   Work • Today • High         │
│   [⋮]                        │
└──────────────────────────────┘
```

**Fields Per Task**:
- **Checkbox**: Mark done/incomplete (instant toggle)
- **Title**: Task name (clickable for details)
- **Project**: Badge with project name
- **Due Date**: Relative (Today, Tomorrow, 2 days, etc.)
- **Priority**: Badge (High, Medium, Low)
- **Status**: Todo, In Progress, Done (visual indicator)
- **Last Updated**: Timestamp (if editing support)
- **Actions**: Overflow menu (⋮)
  - Edit
  - Delete
  - Archive
  - Duplicate

#### Filtering Controls

**Top Filter Bar**:
```
┌──────────────────────────────────────────────┐
│ Filter: [All ▼] [Status ▼] [Priority ▼]    │
│ Sort:   [Due Date ▼] [Created ▼]           │
│ Search: [🔍 Search tasks...]               │
└──────────────────────────────────────────────┘
```

**Active Filters** (pills/tags):
```
┌──────────────────────────────────────────────┐
│ ✕ Status: In Progress  ✕ Priority: High     │
│ [Clear all]                                 │
└──────────────────────────────────────────────┘
```

#### Sorting Options

- **Due Date**: Ascending (soonest first), Descending
- **Created Date**: Newest first, Oldest first
- **Priority**: High → Low, Low → High
- **Status**: Todo first, In Progress, Done last (default)
- **Title**: Alphabetical A-Z, Z-A

### User Actions

**Task Interaction**:
1. **Check/Uncheck**: Toggle task completion
   - Instant visual update (strikethrough)
   - Real-time API call (WebSocket notification if subscribed)
   - Gray out when complete

2. **Click Task**: Open edit modal with full details

3. **Hover Task**: Show action buttons (Edit, Delete, Archive)

4. **Right-Click Task**: Context menu (Edit, Delete, Archive, Duplicate)

**Filtering**:
1. Click filter dropdown → Select option → Apply immediately
2. Click X on active filter → Remove filter
3. Click "Clear All" → Remove all filters

**Sorting**:
1. Click sort dropdown → Select field
2. Click direction toggle → Switch ascending/descending

**Search**:
1. Type in search box → Real-time filter (debounced, 300ms)
2. Clear button (X) → Clear search
3. ⌘/Ctrl+K → Focus search from anywhere

### Empty States

**No Tasks**:
```
┌─────────────────────────────────────┐
│                                     │
│        No tasks to display.         │
│                                     │
│  Create your first task to begin.   │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  ⊕ Create Task               │   │
│  └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

**No Results After Filter**:
```
┌─────────────────────────────────────┐
│  Status: In Progress  Priority: High│
│                                     │
│    No tasks match these filters.    │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Clear Filters               │   │
│  └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

**All Tasks Completed**:
```
┌─────────────────────────────────────┐
│                                     │
│         🎉 All done!                │
│                                     │
│    You've completed all tasks.      │
│    Great work! 💪                   │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Create New Task             │   │
│  └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

### Loading States

**Initial Load**:
```
┌─────────────────────────────────────┐
│  ⏳ Loading tasks...                 │
│                                     │
│  [Skeleton] Task placeholder        │
│  [Skeleton] Task placeholder        │
│  [Skeleton] Task placeholder        │
│                                     │
└─────────────────────────────────────┘
```

**Filter/Sort Applied**:
```
┌─────────────────────────────────────┐
│  Filter: In Progress  ⏳ Applying... │
│                                     │
│  (Previous results shown, faded)    │
│                                     │
└─────────────────────────────────────┘
```

**Real-Time Update** (from WebSocket):
```
┌─────────────────────────────────────┐
│                                     │
│  ✓ Task updated (New notification)  │
│    swipes away after 3 seconds      │
│                                     │
└─────────────────────────────────────┘
```

### Validation States

**Search Input**:
- Placeholder: "Search tasks by title..."
- On focus: Show hint "Type to search"
- While typing: Show count "3 results"
- Debounced: 300ms before filtering

**Filter Selection**:
- Currently selected: Highlighted/bold
- Hover: Different color (interactive state)

### Error States

**Failed to Load Tasks**:
```
┌─────────────────────────────────────┐
│                                     │
│  ⚠️ Failed to load tasks             │
│  Unable to fetch tasks from server  │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Retry                       │   │
│  └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

**Failed to Update Task** (checkbox, filter, etc.):
```
┌─────────────────────────────────────┐
│  ⚠️ Failed to update task             │
│                                     │
│  Changes not saved. Please retry.   │
│                                     │
│  ┌──────────────────────────────┐   │
│  │  Retry                       │   │
│  └──────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

---

## 5. Create Task Modal

### Purpose

Form for creating new tasks. Appears as modal overlay. Collects title, description, status, priority, due date, and project assignment.

### Layout

```
┌──────────────────────────────────────────┐
│  New Task                          [✕]   │
├──────────────────────────────────────────┤
│                                          │
│  Task Title *                            │
│  ┌────────────────────────────────────┐  │
│  │ Complete project proposal          │  │
│  └────────────────────────────────────┘  │
│  Tip: Be specific and actionable         │
│                                          │
│  Description                             │
│  ┌────────────────────────────────────┐  │
│  │ Finish Q3 planning document        │  │
│  │ and send to stakeholders for       │  │
│  │ approval by end of week            │  │
│  └────────────────────────────────────┘  │
│  Optional: Add more context              │
│                                          │
│  Project *                               │
│  ┌────────────────────────────────────┐  │
│  │ Work                           [▼]  │  │
│  └────────────────────────────────────┘  │
│                                          │
│  Status                                  │
│  ⊙ Todo  ○ In Progress  ○ Done          │
│  (Default: Todo)                        │
│                                          │
│  Priority                                │
│  ○ Low  ⊙ Medium  ○ High                │
│  (Default: Medium)                      │
│                                          │
│  Due Date                                │
│  ┌────────────────────────────────────┐  │
│  │ [📅] Fri, Jul 26, 2026        [X]  │  │
│  └────────────────────────────────────┘  │
│  Optional: Add deadline                  │
│                                          │
│                ┌──────────────────┐      │
│                │  Cancel  │  Save │      │
│                └──────────────────┘      │
│                                          │
└──────────────────────────────────────────┘
```

### Components

#### Title Field (Required)
- **Label**: "Task Title *"
- **Input**: Single-line text
- **Placeholder**: "What needs to be done?"
- **Max Length**: 255 characters
- **Character Counter**: "0/255" shown when focused
- **Validation**: Error if empty on submit
- **Autofocus**: Yes (focus on mount)

#### Description Field (Optional)
- **Label**: "Description"
- **Input**: Multi-line textarea
- **Placeholder**: "Add details, notes, or context..."
- **Max Length**: 5000 characters
- **Character Counter**: "0/5000" shown when focused
- **Rich Text** (optional, Phase 8.1): Markdown support

#### Project Dropdown (Required)
- **Label**: "Project *"
- **Options**: List of user's projects
- **Default**: Currently selected project (if on project view)
- **Placeholder**: "Select a project"
- **Searchable**: Type to filter projects

#### Status Radio Buttons (Optional, Default: Todo)
- **Label**: "Status"
- **Options**: 
  - Todo (default)
  - In Progress
  - Done
- **Display**: Radio buttons or tabs

#### Priority Radio Buttons (Optional, Default: Medium)
- **Label**: "Priority"
- **Options**:
  - Low
  - Medium (default)
  - High
- **Display**: Radio buttons
- **Colors**: Gray (Low), Blue (Medium), Red (High)

#### Due Date Picker (Optional)
- **Label**: "Due Date"
- **Input**: Date field with calendar picker
- **Format**: "Fri, Jul 26, 2026" (readable format)
- **Shortcuts**: 
  - Today
  - Tomorrow
  - Next Week
  - Next Month
- **Clear**: X button to remove date
- **Validation**: Cannot be in past (optional validation)

#### Form Actions
- **Cancel Button**: Close modal without saving
- **Save Button**: Create task
  - Disabled while submitting
  - Shows spinner on click
  - Text: "Saving..." while loading

### User Actions

**Form Entry**:
1. Click modal → Focus title input (auto)
2. Type title → Character counter updates
3. Tab → Move to next field
4. Click description → Expand/focus
5. Type description → Character counter updates
6. Click project dropdown → Show options
7. Select project → Update dropdown
8. Click status radio → Select status
9. Click priority radio → Select priority
10. Click due date → Show date picker
11. Select date → Update field

**Form Submission**:
1. Click Save → Validate required fields
2. If valid → Submit to API
3. If invalid → Show inline errors
4. On success → Close modal, task appears in list
5. On error → Show error message, keep modal open

**Form Cancellation**:
1. Click Cancel → Close modal without saving
2. Or click X → Close modal without saving
3. Unsaved changes → Show confirmation (optional)

### Empty States

**Modal First Open**:
```
All fields empty except:
- Status: Todo (default)
- Priority: Medium (default)
- Project: Current project (if applicable)
```

### Loading States

**Submitting**:
```
┌──────────────────────────────────────────┐
│  New Task                          [✕]   │
├──────────────────────────────────────────┤
│                                          │
│  Task Title *                            │
│  ┌────────────────────────────────────┐  │
│  │ Complete project proposal          │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ...other fields...                      │
│                                          │
│                ┌──────────────────┐      │
│                │ Cancel │ Saving... │    │
│                │        (spinner)   │    │
│                └──────────────────┘      │
│                                          │
└──────────────────────────────────────────┘
```

### Validation States

**Title - Empty (on blur or submit)**:
```
┌──────────────────────────────────────────┐
│  Task Title * ⚠️ Required                │
│  ┌────────────────────────────────────┐  │
│  │ ________________________           │  │
│  └────────────────────────────────────┘  │
│  Error: Please enter a task title        │
│                                          │
└──────────────────────────────────────────┘
```

**Title - Valid**:
```
┌──────────────────────────────────────────┐
│  Task Title *                       ✓    │
│  ┌────────────────────────────────────┐  │
│  │ Complete project proposal (✓)     │  │
│  └────────────────────────────────────┘  │
│  50/255 characters                       │
│                                          │
└──────────────────────────────────────────┘
```

**Project - Empty (required, on submit)**:
```
┌──────────────────────────────────────────┐
│  Project * ⚠️ Required                   │
│  ┌────────────────────────────────────┐  │
│  │ Select a project               [▼]  │  │
│  └────────────────────────────────────┘  │
│  Error: Please select a project          │
│                                          │
└──────────────────────────────────────────┘
```

### Error States

**Submit Failed - Network Error**:
```
┌──────────────────────────────────────────┐
│  ⚠️ Failed to create task                 │
│                                          │
│  Unable to connect to server.            │
│  Please check your connection and try    │
│  again.                                  │
│                                          │
│                ┌──────────────────┐      │
│                │ Retry │  Close    │     │
│                └──────────────────┘      │
│                                          │
└──────────────────────────────────────────┘
```

**Submit Failed - Validation Error**:
```
┌──────────────────────────────────────────┐
│  ⚠️ Failed to create task                 │
│                                          │
│  Task Title * ⚠️                         │
│  ┌────────────────────────────────────┐  │
│  │                                    │  │
│  └────────────────────────────────────┘  │
│  Error: Title is required                │
│                                          │
│  Project * ⚠️                            │
│  ┌────────────────────────────────────┐  │
│  │ Select a project               [▼]  │  │
│  └────────────────────────────────────┘  │
│  Error: Project is required              │
│                                          │
│                ┌──────────────────┐      │
│                │  Cancel  │  Save │      │
│                └──────────────────┘      │
│                                          │
└──────────────────────────────────────────┘
```

---

## 6. Edit Task Modal

### Purpose

Update existing task details. Similar to Create modal but with additional actions (delete, archive, duplicate).

### Layout (Differences from Create)

```
┌──────────────────────────────────────────┐
│  Edit Task                         [✕]   │
├──────────────────────────────────────────┤
│                                          │
│  Task Title *                            │
│  ┌────────────────────────────────────┐  │
│  │ Complete project proposal          │  │
│  └────────────────────────────────────┘  │
│  50/255 characters                       │
│                                          │
│  ...other fields (same as Create)...     │
│                                          │
│  Created: Jul 20, 2026, 2:30 PM         │
│  Last updated: Today, 10:15 AM          │
│                                          │
│                ┌──────────────────┐      │
│                │ Cancel │  Save    │     │
│                └──────────────────┘      │
│                                          │
│  ┌──────────────────────────────────┐    │
│  │  ⋮ More Options                  │    │
│  │  - Duplicate Task                │    │
│  │  - Archive Task                  │    │
│  │  - Delete Task (⚠️ permanent)    │    │
│  └──────────────────────────────────┘    │
│                                          │
└──────────────────────────────────────────┘
```

### Additional Components

#### Timestamps
- **Created**: "Created: Jul 20, 2026, 2:30 PM"
- **Last Updated**: "Last updated: Today, 10:15 AM"
- **Read-only**: Display only (not editable)

#### More Options Menu (⋮)
- **Duplicate Task**: Create copy with same details
- **Archive Task**: Move to archive (soft delete)
- **Delete Task**: Permanent deletion (confirmation required)
- **Share Task** (optional, Phase 8.2): Share with team

### User Actions

**Editing**:
1. Click field → Edit value
2. Change any field → Form marked as "dirty"
3. Tab → Move to next field
4. Save → Update task

**Archive**:
1. Click "Archive Task" → Confirmation modal
2. Confirm → Task moved to archive
3. Task no longer appears in main list

**Delete**:
1. Click "Delete Task" → Confirmation dialog
   ```
   ⚠️ Delete Task?
   
   Are you sure you want to delete this task?
   This action cannot be undone.
   
   [Cancel] [Delete Permanently]
   ```
2. Confirm → Task permanently deleted
3. Modal closes, task removed from list

**Duplicate**:
1. Click "Duplicate Task" → Copy created
2. Title becomes: "Copy project proposal"
3. Same details (status, priority, due date)
4. Different task ID (new task)
5. Modal shows success message

### Empty States

N/A (existing task is always present)

### Loading States

**Saving Changes**:
```
┌──────────────────────────────────────────┐
│  Edit Task                         [✕]   │
│                                          │
│  ...form fields...                       │
│                                          │
│                ┌──────────────────┐      │
│                │ Cancel │ Saving... │    │
│                │        (spinner)   │    │
│                └──────────────────┘      │
│                                          │
└──────────────────────────────────────────┘
```

**Deleting**:
```
⚠️ Deleting task...
  ⏳ (spinner)
  
Please wait...
```

### Validation States

Same as Create modal (title required, project required)

### Error States

**Failed to Save**:
```
⚠️ Failed to save task

Unable to update task. Please try again.

[Retry] [Cancel]
```

**Failed to Delete**:
```
⚠️ Failed to delete task

Unable to delete task. Please try again.

[Retry] [Close]
```

---

## 7. Notifications Panel

### Purpose

Real-time notifications from WebSocket (Phase 7). Show OVERDUE and DUE_SOON alerts. Allow subscription management and dismissal.

### Panel Layout

```
┌─────────────────────────────────┐
│  Notifications              [✕] │
├─────────────────────────────────┤
│                                 │
│  [Overdue ▼] [Due Soon ▼]      │
│  Connected ✓                    │
│                                 │
│  ┌─────────────────────────────┐│
│  │ 🔴 Complete proposal        ││
│  │    (Work) • 3 days overdue  ││
│  │    [✓ Dismiss]              ││
│  └─────────────────────────────┘│
│                                 │
│  ┌─────────────────────────────┐│
│  │ 🟡 Review budget            ││
│  │    (Personal) • 2 days away ││
│  │    [✓ Dismiss]              ││
│  └─────────────────────────────┘│
│                                 │
│  ┌─────────────────────────────┐│
│  │ 🟡 Prepare presentation     ││
│  │    (Marketing) • 3 days away││
│  │    [✓ Dismiss]              ││
│  └─────────────────────────────┘│
│                                 │
│  [View All Notifications]       │
│                                 │
└─────────────────────────────────┘
```

### Components

#### Header
- **Title**: "Notifications"
- **Close Button**: X (collapse panel on desktop, close on mobile)

#### Subscription Toggles
- **Overdue Toggle**: Show/hide overdue notifications
- **Due Soon Toggle**: Show/hide due-soon notifications
- **Connection Status**: 
  - ✓ Connected (green)
  - ⏳ Connecting (yellow)
  - ✕ Disconnected (red, with retry)

#### Notification Items
Each notification shows:
- **Icon/Badge**: Color-coded
  - 🔴 Red (Overdue)
  - 🟡 Yellow (Due Soon)
- **Task Title**: Clickable (scroll to task)
- **Project Name**: In parentheses
- **Urgency**: "X days overdue" or "X days away"
- **Dismiss**: Button to hide notification
- **Hover**: Highlight background (interactive state)

#### Footer
- **View All**: Link to full notifications page (optional, Phase 8.1)

### User Actions

**Notification Interaction**:
1. Click notification → Scroll to task in list, highlight it
2. Click "Dismiss" → Hide notification (stays dismissed for session)
3. Click task title → Open edit modal for that task

**Subscription**:
1. Click "Overdue" toggle → On/off
   - Off: No overdue notifications shown
   - On: Show overdue notifications
2. Click "Due Soon" toggle → On/off
   - Off: No due-soon notifications shown
   - On: Show due-soon notifications
3. Settings persist in server-side user preferences

**Connection**:
1. Disconnected → "Connecting..." appears
2. Auto-reconnect happens (exponential backoff, Phase 7)
3. When connected → "✓ Connected" shown
4. Manual retry (optional): Retry button

### Empty States

**No Notifications**:
```
┌─────────────────────────────────┐
│  Notifications              [✕] │
├─────────────────────────────────┤
│                                 │
│  [Overdue ▼] [Due Soon ▼]      │
│  Connected ✓                    │
│                                 │
│       No notifications          │
│                                 │
│  You're all caught up! 🎉       │
│                                 │
│  All tasks are on track.        │
│                                 │
└─────────────────────────────────┘
```

**Both Toggles Off**:
```
┌─────────────────────────────────┐
│  Notifications              [✕] │
├─────────────────────────────────┤
│                                 │
│  [Overdue ▼] [Due Soon ▼]      │
│  Connected ✓                    │
│                                 │
│  Notifications disabled         │
│                                 │
│  Toggle on to see alerts.       │
│                                 │
└─────────────────────────────────┘
```

### Loading States

**Initial Connection** (on app load):
```
┌─────────────────────────────────┐
│  Notifications              [✕] │
├─────────────────────────────────┤
│                                 │
│  ⏳ Connecting to notifications │
│                                 │
│  This may take a few seconds... │
│                                 │
└─────────────────────────────────┘
```

**Receiving Notifications** (animated):
```
┌─────────────────────────────────┐
│  Notifications              [✕] │
│                                 │
│  ✨ New notification received    │
│  [swipes away after 3s]         │
│                                 │
└─────────────────────────────────┘
```

### Validation States

**Subscription Toggle**:
- On: Highlighted, enabled
- Off: Grayed out, disabled

### Error States

**Connection Failed**:
```
┌─────────────────────────────────┐
│  Notifications              [✕] │
├─────────────────────────────────┤
│                                 │
│  [Overdue ▼] [Due Soon ▼]      │
│  ✕ Disconnected                │
│                                 │
│  Unable to connect to server    │
│                                 │
│  [Retry] [Dismiss]             │
│                                 │
└─────────────────────────────────┘
```

**Reconnecting**:
```
┌─────────────────────────────────┐
│  Notifications              [✕] │
├─────────────────────────────────┤
│                                 │
│  ⏳ Reconnecting (attempt 3)    │
│                                 │
│  Connection lost. Retrying...   │
│                                 │
└─────────────────────────────────┘
```

---

## Component Library

### Buttons

**Primary Button**:
```
┌────────────────────┐
│  Action Button     │
└────────────────────┘

States:
- Default: Solid background, white text
- Hover: Slightly darker background
- Active: Darker background, pressed shadow
- Disabled: Grayed out, cursor not-allowed
- Loading: Shows spinner, text "Loading..."
```

**Secondary Button**:
```
┌────────────────────┐
│  Secondary Button  │
└────────────────────┘

States:
- Default: Border outline, colored text
- Hover: Light background
- Active: Darker border
- Disabled: Grayed out
```

**Danger Button**:
```
┌────────────────────┐
│  Delete            │
└────────────────────┘

Color: Red/warning color
Uses: Delete operations requiring confirmation
```

### Forms

**Text Input**:
```
Label
┌────────────────────┐
│ Placeholder text   │
└────────────────────┘
Helper text or error message
```

**Textarea**:
```
Label
┌─────────────────────────┐
│                         │
│ Multi-line text here    │
│                         │
└─────────────────────────┘
Helper text or error message
Character count: 0/5000
```

**Dropdown/Select**:
```
Label
┌────────────────────────────┐
│ Selected Option        [▼] │
└────────────────────────────┘

On click, shows:
┌────────────────────────────┐
│ Option 1                   │
│ Option 2 (highlighted)     │
│ Option 3                   │
└────────────────────────────┘
```

**Date Picker**:
```
Label
┌─────────────────────────────────┐
│ [📅] Fri, Jul 26, 2026      [X] │
└─────────────────────────────────┘

On click, shows calendar:
     July 2026
Su Mo Tu We Th Fr Sa
       1  2  3  4  5
 6  7  8  9 10 11 12
13 14 15 16 17 18 19
20 21 22 23 24 25 26 ← selected
27 28 29 30 31
```

**Radio Buttons**:
```
Label
⊙ Option 1 (selected)
○ Option 2
○ Option 3
```

**Checkboxes**:
```
Label
☑ Option 1 (checked)
☐ Option 2
☐ Option 3
```

### Modals & Dialogs

**Modal**:
```
┌─────────────────────────────┐
│  Modal Title            [✕] │
├─────────────────────────────┤
│                             │
│  Content here               │
│                             │
│  [Button] [Button]          │
│                             │
└─────────────────────────────┘

Overlay (semi-transparent background)
```

**Confirmation Dialog**:
```
⚠️ Confirm Action

Are you sure? This cannot be undone.

[Cancel] [Confirm]
```

### Status Indicators

**Badge**:
```
High Priority:  [High]  (red)
Medium:         [Med]   (blue)
Low:            [Low]   (gray)

Project Badge:  [Work]
Status Badge:   [Todo]  [In Progress]  [Done]
```

**Spinner/Loading**:
```
⏳  (animated rotation)

Or

●●●  (animated dots)
```

**Icons**:
```
- 🔔 Notification bell
- 👤 Profile/user
- ✕ Close/X
- ✓ Check/confirm
- ⚠️ Warning/error
- ⋮ More options/menu
- 🔍 Search
- 📅 Calendar/date
- ⊕ Add/plus
- 🎯 Task/goal
- 📁 Project/folder
```

---

## Responsive Design

### Breakpoints

| Breakpoint | Screen Size | Device |
|-----------|-----------|--------|
| Mobile | < 640px | Phone |
| Tablet | 640px - 1024px | Tablet |
| Desktop | > 1024px | Laptop/Desktop |

### Mobile Adjustments

**Layout**:
- Single column layout
- Full-width modals
- Bottom sheet modals (optional)
- Hamburger menu for sidebar

**Sidebar**:
- Hidden by default
- Toggle via hamburger (≡)
- Slide-in from left (drawer)

**Buttons & Touch**:
- Minimum 44px × 44px (touch target)
- Larger spacing between interactive elements
- Swipe gestures (optional, Phase 8.1)

**Forms**:
- Full-width inputs
- Stack fields vertically
- Larger font (16px+) to prevent zoom on mobile

---

## Accessibility Guidelines

### WCAG 2.1 AA Compliance

**Color Contrast**:
- Text: 4.5:1 minimum for normal text
- UI Components: 3:1 minimum

**Keyboard Navigation**:
- All interactive elements focusable (Tab)
- Logical tab order
- Focus indicator visible
- Escape key closes modals

**Screen Readers**:
- Semantic HTML (buttons, links, headers)
- ARIA labels for unlabeled components
- Form labels associated with inputs
- Error messages announced

**Motion**:
- Animations respectful of `prefers-reduced-motion`
- No auto-playing video/animation

---

## Visual Design System

### Color Palette

**Primary Colors**:
- Primary Blue: #2563EB (actions, links)
- Primary Dark: #1E40AF (darker shade)

**Status Colors**:
- Success Green: #10B981 (completed, confirmed)
- Warning Yellow: #F59E0B (overdue, attention)
- Error Red: #EF4444 (delete, critical)
- Info Blue: #3B82F6 (information)

**Neutral Colors**:
- White: #FFFFFF
- Light Gray: #F3F4F6 (backgrounds)
- Medium Gray: #D1D5DB (borders)
- Dark Gray: #6B7280 (secondary text)
- Black: #111827

**Semantic Use**:
- Overdue: Red/Warning (#EF4444 or #F59E0B)
- Due Soon: Yellow (#F59E0B)
- Completed: Green (#10B981)
- In Progress: Blue (#3B82F6)

### Typography

**Font Stack** (suggested):
```
Headings: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto
Body: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto
Monospace: 'SF Mono', Monaco, 'Cascadia Code', monospace
```

**Sizes**:
- H1: 32px (page titles)
- H2: 24px (section headers)
- H3: 20px (subsection headers)
- Body: 16px (default text)
- Small: 14px (secondary text, labels)
- Tiny: 12px (helper text, timestamps)

**Weights**:
- Bold: 600/700 (headings, labels)
- Regular: 400 (body text)
- Light: 300 (secondary)

### Spacing

**Scale** (8px base):
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px

**Usage**:
- Padding: 16px (md)
- Margins: 24px (lg)
- Component spacing: 8-16px (sm-md)
- Section spacing: 32-48px (xl-2xl)

### Borders & Shadows

**Borders**:
- Thin: 1px solid #D1D5DB
- Thick: 2px solid #D1D5DB (inputs on focus)

**Shadows**:
- Subtle: 0 1px 2px rgba(0, 0, 0, 0.05)
- Card: 0 4px 6px rgba(0, 0, 0, 0.1)
- Elevated: 0 20px 25px rgba(0, 0, 0, 0.15)

---

## Implementation Notes

### Technology Stack (Recommended)

- **Framework**: React 18+ or Vue 3+
- **State Management**: Redux / Pinia / Zustand
- **UI Component Library**: Headless UI or Radix UI
- **Styling**: Tailwind CSS or styled-components
- **Icons**: React Icons or Feather Icons
- **Date Picker**: React DayPicker or Headless UI Popover
- **Modal**: Dialog API or Radix UI Dialog
- **Notifications**: WebSocket (Phase 7)

### Code Organization

```
src/
├── components/
│   ├── auth/
│   │   └── LoginScreen.tsx
│   ├── dashboard/
│   │   ├── Dashboard.tsx
│   │   ├── ProjectSidebar.tsx
│   │   ├── TaskList.tsx
│   │   └── NotificationsPanel.tsx
│   ├── modals/
│   │   ├── CreateTaskModal.tsx
│   │   ├── EditTaskModal.tsx
│   │   └── ConfirmDialog.tsx
│   └── common/
│       ├── Button.tsx
│       ├── Modal.tsx
│       ├── Form.tsx
│       └── Spinner.tsx
├── pages/
│   ├── LoginPage.tsx
│   └── DashboardPage.tsx
├── hooks/
│   ├── useTasks.ts
│   ├── useProjects.ts
│   ├── useNotifications.ts
│   └── useAuth.ts
├── services/
│   ├── api.ts
│   ├── auth.ts
│   ├── tasks.ts
│   ├── projects.ts
│   └── notifications.ts
└── types/
    ├── Task.ts
    ├── Project.ts
    ├── User.ts
    └── Notification.ts
```

### State Management Pattern

```
AuthContext
├── user (authenticated user)
├── isLoggedIn
└── setUser(), logout()

TasksContext
├── tasks []
├── selectedProject
├── filters {}
├── setTasks(), updateTask(), deleteTask()
└── setFilters()

NotificationsContext
├── notifications []
├── isConnected
├── subscriptions {}
└── updateSubscriptions()
```

---

## Testing Considerations

### Component Tests
- Unit tests for form validation
- Integration tests for modal workflows
- E2E tests for complete user flows

### Accessibility Tests
- Automated (axe, Lighthouse)
- Manual (keyboard navigation, screen reader)

### Visual Tests
- Visual regression tests (Percy, Chromatic)
- Cross-browser testing (Chrome, Firefox, Safari, Edge)

### Performance Tests
- Lighthouse scores (> 90)
- Core Web Vitals compliance
- Bundle size optimization

---

**Status**: ✅ COMPLETE - READY FOR DEVELOPMENT

**Next Step**: Begin React/Vue component implementation based on this specification.
