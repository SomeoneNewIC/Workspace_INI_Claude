# Actors and User Personas

## Primary Actors

### Actor 1: Authenticated User (Alex)
**Role**: Primary user of the Personal To-Do Manager

**Characteristics**:
- Age: 25-45
- Occupation: Professional, student, or freelancer
- Tech Savviness: Moderate to high
- Primary Goal: Capture and track daily tasks efficiently
- Pain Points:
  - Too many tools fragmented across devices
  - Difficulty prioritizing among competing tasks
  - Notifications add more noise than value
  - Context switching reduces productivity

**Needs (MVP)**:
- Create tasks quickly (< 5 seconds)
- See all tasks at a glance
- Know which tasks are due today
- Mark tasks complete with satisfaction
- Access tasks from any device in real-time

**Device Usage**:
- Primary: Desktop/laptop during work hours
- Secondary: Mobile during commute and breaks
- Tertiary: Tablet for planning sessions

**Interaction Patterns**:
- Morning: Review daily tasks (5 min)
- Throughout day: Add and complete tasks (multiple times)
- Evening: Reflect on completed work (5 min)

---

### Actor 2: New User (Jordan)
**Role**: User experiencing the application for the first time

**Characteristics**:
- Age: 20-50
- Tech Savviness: Varies (novice to expert)
- Primary Goal: Quickly understand value and start managing tasks
- Pain Points:
  - Overwhelmed by too many options
  - Unsure how to organize tasks
  - Needs reassurance about data safety

**Needs (MVP)**:
- Simple onboarding (< 2 min)
- Clear guidance on first task creation
- Obvious logout/account management
- Visible confirmation of data sync
- Help/documentation accessible

**Interaction Patterns**:
- First session: Authentication + task creation (3-5 min)
- Second session: Explore features, add more tasks (10 min)
- Ongoing: Daily task management

---

### Actor 3: Mobile User (Casey)
**Role**: User primarily accessing application on mobile devices

**Characteristics**:
- Age: 25-40
- Primary Context: On-the-go task capture and review
- Constraints: Small screen, variable network, touchscreen input
- Pain Points:
  - Desktop apps don't work on phone
  - Typing is slower on mobile
  - Need for quick interactions

**Needs (MVP)**:
- Responsive mobile interface
- Fast task creation (voice or single-tap options for future)
- Readable task list on small screens
- Minimal scrolling and navigation
- Works reliably on 4G/WiFi

**Device Usage**:
- iPhone or Android (responsive design covers)
- Portrait orientation primary
- Occasional tablet landscape for planning

**Interaction Patterns**:
- Quick captures (10-30 sec per task)
- Multiple short sessions (5-10 min each)
- Fewer bulk operations than desktop users

---

## Secondary Actors

### Actor 4: OAuth Provider (Google, GitHub)
**Role**: External authentication service

**Characteristics**:
- Provides user identity verification
- Issues OAuth tokens
- Maintains user profiles
- No direct interaction with task management features

**Responsibilities**:
- Verify user credentials securely
- Issue valid authorization tokens
- Maintain provider availability (99.9%+ SLA)
- Comply with industry security standards

---

### Actor 5: System Administrator (Future Actor)
**Role**: Infrastructure and operational management

**Characteristics** (not in MVP scope but planned):
- Manages server infrastructure
- Monitors application health
- Responds to incidents
- Manages backups and disaster recovery

**Not Included in MVP**: Admin dashboard, user management, analytics

---

## Anti-Personas (Out of Scope)

### Team Collaboration Needer
- **Why Excluded**: Requires additional features (sharing, permissions, comments)
- **Alternative**: Recommend Asana, Monday.com
- **Future**: May address in premium tier

### Enterprise User
- **Why Excluded**: Requires audit logs, SSO, advanced permissions
- **Alternative**: Recommend enterprise task managers
- **Future**: May address with enterprise product

### Power User Seeking Automation
- **Why Excluded**: Requires API, webhooks, integrations, scripting
- **Alternative**: Recommend Zapier + Todoist
- **Future**: API in v2.0

---

## User Journey Mapping

### Alex (Authenticated User) - Daily Workflow

```
6:00 AM - Wake
  └─ Open app on mobile
     └─ View 8 tasks due today
     └─ Spend 5 min reviewing priorities

9:00 AM - At Desk
  └─ Open app on desktop
     └─ See same 8 tasks + 3 new tasks added on mobile
     └─ Real-time sync confirms mobile changes
     └─ Mark 2 tasks complete

12:00 PM - Midday Check
  └─ Mobile app notification check
     └─ Add 1 new urgent task
     └─ Desktop shows new task immediately (real-time sync)

5:00 PM - EOD Review
  └─ Desktop view
     └─ Mark 4 more tasks complete
     └─ Add tomorrow's tasks
     └─ View completion rate (6/10 = 60%)

9:00 PM - Evening Reflection
  └─ Mobile app review
     └─ See completed tasks
     └─ Plan tomorrow (5 min)
```

### Jordan (New User) - First Hour

```
Time 0:00 - Landing
  └─ Visit app homepage
     └─ See "Sign in with Google" button
     └─ Click OAuth button

Time 0:30 - Authentication
  └─ Complete Google OAuth flow
  └─ Redirected to dashboard
  └─ Greeted with empty state: "No tasks yet"

Time 1:00 - First Task
  └─ Click "Add Task" button
     └─ Enter "Complete project report"
     └─ Set today as due date
     └─ Click save
     └─ See task appear in list
     └─ Feeling of accomplishment

Time 2:00 - Exploration
  └─ Add 2-3 more tasks
  └─ Try filtering by today
  └─ See immediate value
  └─ Close app with intention to return
```

### Casey (Mobile User) - On-the-Go Workflow

```
8:00 AM - Commute
  └─ Phone notification: "3 tasks due today"
  └─ Tap notification
  └─ Open app, review list
  └─ Mark 1 complete while waiting for train

12:00 PM - Lunch Break
  └─ Remember task: "Call dentist"
  └─ Quick tap to add task
  └─ Input takes 15 seconds
  └─ Task saved and synced

6:00 PM - After Work
  └─ Driving home
  └─ Voice note reminder: "Review Q3 goals"
  └─ Can't add now, will add on desktop tonight
```

---

## Actor Responsibilities Matrix

| Actor | Create Task | Complete Task | Filter Tasks | View Analytics | Sync | Delete Task |
|-------|:----------:|:----------:|:----------:|:----------:|:----------:|:----------:|
| Authenticated User | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| New User | ✓ | ✓ | - | - | ✓ | - |
| Mobile User | ✓ | ✓ | - | - | ✓ | - |
| OAuth Provider | - | - | - | - | - | - |

---

## Accessibility Considerations

All actors should be able to use the application with:
- Keyboard navigation (no mouse required)
- Screen reader support (ARIA labels)
- High contrast mode
- Text scaling up to 200%
- Touch targets ≥ 44x44px on mobile

---

## Assumptions about Actors

1. Users have internet connectivity (no offline support in MVP)
2. Users authenticate via OAuth (no password management)
3. Users have valid email addresses
4. Users understand basic task management concepts
5. Users have modern browsers (Chrome, Firefox, Safari, Edge within 2 versions)
6. Users want tasks visible on all devices (sync is critical)
