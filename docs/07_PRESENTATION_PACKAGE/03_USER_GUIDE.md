# INI Personal To-Do Manager
## User Guide

Welcome! This guide helps you get started with your task management journey.

**Version**: 1.0  
**Last Updated**: July 2026

---

## 1. Logging In

### First Time Setup

**Step 1: Navigate to the app**
- Open your web browser
- Go to `https://tasks.example.com` (or your deployment URL)

**Step 2: Choose your login method**

You'll see two options:
- **Sign in with Google** — Uses your Google account
- **Sign in with GitHub** — Uses your GitHub account

**Step 3: Approve permissions**

Click your preferred method and approve access to your profile (email, name, avatar). We only use this to identify you—nothing else.

**Step 4: You're logged in!**

You'll be redirected to your dashboard. Your account is ready to use.

### Logging In Again

If you close the browser or your session expires:
1. Visit the login page
2. Click your login method
3. You'll be recognized and logged in instantly (no approval needed)

### Logging Out

**From the dashboard**:
1. Click your profile picture (top right corner)
2. Click **"Logout"**
3. You'll be signed out

**What happens**:
- Your session is destroyed
- Your devices will need to log in again
- All your tasks remain saved (we never delete your data)

---

## 2. Creating Projects

### Why Projects?

Projects are **optional** containers that help organize related tasks. Think of them as folders:
- **Example projects**: "House Renovation", "Q3 Work Goals", "Personal Finance"
- **No projects**: Some users prefer one flat list—totally fine!

### Creating Your First Project

**Step 1: Navigate to Projects**
- From dashboard, click **Projects** in the left sidebar
- Or click **+ New Project** button

**Step 2: Fill in project details**

A form appears with:
- **Project Name** (required): "Website Redesign", "Vacation Planning", etc.
- **Description** (optional): Add context—"Q3 initiative for better UX"

**Step 3: Create**

Click **Create Project** button. Your new project appears in the sidebar.

### Managing Projects

**View project tasks**:
- Click project name in sidebar
- All tasks in that project appear
- Task count shown next to project name

**Rename project**:
1. Click **⋮** (three dots) next to project name
2. Select **Edit**
3. Change name and save

**Delete project**:
1. Click **⋮** next to project name
2. Select **Delete**
3. Confirm

**Note**: Tasks aren't deleted—they become unassigned. You can reassign them to another project later.

### Project Best Practices

**Do**:
- Create projects for long-term initiatives
- Use clear, descriptive names
- Keep project count < 10 (not too overwhelming)

**Don't**:
- Create projects for single tasks
- Name projects vaguely ("Stuff", "Random")
- Nest projects (not supported in v1)

---

## 3. Creating Tasks

### Quick Task Creation

**The simplest way**:

1. Click on the **task input field** at the top of your task list
2. Type your task: "Buy milk"
3. Press **Enter**
4. Done! Task appears in your list instantly

### Full Task Details

For more control, click **+ New Task** to open the task form:

**Required**:
- **Title** (3-200 characters): What do you need to do?

**Optional**:
- **Description**: Add more details, context, or notes
- **Priority**: LOW, MEDIUM (default), HIGH
- **Due Date**: When is this due? (date picker)
- **Project**: Assign to a project (dropdown)
- **Tags**: Add labels for filtering later

### Creating Tasks with Keyboard

**Fast creation for power users**:

- Press **Cmd+K** (Mac) or **Ctrl+K** (Windows/Linux)
- Quick task dialog opens
- Type title and press Enter
- No form needed!

### Examples

**Quick task**:
```
Input: "Call dentist"
Result: Task created, MEDIUM priority, no due date, no project
```

**Full task**:
```
Title: "Prepare Q3 presentation"
Description: "Slides on 2026 roadmap, include team photos"
Priority: HIGH
Due Date: July 31, 2026
Project: "Work Goals"
Tags: "presentation", "urgent"
Result: Task created with all details
```

### Best Practices

- **Be specific**: "Fix login bug" not "Fix bug"
- **One task per item**: Don't combine "Grocery shopping + Gym"
- **Title is complete thought**: "Approve expense report" not "Expense"
- **Use due dates sparingly**: Only for actually-constrained tasks

---

## 4. Updating Tasks

### Editing Task Details

**Method 1: Click the task**
1. Click any task in your list
2. Task details panel opens (right side)
3. Click the edit icon (pencil)
4. Modify any field
5. Changes save automatically

**Method 2: Inline editing**
1. Hover over a task
2. Click the field you want to edit
3. Type your change
4. Press Enter to save

### Changing Priority

**While creating**:
- Use the priority selector in the form

**After creating**:
1. Click the task
2. See priority indicator (color: 🟢 LOW, 🟡 MEDIUM, 🔴 HIGH)
3. Click to change
4. Select new priority

### Updating Due Date

1. Click the task
2. Click the due date field
3. Choose new date from calendar picker
4. Or clear date (remove deadline)

### Moving to Project

1. Click task
2. Click **Project** field
3. Select different project (or "None" to unassign)

### Adding Notes

1. Click task
2. Click **Description** field
3. Type or update notes
4. Markdown supported (bold, italic, lists)

### Adding Tags

1. Click task
2. Scroll to **Tags** section
3. Type tag name and press Enter
4. Multiple tags supported
5. Click **X** to remove tag

---

## 5. Managing Priorities

### Priority Levels

Tasks have three priority levels:

| Priority | Use When | Color |
|----------|----------|-------|
| **HIGH** | Urgent, time-sensitive, blocks others | 🔴 Red |
| **MEDIUM** | Normal, standard importance | 🟡 Yellow |
| **LOW** | Nice to have, can wait | 🟢 Green |

### Working with Priorities

**View by priority**:
- Click **Filter** button
- Select **Priority: HIGH**
- See only high-priority tasks

**Sort by priority**:
- Dashboard automatically shows HIGH tasks first
- Then MEDIUM
- Then LOW

### Priority Tips

- Don't mark everything HIGH (loses meaning)
- Default new tasks to MEDIUM
- Change priority only when importance changes
- Review priorities weekly

### Example Priority Assignment

| Task | Priority | Why |
|------|----------|-----|
| "Fix production error" | HIGH | Users affected now |
| "Prepare presentation" | HIGH | Deadline today |
| "Review code" | MEDIUM | Needed this week |
| "Read article on React" | LOW | Nice to learn |
| "Organize bookmarks" | LOW | Can wait |

---

## 6. Using Search

### Finding Tasks Quickly

**Search box** located at top of screen.

**Search for**:
- Keyword: "budget" finds tasks with "budget" in title or description
- Partial words: "pres" finds "Presentation" and "Pressure"
- Multiple words: "client call" finds tasks containing both

### Search Examples

```
Search: "email"
Results: "Send email to Sarah", "Email mother on her birthday"

Search: "urgent"
Results: All tasks with "urgent" anywhere in title/description

Search: "Q3"
Results: "Q3 planning", "Q3 presentation", "Review Q3 goals"
```

### Search Tips

- Search is **case-insensitive** (EMAIL = email)
- Searches title and description
- Results sorted by relevance
- Recent searches saved (click search box to see history)

---

## 7. Using Filters

### Available Filters

Click **Filter** button to open filter panel:

| Filter | Options | Use |
|--------|---------|-----|
| **Status** | PENDING, COMPLETED | Show only incomplete or finished tasks |
| **Priority** | HIGH, MEDIUM, LOW | Focus on important tasks |
| **Project** | [Your projects] | Show tasks from specific project |
| **Due Date** | Today, This Week, Overdue, All | Time-based filtering |

### Filtering Examples

**"Show me everything due this week"**:
1. Click Filter
2. Select **Due Date: This Week**
3. See only week's tasks

**"Show me high-priority work tasks"**:
1. Click Filter
2. Select **Priority: HIGH**
3. Select **Project: Work Goals**
4. See only important work tasks

**"Show me overdue tasks"**:
1. Click Filter
2. Select **Due Date: Overdue**
3. See tasks past due
4. Update them or reschedule

### Combining Filters

Filters **stack together** (AND operation):

```
Filter: Project = "Personal" AND Status = "PENDING"
Result: Incomplete personal tasks only
```

### Clearing Filters

Click **Clear All** to see all your tasks again.

### Filter Tips

- Filters don't delete tasks (just hide them)
- Save common filter combinations mentally
- Use to focus on one area at a time

---

## 8. Understanding Notifications

### Real-Time Sync

Your changes instantly sync across all your devices:

**Example**:
1. You mark a task complete on your phone
2. Within 1 second, it's complete on your laptop
3. Both show a green checkmark (✓ Synced)

### Sync Indicator

Small indicator shows sync status:
- **Green checkmark** ✅ — Task synced to server
- **Animated spinner** ⏳ — Syncing in progress
- **Gray** ⚪ — Not synced yet (wait a moment)

### Lost Connection

If you lose internet:
- Tasks still work locally
- Green checkmark appears (optimistic)
- When internet returns, sync completes
- No data is lost

### Notifications (Future)

**In v1.1**:
- Email notifications for overdue tasks
- Reminders for tasks due today
- Team comments (@mentions)

---

## 9. Daily Workflows

### Morning Routine (5 minutes)

**Goal**: Plan your day

**Steps**:
1. Open dashboard
2. Filter by **Due Date: Today**
3. Review today's HIGH and MEDIUM priority tasks
4. Mentally prioritize top 3
5. Identify any blockers

**Result**: Clear understanding of day's work

### During the Day (Ongoing)

**As you complete tasks**:
1. Click checkbox to mark complete
2. Completed tasks fade out (or move to "Done" section)
3. No deletion—you keep history
4. Move to next task

**As new work arrives**:
1. Quick create task: Press Cmd+K
2. Type task
3. Continue working (add details later)

### Before End of Day (10 minutes)

**Goal**: Prepare for tomorrow

**Steps**:
1. Review today's tasks
2. Mark anything incomplete but done with
3. Create tasks for tomorrow
4. Review week's due dates
5. Adjust priorities if needed

**Result**: Tomorrow already planned

### Weekly Review (30 minutes, Friday)

**Goal**: Reflect and reorganize

**Steps**:
1. Filter by completed tasks this week
2. Count achievements (productivity boost!)
3. Review incomplete tasks:
   - Still relevant?
   - Adjust priority/due date
   - Delete if no longer needed
4. Plan next week's high-priority items
5. Archive old projects

**Result**: Fresh, focused week ahead

### Project-Based Workflow

**For large projects**:
1. Create project (e.g., "Website Redesign")
2. Break into subtasks:
   - Design phase tasks
   - Development tasks
   - QA tasks
   - Launch tasks
3. Set due dates staggered
4. Assign HIGH priority to current phase
5. Review project weekly

---

## 10. Troubleshooting

### "I can't log in"

**Symptoms**: Error message on login screen

**Solutions**:
1. Check you have internet connection
2. Verify you're using correct provider (Google or GitHub)
3. Make sure cookies are enabled in your browser
4. Try different browser
5. Check if provider is down (check status page)

**Still stuck?** Contact support@example.com

### "My tasks aren't syncing across devices"

**Symptoms**: Changes on phone don't appear on laptop

**Causes & Solutions**:

| Cause | Solution |
|-------|----------|
| Internet disconnected | Reconnect to WiFi/cellular |
| Weak connection | Move closer to router |
| Browser needs refresh | Press F5 or Cmd+R |
| Session expired | Log out and log back in |

**How to check**:
1. Look for sync indicator (green checkmark)
2. If spinner, wait 5 seconds
3. If red X, check internet
4. If nothing, refresh browser

### "I accidentally deleted a task"

**Symptoms**: Task disappeared

**Recovery**:
1. Check if filtered out (click Filter → Clear All)
2. Search for task name
3. If really gone, contact support (we keep 30-day backup)

**Prevention**: Deleted tasks are marked deleted, not purged. Support can recover.

### "Search isn't finding my task"

**Symptoms**: Task exists but search doesn't find it

**Causes & Solutions**:

| Cause | Solution |
|-------|----------|
| Partial match | Search for first few letters only |
| Different wording | Try keywords from description, not title |
| Typo in search | Check spelling |
| Task is completed | Filter out completed tasks or search anyway |

### "App is slow"

**Symptoms**: Page takes >3 seconds to load

**Causes & Solutions**:

| Cause | Solution |
|-------|----------|
| Too many tasks (10k+) | Use filters to limit displayed |
| Old browser | Update to latest Chrome/Firefox/Safari |
| Weak internet | Switch to WiFi |
| Server overloaded | Wait 5 minutes and retry |

### "I keep getting logged out"

**Symptoms**: Have to log in multiple times daily

**Causes & Solutions**:

| Cause | Solution |
|-------|----------|
| Cookies disabled | Enable cookies in browser settings |
| Private browsing | Use normal browsing mode |
| Cookies cleared by extension | Check browser extensions |
| Too much inactivity | Log in again (expected after 30 days) |

### "Tasks aren't showing up"

**Symptoms**: See some tasks but not all

**Check in order**:
1. **Filter active?** Click Filter → Clear All
2. **Search active?** Click X to clear search
3. **Project filter?** Make sure correct project selected
4. **Status filter?** Check if hiding completed tasks
5. **Refresh**: F5 or Cmd+R

**After all checks**: Contact support

### "Browser showing old data"

**Symptoms**: See task that was deleted, or old task details

**Solutions**:
1. **Hard refresh**: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
2. **Clear cache**: Browser settings → Clear browsing data
3. **Close all tabs**: Close browser completely, reopen
4. **Try different browser**: Chrome vs Firefox vs Safari

### "Receiving error 500"

**Symptoms**: Red error message: "Server error (500)"

**Causes**:
- Temporary server issue
- Your request caused error

**Solutions**:
1. Refresh the page (often fixes itself)
2. Try again in 1 minute
3. Try different browser or device
4. Contact support if persists

---

## Tips & Tricks

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| **Cmd+K** / **Ctrl+K** | Quick task creation |
| **?** | Show keyboard shortcuts |
| **L** | Jump to login (if not logged in) |
| **/** | Focus search box |
| **↓** / **↑** | Navigate task list |
| **Enter** | Open selected task |
| **Escape** | Close open task |

### Power User Tips

**Bulk Complete**: Selected multiple tasks + press Enter to complete all at once

**Tag Navigation**: Click tag to filter all tasks with that tag

**Keyboard Search**: Press `/` to focus search, then type

**Dark Mode**: Click avatar → Settings → Theme → Dark

### Getting More Out of Tags

Use tags for:
- **Context**: "work", "personal", "health"
- **Energy level**: "low-energy", "deep-focus"
- **Tools**: "phone-call", "email", "meeting"
- **Urgency**: "today", "urgent", "next-week"

### Sync Tips

- Sync works in background (keep app open)
- Mobile browser kept in foreground for best sync
- Works with any internet connection
- No data lost, even if offline

### Best Practices Summary

| Category | Do | Don't |
|----------|----|----|
| **Creating** | Be specific | Combine multiple tasks |
| **Organizing** | Use projects for big goals | Create projects for single tasks |
| **Prioritizing** | Review weekly | Mark everything HIGH |
| **Searching** | Use keywords | Use full sentences |
| **Filtering** | Combine filters | Rely only on filtering |

---

## FAQ

**Q: Are my tasks private?**
A: Yes! Only you can see your tasks. Even we (the team) cannot see your tasks.

**Q: Will I lose my tasks?**
A: No. We backup daily and keep 30-day history.

**Q: Can I share tasks with teammates?**
A: Not in v1. Sharing comes in v2.0 (Q4 2026).

**Q: Can I access from my phone?**
A: Yes! Works in any web browser. Native apps coming in v2.

**Q: Is there a desktop app?**
A: No, but web app works like app (you can "install" to home screen).

**Q: Can I export my tasks?**
A: CSV export coming in v1.1. JSON export in v2.

**Q: What if I need help?**
A: Email support@example.com or see Help menu in app.

**Q: Is there an API for developers?**
A: Not yet. Third-party API planned for v2.0.

---

## Getting Help

### In-App Help

- Click **?** icon in bottom right
- Browse FAQs and tutorials
- Submit feedback

### Email Support

- **support@example.com**
- Response time: 24 hours

### Community

- Join our Slack: [link]
- Chat with other users
- Share tips and tricks

---

## What's Coming Next

**V1.1** (August 2026):
- Email reminders for overdue tasks
- Dark mode improvements
- Performance optimizations

**V2.0** (Q4 2026):
- Share projects with team
- Comments and @mentions
- Advanced analytics
- Third-party integrations (Slack, email)

---

**Thank you for using INI Personal To-Do Manager!**

We hope this guide helps you get the most out of task management. Happy organizing!

---

**Document Version**: 1.0  
**Last Updated**: July 2026  
**Questions?** support@example.com
