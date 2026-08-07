# Phase 9 - End-to-End Test Plan

**Date:** 2026-08-07  
**Phase:** 9  
**Type:** E2E Validation & Integration Testing  
**Status:** Planning Complete

---

## Test Scope

### 1. Authentication Flow

**Test Cases:**
- [ ] User login redirects to dashboard
- [ ] Unauthenticated user cannot access protected routes
- [ ] Auth guard validates JWT token
- [ ] Expired tokens are rejected
- [ ] Invalid tokens are rejected
- [ ] User can logout and re-login

**Coverage:** Auth guard, JWT validation, session management

---

### 2. Project Management

**Create Project:**
- [ ] User can create new project
- [ ] Project name is required
- [ ] Project color is optional
- [ ] Project description is optional
- [ ] Duplicate project names rejected (per user)
- [ ] Created project appears in list

**Read Project:**
- [ ] User can view project list
- [ ] User can view single project details
- [ ] User cannot view other user's projects
- [ ] Project statistics display correctly
- [ ] Deleted projects not shown

**Update Project:**
- [ ] User can update project name
- [ ] User can update project description
- [ ] User can update project color
- [ ] Cannot rename to existing project name
- [ ] Cannot update other user's project

**Delete Project:**
- [ ] User can delete project
- [ ] Deleted project is soft-deleted
- [ ] Tasks remain with projectId
- [ ] Deleted project not shown in list
- [ ] Cannot delete other user's project

**Coverage:** All CRUD operations, validation, soft delete

---

### 3. Task Management

**Create Task:**
- [ ] User can create task without project
- [ ] User can create task with project
- [ ] Task title is required
- [ ] Task description is optional
- [ ] Priority defaults to MEDIUM
- [ ] Due date is optional
- [ ] Tags are optional
- [ ] Created task appears in list

**Read Task:**
- [ ] User can view task list
- [ ] User can view single task
- [ ] User cannot view other user's tasks
- [ ] Task details display correctly
- [ ] Deleted tasks not shown

**Update Task:**
- [ ] User can update task title
- [ ] User can update task description
- [ ] User can update task priority
- [ ] User can update task due date
- [ ] User can update task tags
- [ ] User can change task project
- [ ] Cannot update other user's task

**Complete Task:**
- [ ] User can mark task as complete
- [ ] Completed task status changes
- [ ] Completed timestamp set
- [ ] Project statistics update

**Delete Task:**
- [ ] User can delete task
- [ ] Task is soft-deleted
- [ ] Deleted task not shown
- [ ] Cannot delete other user's task

**Coverage:** All CRUD operations, status transitions, validation

---

### 4. Project-Task Relationship

**Task-Project Association:**
- [ ] Task can belong to a project
- [ ] Task can be unassigned (projectId = null)
- [ ] Task can be reassigned to different project
- [ ] Project statistics reflect task changes
- [ ] Orphaned tasks visible independently

**Project Details:**
- [ ] Project detail page shows only its tasks
- [ ] Project statistics show correct counts
- [ ] Progress bar updates correctly
- [ ] Task list filters by project

**Task Creation from Project:**
- [ ] Can create task from project detail page
- [ ] Created task is assigned to project
- [ ] Task appears in project's task list

**Coverage:** Relationship management, statistics accuracy

---

### 5. Search Functionality

**Advanced Search:**
- [ ] Can search tasks by title
- [ ] Can search tasks by description
- [ ] Can filter by priority
- [ ] Can filter by status
- [ ] Can filter by project
- [ ] Can filter by date range
- [ ] Search results are accurate
- [ ] Only user's tasks returned

**Coverage:** Search engine, filtering, result accuracy

---

### 6. Filters & Sorting

**Task Filters:**
- [ ] Filter by PENDING status
- [ ] Filter by COMPLETED status
- [ ] Filter by HIGH priority
- [ ] Filter by MEDIUM priority
- [ ] Filter by LOW priority
- [ ] Combined filters work
- [ ] Filters don't affect other users

**Project Filters:**
- [ ] Filter by ACTIVE status
- [ ] Filter by ARCHIVED status
- [ ] Show/hide archived projects

**Sorting:**
- [ ] Sort by creation date
- [ ] Sort by due date
- [ ] Sort by priority

**Coverage:** Filter logic, sorting, combinations

---

### 7. Notifications

**Notification Creation:**
- [ ] Task overdue notifications created
- [ ] Task due soon notifications created
- [ ] Task completed notifications created
- [ ] Project archived notifications created

**Notification Management:**
- [ ] Unread notifications marked
- [ ] Notifications can be read
- [ ] Unread count accurate
- [ ] Notifications cleared when appropriate

**Coverage:** Notification system, accuracy, management

---

### 8. Ownership Validation

**User Isolation:**
- [ ] User A cannot see User B's projects
- [ ] User A cannot see User B's tasks
- [ ] User A cannot edit User B's project
- [ ] User A cannot edit User B's task
- [ ] User A cannot delete User B's project
- [ ] User A cannot delete User B's task
- [ ] User A cannot assign User B's task to User A's project

**Project Ownership:**
- [ ] Can only assign task to own projects
- [ ] BadRequestException on invalid project
- [ ] Cannot access other user's projects for assignment

**Coverage:** Multi-tenancy, data isolation, security

---

### 9. Soft Delete Behavior

**Project Soft Delete:**
- [ ] Project status changes to ARCHIVED
- [ ] archivedAt timestamp set
- [ ] Soft-deleted project not in active list
- [ ] Tasks remain with projectId
- [ ] Can query archived projects if needed

**Task Soft Delete:**
- [ ] Task deletedAt timestamp set
- [ ] Soft-deleted task not in active list
- [ ] Can query deleted tasks if needed

**Recovery:**
- [ ] Can theoretically restore soft-deleted items
- [ ] Historical data preserved

**Coverage:** Soft delete mechanism, data integrity

---

### 10. Error Handling

**Invalid Input:**
- [ ] Empty project name rejected (400)
- [ ] Empty task title rejected (400)
- [ ] Invalid priority rejected (400)
- [ ] Invalid date format rejected (400)

**Not Found:**
- [ ] Accessing non-existent project returns 404
- [ ] Accessing non-existent task returns 404
- [ ] Accessing deleted resource returns 404

**Conflicts:**
- [ ] Duplicate project name rejected (409)
- [ ] Invalid projectId rejected (400)

**Unauthorized:**
- [ ] Missing auth token returns 401
- [ ] Invalid token returns 401
- [ ] Accessing other user's resource returns 403

**Server Errors:**
- [ ] Database errors handled gracefully
- [ ] Invalid operations fail with appropriate message

**Coverage:** All error scenarios, status codes, messages

---

## Test Execution Strategy

### Manual Testing Path

**Session 1: Authentication & Projects**
```
1. Login
   ✓ Redirect to dashboard
   ✓ User data displayed

2. Create Project
   ✓ Project form works
   ✓ Project created and listed

3. View Project Detail
   ✓ Project details load
   ✓ Statistics displayed

4. Edit Project
   ✓ Update form works
   ✓ Changes saved

5. Delete Project
   ✓ Soft delete works
   ✓ Project archived
```

**Session 2: Tasks**
```
1. Create Task (no project)
   ✓ Form works
   ✓ Task created

2. Create Task (with project)
   ✓ Project selector visible
   ✓ Task created with project

3. View Task Detail
   ✓ Task details load
   ✓ Project link shown

4. Update Task
   ✓ Change project
   ✓ Change status
   ✓ Complete task

5. Delete Task
   ✓ Soft delete works
```

**Session 3: Project-Task Relationship**
```
1. Project Detail
   ✓ Only project's tasks shown
   ✓ Statistics correct

2. Task Creation from Project
   ✓ Auto-assign project
   ✓ Task in project's list

3. Reassign Task
   ✓ Change project
   ✓ Statistics update
```

**Session 4: Search & Filters**
```
1. Search Tasks
   ✓ By title
   ✓ By project
   ✓ By status

2. Apply Filters
   ✓ By priority
   ✓ By status
   ✓ Combined
```

**Session 5: Multi-user Isolation**
```
1. Switch Users
   ✓ Data isolated
   ✓ No cross-user access

2. Permission Tests
   ✓ Cannot access other user's project
   ✓ Cannot assign to other user's project
```

---

## Automated Test Coverage

### Unit Tests (Existing)
- ✅ ProjectService: 13 tests
- ✅ TaskService: 14 tests
- ✅ NotificationService: Tests passing

### Integration Tests (New)
```
ProjectController:
  - getProjectTasks endpoint
  - getProjectStats endpoint

TaskController:
  - createTask with validation
  - updateTask with validation

Authorization:
  - User isolation
  - Ownership checks
```

### E2E Tests (New)
```
Authentication:
  - Login flow
  - Token validation

Project Workflow:
  - Create → Read → Update → Delete

Task Workflow:
  - Create → Read → Update → Delete

Relationships:
  - Task-project assignment
  - Statistics accuracy

Search & Filter:
  - Search results
  - Filter combinations

Soft Delete:
  - Archive behavior
  - Data preservation
```

---

## Validation Metrics

### Build
- [ ] TypeScript compilation: 0 errors
- [ ] No warnings
- [ ] All packages build

### Tests
- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] 100% critical path coverage

### Functionality
- [ ] All 10 areas validated
- [ ] No regressions found
- [ ] Error handling correct
- [ ] User isolation verified

### Performance
- [ ] Pages load quickly
- [ ] Searches responsive
- [ ] No memory leaks
- [ ] Database queries efficient

---

## Bug Discovery & Fix Process

### If Bugs Found:
1. Document bug
2. Create minimal fix (no refactoring)
3. Run pnpm build
4. Run pnpm test
5. Verify fix doesn't break other features
6. Document in PHASE_09_SUMMARY.md

### If No Bugs Found:
- Document all validations passed
- Generate final summary
- Mark phase complete

---

## Validation Sign-Off

**Successful Phase 9:**
- ✅ All 10 areas validated
- ✅ Build passes
- ✅ Tests pass
- ✅ No critical bugs
- ✅ Documentation complete

---

**Status:** Test Plan Complete - Ready for Execution  
**Next:** Execute validation scenarios
