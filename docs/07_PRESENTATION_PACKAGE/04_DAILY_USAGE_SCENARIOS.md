# Daily Usage Scenarios
## How Real Users Work with INI Personal To-Do Manager

**Version**: 1.0  
**Focus**: Realistic workflows, value demonstration

---

## Scenario 1: Sarah - Software Engineer

### Background
- 28 years old
- Remote software engineer at mid-size tech company
- Manages 15-20 tasks across 3 projects simultaneously
- Uses multiple devices: MacBook Pro (desk), iPad (couch), iPhone (commute)

---

### Monday Morning (8:15 AM)

**Sarah's routine**: Review week priorities

**Steps**:
1. Opens app on MacBook (already logged in from session)
2. Sees dashboard with 23 incomplete tasks
3. Clicks **Filter** → **Due Date: This Week**
4. Narrows to 12 tasks
5. Clicks **Filter** → **Priority: HIGH**
6. Focuses on 4 critical tasks:
   - Finish authentication PR (due today)
   - Code review 3 pending PRs (due today)
   - Investigate production bug (due today)
   - Plan architecture for v2 (due Thursday)

**Value delivered**:
- ✅ 30 seconds to understand week's work
- ✅ High priority isolated, low-priority ignored
- ✅ Can see what colleagues depend on her

**Application support**:
- Filter UI shows combined result (THIS WEEK + HIGH)
- Dashboard instantly updated (no refresh needed)
- Color coding makes priorities visible at glance

---

### Monday 2:45 PM

**Sarah's routine**: During standup, captures new work

**During standup**:
- Tech lead mentions: "Sarah, can you review the payment API PR?"
- QA engineer asks: "When will the bug fix be ready?"

**After standup, Sarah**:
1. Presses **Cmd+K** (quick task shortcut)
2. Types: "Review payment API PR" → pressed Enter
3. Types: "Fix: Payment API throws 500 error" → pressed Enter
4. Types: "Fix: Checkout page slow on mobile" → pressed Enter

**Less than 20 seconds later**:
- All 3 tasks appear in dashboard
- All assigned to "Current Work" project
- All default to MEDIUM priority

**What Sarah didn't have to do**:
- ✗ Open browser tab and manually create each task
- ✗ Fill in forms for each task
- ✗ Manually refresh screen to see new tasks
- ✗ Email tasks to herself for later

**Application support**:
- Quick task creation (Cmd+K) designed for speed
- No friction (no required fields beyond title)
- Dashboard immediately shows new tasks
- Reduced context switching

---

### Monday 3:30 PM

**Sarah's routine**: Task context switching

**Sarah has completed authentication PR and is switching to code review**:

1. Clicks completed authentication task → marks complete
2. Task fades out (or moves to Done section)
3. Clicks "Review payment API PR"
4. Sees context in description: "Link to PR: github.com/company/api/pull/123"
5. Reads 2 developer notes from team
6. Opens PR in separate tab
7. Works through code review

**After finishing code review**:
1. Returns to app
2. Clicks task → Clicks pencil icon (edit)
3. Updates description: "Approved with minor style suggestions (left comments on PR)"
4. Marks task complete

**Value delivered**:
- ✅ Context preserved (no hunting for PR link)
- ✅ Notes help communicate with team
- ✅ Visual completion → dopamine hit → motivation
- ✅ All on one task (not scattered across tools)

---

### Monday 6:15 PM (iPhone on commute)

**Sarah's routine**: Quick check after work

**On train home**:
1. Opens app on iPhone
2. Pulls to refresh (or waits 1 second for automatic sync)
3. Sees updated task list:
   - 3 marked complete since this morning
   - 1 new task from Slack: "Attend security training (Friday)"
   - Tasks synced from laptop without any manual action

**Steps**:
1. Marks "Attend security training" as MEDIUM priority
2. Sets due date to Friday
3. Clicks **Filter** → **Due Date: Today**
4. Sees 1 remaining task: "Fix payment bug"
5. Reads context: "In production, users can't complete purchases"
6. Thinks: "I'll pair with team tomorrow on this"

**Application support**:
- ✅ Sync happened automatically (both directions)
- ✅ Changed priority on phone instantly reflected
- ✅ Could immediately assess day's progress
- ✅ Could make decision about bug (pair vs. solo)

**Zero friction**:
- ✗ Didn't need to re-authenticate
- ✗ Didn't need to manually sync
- ✗ Didn't see duplicate tasks
- ✗ No data loss from phone to laptop

---

### Tuesday 9:00 AM

**Sarah's routine**: Priorities shifted (real-world scenario)

**Morning meeting update**:
- Product lead: "Payment bug blocking 50 customers. This is now highest priority."
- Sarah updates bug task to HIGH priority
- Reschedules other work to Wednesday/Thursday

**Steps on laptop**:
1. Clicks payment bug task
2. Changes priority from MEDIUM → HIGH
3. Drags task to top of list (or system auto-sorts)
4. Right-clicks task → Change due date to "Today"
5. Notifies team in Slack: "Prioritizing payment bug today"

**Teammates' experience (using shared dashboard in v2)**:
- ✅ See Sarah's task priority change immediately
- ✅ Understand the bug is urgent
- ✅ Can coordinate to help if needed

**For current v1** (single-user):
- ✅ Clear personal prioritization done
- ✅ Can reference this list in Slack updates
- ✅ When showing screen to colleague, it reflects current reality

---

### Lesson from Sarah's Day

| Moment | Problem Solved | Without App |
|--------|---|---|
| Monday AM | Prioritize week from chaos | 15 min of email review |
| Standup | Capture new work without forgetting | 3 tasks written in notepad, probably lost |
| PR review | Remember where PR is | 5 min hunting for link |
| Evening commute | Check progress without email | Check Slack messages, uncertain |
| Priority shift | Update all stakeholders | Manual email, Slack, maybe forget |

**Sarah's verdict**: "I'd be lost without this. It's my brain on disk."

---

## Scenario 2: Marcus - Student

### Background
- 21 years old
- Computer Science student
- Juggling 4 courses + side project + part-time job
- Main device: Laptop; secondarily: phone in pocket

---

### Sunday Evening

**Marcus's routine**: Week planning

**Current semester workload**:
- Data Structures (4 assignments, 2 exams)
- Database Design (1 project, midterm)
- Web Development (3 projects ongoing)
- Elective: AI/ML (light coursework)
- Side project: Open source contribution
- Part-time: 15 hrs/week at startup

**What Marcus does**:
1. Opens app
2. Creates 4 projects:
   - "Data Structures"
   - "Database Design"
   - "Web Dev"
   - "AI/ML"
3. Lists assignments for upcoming month:
   - Due dates from syllabus
   - Priorities based on difficulty + timeline
4. Spends 45 minutes setting up all tasks

**Example: Data Structures project**:
```
Tasks:
- Read chapter 3-5 (Due: Thursday, MEDIUM)
- Watch lecture videos (Due: Thursday, MEDIUM)
- Assignment #2: Implement linked lists (Due: Sunday, HIGH)
- Start assignment #3 prep (Due: next Tuesday, LOW)
```

**Value for Marcus**:
- ✅ One place to see all deadlines
- ✅ Won't miss an assignment
- ✅ Understands workload at glance
- ✅ Can allocate study time realistically

---

### Tuesday Evening (After Data Structures lecture)

**Marcus's routine**: Task updates after class

**In class**:
1. Professor mentions: "Assignment #2 due Friday at midnight (not Sunday)"
2. Marcus adds note to task

**Back in dorm**:
1. Updates task: "Assignment #2: Implement linked lists" 
2. Changes due date from Sunday → Friday
3. Changes priority from HIGH → VERY_HIGH (internally: recognizes crunch)
4. Adds description: "Prof extended office hours Thursday 2-3pm"

**Studying for midterm**:
1. Creates subtasks conceptually (app shows all as one):
   - "Complete slides review"
   - "Do practice problems (Ch 3-5)"
   - "Attend review session Thursday"
   - "Sleep 8 hours before exam"
2. Sets all to "Database Design" project
3. Due dates staggered (review session → exam day)

---

### Thursday Afternoon

**Marcus's routine**: Exam day management

**Morning**:
1. Opens app to see all Database Design tasks
2. Filters to PENDING tasks
3. Sees checklist:
   - ✅ Completed: Slides review (yesterday)
   - ✅ Completed: Practice problems (last night)
   - ✓ In progress: Review session (happening now)
   - ⏳ Upcoming: Exam (tonight 6pm)

**Impact**:
- Calm, prepared feeling (visualized progress)
- 3 tasks already done, last 1 is review session
- Can focus on session knowing prep is done

**After exam**:
1. Marks all Database Design tasks complete
2. Dashboard shows 1 of 4 projects "complete"
3. Small visual win → motivation for next project

---

### Friday Morning

**Marcus's routine**: Assignment completion

**After finishing Assignment #2**:
1. Opens app
2. Navigates to Data Structures project
3. Clicks "Assignment #2: Implement linked lists"
4. Marks complete
5. Dashboard shows 2/4 assignments complete (50% done)

**Seeing progress**:
- Visual progress bar (2 of 4 done)
- Motivates continuation
- "One more and I'm at 75%"

---

### Personal Project Side Quest

**Marcus also uses app for**:
- Side open source project
- Created separate project: "Open Source Contribution"
- Tasks: "Fix issue #123", "Review PR #456", "Merge documentation"
- Helps balance between coursework and passion project
- Prevents side project from disappearing under schoolwork pressure

---

### Lesson from Marcus's Story

| Value | How App Delivers |
|-------|---|
| **Never miss deadline** | All assignments in one place with due dates |
| **Reduce stress** | Visualized progress reduces anxiety |
| **Balance priorities** | Multiple projects show competing demands |
| **Stay motivated** | Completion checkmarks provide dopamine hits |
| **Plan realistically** | See total workload before committing |

**Marcus's verdict**: "I went from feeling lost to feeling in control. I know exactly what I need to do and when."

---

## Scenario 3: Elena - Personal Project Manager

### Background
- 42 years old
- Managing home renovation project
- Juggling family commitments, job, volunteer work
- Devices: iPad in kitchen, laptop in office, iPhone in purse

---

### Project: Kitchen Renovation

**Overall timeline**: 12 weeks  
**Budget**: $25,000  
**Team**: Contractor + Elena coordination

**Elena's job**:
- Schedule contractors
- Make design decisions
- Track expenses
- Coordinate with family
- Plan around family vacation (weeks 4-5)

---

### Week 1: Project Kickoff

**Elena creates project**: "Kitchen Renovation"

**Tasks established**:
1. Get contractor quotes (Due: Thursday) - HIGH
2. Decide on finishes (cabinets, counters, tiles) (Due: Friday) - HIGH
3. Meet with contractor Mon/Wed (Due: Ongoing) - HIGH
4. Order materials (Due: Week 2) - HIGH
5. Plan around vacation (July 18-25) (Due: Week 1) - MEDIUM
6. Brief family on timeline (Due: Thursday) - MEDIUM

**Weekly structure**:
- Contractor meetings Mondays and Wednesdays (recurring conceptually, created manually)
- Material orders due weekly
- Design decisions with family

---

### Week 1 Friday Afternoon

**Elena's status check**:

1. Opens app on iPad (in kitchen, checking on progress)
2. Filters project to PENDING tasks
3. Sees:
   - ✅ Quotes received (COMPLETED)
   - ✅ Design decisions made (COMPLETED)
   - ✓ Contractor meeting scheduled (COMPLETED)
   - ⏳ Order materials (DUE: SUNDAY, not started)
   - ⏳ Brief family (DUE: TODAY, not started)

**Elena's quick actions**:
- Marks "Brief family" HIGH priority (tell them today)
- Notes: "Materials list arrived from contractor"
- Adds subtask thinking: "Verify tile color matches samples at store"

**That evening**:
- Family gathering
- Elena shows iPad: "Here's what's happening next two weeks"
- Pointing to tasks helps communicate plan
- Adjusts "vacation" task based on family feedback

---

### Week 2-3: Execution Phase

**Ongoing tasks**:
- Contractor meetings (recurring, tracked)
- Material inspections (as deliveries arrive)
- Family communication (weekly, staying aligned)
- Expense tracking (documenting costs)

**Monday of Week 2**:
1. Materials arrive
2. Elena takes phone photo (makes note on task, mental reminder)
3. Marks "Order materials week 1" complete
4. Creates next week: "Order materials week 2" (due Sunday)

**Wednesday of Week 2**:
1. Contractor meeting discusses next phase
2. Elena updates timeline task
3. Notes: "Drywall work slower than planned, pushing cabinet install to Week 4"
4. Reschedules downstream tasks
5. App helps visualize new timeline

---

### Week 4: Vacation Planning Crisis

**Problem**: Vacation July 18-25, but reno is in critical phase

**What Elena did**:
1. Clicked "Vacation" task (July 18-25)
2. Used task description to document:
   - Where family will be
   - Who is authorized to make decisions (her brother)
   - What work can/cannot proceed during absence
   - Contact info for contractor emergencies
3. Shared access to brother (future v2 feature, currently emailed screenshot)
4. Created task for brother: "Check on reno daily while Elena away"

**On vacation**:
- Elena checks app once a day on phone
- Sees "Reno status" task from brother
- Notes: "Drywall finished, painting starts Monday"
- Peace of mind knowing work progressing

---

### Week 12: Project Completion

**Final week tasks**:
- Final walkthrough with contractor
- Punch list (final fixes)
- Clean up and trash removal
- Family celebration

**Elena's action**:
1. Opened app
2. Marked major milestones complete
3. Saw progress: 47 of 50 tasks done (94%)
4. Felt sense of accomplishment
5. Took photo of finished kitchen
6. Added to final task: "Project complete! Photos attached"
7. Marked entire project complete

**Looking back**:
- 50 tasks, 12 weeks, complex coordination
- All in one place
- No forgotten deadlines
- Family stayed informed
- Contractor appreciated clear communication

---

### Lesson from Elena's Story

| Challenge | How App Helped |
|-----------|---|
| **Coordinating multiple people** | Central task list = source of truth |
| **Timeline changes** | Easy to reschedule and cascade changes |
| **Vacation absence** | Documented decisions + emergency contact |
| **Progress tracking** | Saw % complete, felt accomplishment |
| **Family communication** | Could share task list for alignment |
| **Long timeline** | Didn't lose momentum over 12 weeks |

**Elena's verdict**: "I'd never manage another project without this. It replaced my messy notebook + Outlook calendar + sticky notes."

---

## Cross-Scenario Themes

### What All Users Have in Common

1. **Multi-device usage**: Access from different devices throughout day
2. **Interrupt handling**: New tasks arrive unexpectedly
3. **Prioritization**: Too many tasks, must focus on important ones
4. **Progress visibility**: Seeing completion motivates continued effort
5. **Context loss**: Switching between projects/tools causes friction
6. **Deadline anxiety**: Risk of forgetting something important
7. **Communication**: Coordinating with others (team, family, colleagues)

### How App Solves Each

| Theme | Problem | Solution |
|-------|---------|----------|
| **Multi-device** | Sync delays, data inconsistency | Real-time WebSocket sync |
| **Interrupts** | Quick capture, context loss | Cmd+K quick task + full context |
| **Prioritization** | Too much noise | Filters by priority + due date |
| **Progress** | Invisible work | Completion checkmarks + progress % |
| **Context loss** | Hunting for information | Task descriptions + notes |
| **Deadline anxiety** | Buried tasks | Centralized dashboard + sorting |
| **Communication** | Email chains, unclear status | Shared task list (v2+) |

---

## Usage Statistics Across Scenarios

### Task Creation Patterns

**Sarah** (engineer):
- 8 tasks Monday
- 3 tasks added mid-week
- 2 tasks created during meetings (Cmd+K)
- 2 tasks updated (re-prioritized)
- 5 tasks completed by Friday

**Marcus** (student):
- 35 tasks created Sunday (bulk planning)
- 2-3 tasks added per week
- 5 updates per week (deadline changes)
- 2 completions per day average

**Elena** (renovation):
- 50 tasks over 12 weeks (4 per week)
- 2 updates per day average
- Heavy on rescheduling (timeline changes)
- 1 completion per day average

### Device Usage

**Sarah**: 70% laptop, 25% phone, 5% iPad
**Marcus**: 80% laptop, 20% phone
**Elena**: 50% iPad, 40% laptop, 10% phone

### Time Investment

**Sarah**: 30 minutes/week on task management (5 min daily)
**Marcus**: 2 hours/week on task management (30 min Sunday planning + daily updates)
**Elena**: 1 hour/week on task management (15 min daily for 12-week project)

### Key Moments of Value

1. **Planning session** (5-10 min): Clear head for week
2. **Distraction capture** (10 sec): Cmd+K when interrupted
3. **Priority shift** (1 min): React to changing circumstances
4. **Progress check** (2 min): Visual confirmation of accomplishment
5. **Cross-device access** (instant): Resume context on different device

---

## Conclusion

These three scenarios represent different user personas, but they share common threads:

- **Capture**: Tasks need to be easy to capture whenever inspiration/assignment/request happens
- **Organization**: Users need different organizational systems (projects, priorities, dates)
- **Synchronization**: Having the same information everywhere reduces cognitive load
- **Visualization**: Seeing progress is motivating
- **Flexibility**: App adapts to user's workflow, not vice versa

The INI Personal To-Do Manager succeeds when it disappears into the background and lets users focus on their actual work—whether that's code reviews, exams, or kitchen renovations.

---

**Document Version**: 1.0  
**Last Updated**: July 2026  
**Audience**: Product managers, stakeholders, designers
