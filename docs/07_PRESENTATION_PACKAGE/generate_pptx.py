#!/usr/bin/env python3
"""
Generate EXECUTIVE_PRESENTATION.pptx from source data
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.dml.color import RGBColor

def add_title_slide(prs, title, subtitle):
    """Add title slide"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(41, 98, 255)  # Blue

    left = Inches(0.5)
    top = Inches(2.5)
    width = Inches(9)
    height = Inches(1.5)

    title_box = slide.shapes.add_textbox(left, top, width, height)
    text_frame = title_box.text_frame
    text_frame.word_wrap = True
    p = text_frame.paragraphs[0]
    p.text = title
    p.font.size = Pt(60)
    p.font.bold = True
    p.font.color.rgb = RGBColor(255, 255, 255)
    p.alignment = PP_ALIGN.CENTER

    top += Inches(1.5)
    subtitle_box = slide.shapes.add_textbox(left, top, width, Inches(1))
    text_frame = subtitle_box.text_frame
    p = text_frame.paragraphs[0]
    p.text = subtitle
    p.font.size = Pt(32)
    p.font.color.rgb = RGBColor(200, 200, 200)
    p.alignment = PP_ALIGN.CENTER

def add_content_slide(prs, title, content_points, notes=""):
    """Add content slide with bullet points"""
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = RGBColor(255, 255, 255)

    # Add title
    title_box = slide.shapes.add_textbox(Inches(0.5), Inches(0.3), Inches(9), Inches(0.8))
    text_frame = title_box.text_frame
    p = text_frame.paragraphs[0]
    p.text = title
    p.font.size = Pt(44)
    p.font.bold = True
    p.font.color.rgb = RGBColor(41, 98, 255)

    # Add divider line
    line = slide.shapes.add_shape(1, Inches(0.5), Inches(1.2), Inches(9), Inches(0))
    line.line.color.rgb = RGBColor(41, 98, 255)
    line.line.width = Pt(2)

    # Add content
    content_box = slide.shapes.add_textbox(Inches(0.7), Inches(1.5), Inches(8.6), Inches(5))
    text_frame = content_box.text_frame
    text_frame.word_wrap = True

    for i, point in enumerate(content_points):
        if i > 0:
            text_frame.add_paragraph()
        p = text_frame.paragraphs[i]
        p.text = point
        p.font.size = Pt(18)
        p.font.color.rgb = RGBColor(0, 0, 0)
        p.level = 0
        p.space_before = Pt(6)
        p.space_after = Pt(6)

    # Add speaker notes
    if notes:
        notes_slide = slide.notes_slide
        text_frame = notes_slide.notes_text_frame
        text_frame.text = notes

def create_powerpoint():
    """Create comprehensive PowerPoint presentation"""
    prs = Presentation()
    prs.slide_width = Inches(10)
    prs.slide_height = Inches(7.5)

    # SLIDE 1: Title
    add_title_slide(prs, 'INI Personal To-Do Manager', 'Complete Project Overview\n10 Weeks • 3-Person Team • Production-Ready')
    prs.slides[-1].notes_slide.notes_text_frame.text = (
        "Welcome. Today I'm presenting the INI Personal To-Do Manager project. "
        "Over 30 minutes, we'll cover the business problem, technical solution, development journey, and future roadmap. "
        "This has been a 10-week journey with an incredibly focused team."
    )

    # SLIDE 2: Business Problem
    add_content_slide(prs, 'The Problem: Multi-Device Sync Gap', [
        '• Users have multiple devices (laptop, phone, tablet)',
        '• Changes take 5-30 minutes to sync across devices',
        '• Breaks workflow and causes frustration',
        '• Users maintain tasks in email, notes, messaging apps',
        '',
        'Market Opportunity: $8.2B global task management industry'
    ], "The core problem is that task managers don't sync in real-time. Users expect instant sync like messaging apps have. This gap represents a major market opportunity.")

    # SLIDE 3: Project Scope
    add_content_slide(prs, 'What We Built: MVP Feature Set', [
        '✓ Real-Time Synchronization (< 500ms)',
        '✓ Task Management (CRUD operations)',
        '✓ Projects & Tags (flexible organization)',
        '✓ Search & Filtering (PostgreSQL full-text)',
        '✓ OAuth Authentication (Google, GitHub)',
        '✓ Security (CSRF protection, secure cookies)',
        '✓ Responsive Design (mobile, tablet, desktop)',
        '',
        'Deferred Intentionally: Team collaboration (v2.0), mobile native (v2.5), AI (v3.0)'
    ], "The MVP focuses on solving one thing extremely well: real-time sync with intuitive interface.")

    # SLIDE 4: User Personas
    add_content_slide(prs, 'Target Users: Three Real Personas', [
        'Sarah (Software Engineer): 28, manages 15-20 tasks, 3 devices',
        '→ Needs: Context switching reduction, instant capture, reliable sync',
        '',
        'Marcus (Student): 21, juggling 4 courses + side work',
        '→ Needs: Never miss deadline, visualize progress, balance demands',
        '',
        'Elena (Project Manager): 42, coordinating home renovation',
        '→ Needs: Central source of truth, timeline flexibility, team communication'
    ], "These personas represent different workflows but share one expectation: their task manager should work seamlessly across all their devices.")

    # SLIDE 5: Daily Usage
    add_content_slide(prs, 'How Users Work: Daily Workflow', [
        'Morning (8:15 AM): Open dashboard, filter "this week + high priority", see 4 critical tasks',
        '',
        'Standup (10:00 AM): Hear 3 new task assignments, Cmd+K quick create captures all in 20 seconds',
        '',
        'Afternoon: Mark tasks complete, checkmark animation + sync indicator confirm work',
        '',
        'Evening (6:15 PM): Open phone, see all desktop changes synced, understand day\'s progress',
        '',
        'Value: Clear focus + instant capture + reliable sync = productive workflow'
    ], "The app removes friction from task management. Capture is instant, visibility is clear, and sync is transparent.")

    # SLIDE 6: Architecture
    add_content_slide(prs, 'Technical Architecture: Five Layers', [
        'Layer 1: Frontend (Next.js + React) - Server-side rendering, WebSocket client',
        '',
        'Layer 2: Auth (OAuth 2.0 + Rate Limiting) - Token validation, security',
        '',
        'Layer 3: Backend (NestJS) - REST API (20+ endpoints), stateless, scalable',
        '',
        'Layer 4: Cache (Redis) - Sessions, task cache, event buffering',
        '',
        'Layer 5: Database (PostgreSQL) - Users, tasks, projects, audit logs',
        '',
        'Result: Scalable, secure, maintainable architecture'
    ], "Clean separation of concerns enables independent scaling of frontend, backend, and data layers.")

    # SLIDE 7: Authentication
    add_content_slide(prs, 'Security First: OAuth 2.0 + CSRF', [
        'OAuth 2.0 Flow: No passwords stored, leverages trusted providers',
        '→ User clicks "Sign in with Google" → Redirected to Google consent',
        '→ Approved → Backend exchanges code for tokens → Session created',
        '',
        'Security Layers:',
        '• CSRF protection: State tokens (15-min TTL, one-time use)',
        '• Secure cookies: HttpOnly (XSS prevention), SameSite=Strict',
        '• Session encryption: Redis storage with encryption',
        '',
        'Result: 0 security vulnerabilities, 0 breaches'
    ], "Security is built in from day one, not retrofitted. OAuth eliminates password liability. Multiple layers protect against common attacks.")

    # SLIDE 8: Projects & Organization
    add_content_slide(prs, 'Organization: Projects & Priorities', [
        'Projects: Optional grouping of related tasks',
        '→ "Website Redesign" (12 tasks, 66% complete)',
        '→ "Q3 Goals" (8 tasks, 25% complete)',
        '→ "Personal" (15 tasks, 40% complete)',
        '',
        'Priorities: HIGH (🔴), MEDIUM (🟡), LOW (🟢)',
        '→ Smart sorting: HIGH tasks first',
        '→ Default to MEDIUM: Prevents fatigue',
        '',
        'Value: Users organize work the way they think, not forced into a system'
    ], "Organization is flexible. Projects are optional. Priorities have visual indicators. Users maintain structure, not fight it.")

    # SLIDE 9: Task Management
    add_content_slide(prs, 'Task Lifecycle: Create → Complete → Archive', [
        'Create: Cmd+K quick (10 sec) or full form with details',
        '',
        'Update: Inline editing or edit panel, change any field anytime',
        '',
        'Complete: Click checkbox → checkmark animation + strikethrough',
        '→ Timestamp recorded, sync indicator confirms to server',
        '',
        'Archive: Soft delete preserves audit trail, can undo if needed',
        '',
        'Form fields: Title (req), description, priority, due date, project, tags'
    ], "Task management is frictionless. Quick create captures ideas in seconds. Full form adds detail for complex tasks. Completion is satisfying and psychologically rewarding.")

    # SLIDE 10: Search & Filters
    add_content_slide(prs, 'Finding What Matters: Search + Filters', [
        'Full-Text Search: PostgreSQL TSVECTOR, <200ms on 10k tasks',
        '→ Search "budget" finds "Approve Q3 budget" + "Budget review meeting"',
        '→ Title matches rank higher than description matches',
        '',
        'Filters (AND logic):',
        '• Status: PENDING or COMPLETED',
        '• Priority: HIGH, MEDIUM, LOW',
        '• Project: [Your projects]',
        '• Due Date: Today, This Week, Overdue, All',
        '',
        'Real use: "Show me HIGH priority work tasks due this week"'
    ], "Discovery is fast. Users find what they need in seconds, not minutes. Performance is critical for user experience.")

    # SLIDE 11: Real-Time Sync
    add_content_slide(prs, 'Real-Time Synchronization: < 500ms Latency', [
        'WebSocket-based: Persistent connection enables server push',
        '',
        'Timeline:',
        't=0ms:    Device A marks task complete',
        't=50ms:   Backend receives, updates database, emits event',
        't=100ms:  Redis broadcasts to all servers',
        't=150ms:  Device B receives, UI updates',
        't=200ms:  Device A receives confirmation',
        '',
        'Result: Changes appear across all devices instantly (p95 < 500ms)',
        '',
        'Offline resilience: Local changes sync when internet returns'
    ], "Real-time sync is our core differentiator. WebSocket provides instant updates. Redis adapter enables multi-server broadcasting. Optimistic updates make the UI feel instant.")

    # SLIDE 12: Testing Strategy
    add_content_slide(prs, 'Quality Assurance: 85% Coverage, 400+ Tests', [
        'Unit Tests (200+): Individual functions, <100ms each, 80% coverage',
        '',
        'Integration Tests (150+): Full API flows with database, ~1s each, 90% coverage',
        '',
        'E2E Tests (50+): Real browser workflows, 2-5s each, critical paths',
        '',
        'Total Execution: 2 minutes 40 seconds',
        'Success Rate: 400/400 tests passed (100%)',
        '',
        'Critical Paths Tested:',
        '✓ Authentication  ✓ Task CRUD  ✓ Real-Time Sync  ✓ Security'
    ], "Testing is not an afterthought. 400+ test cases provide confidence for refactoring and deployment. Fast feedback loop enables continuous improvement.")

    # SLIDE 13: Development Lifecycle
    add_content_slide(prs, 'Development Journey: 10 Weeks, 10 Phases', [
        'Phase 1-2: Setup + Database (3 weeks)',
        'Phase 3: Authentication - OAuth 2.0 (1.5 weeks)',
        'Phase 4-5: Projects + Tasks (3 weeks)',
        'Phase 6-7: Search + WebSocket (3.5 weeks)',
        'Phase 8: Frontend Polish (3 weeks)',
        'Phase 9: Testing (2 weeks)',
        'Phase 10: Documentation (1 week)',
        '',
        'Result: On-schedule delivery, 16,500 lines of code, 0 bugs shipped',
        'Key: Specification-driven development prevented scope creep'
    ], "Specification-driven approach prevented feature creep. Each phase had clear inputs, outputs, and validation. Team stayed focused and delivered on time.")

    # SLIDE 14: Future Roadmap
    add_content_slide(prs, 'Evolution: v1.1 → v4.0 Over 18 Months', [
        'v1.1 (August 2026): Email reminders, recurring tasks, CSV export',
        '',
        'v2.0 (Q4 2026): Team collaboration, shared projects, $10/user/month premium',
        '',
        'v2.5 (Q1 2027): Native iOS + Android apps, offline-first, push notifications',
        '',
        'v3.0 (Q2-Q3 2027): AI features, smart suggestions, natural language creation',
        '',
        'v4.0 (Q4 2027+): Integrations (Slack, Gmail, GitHub), API, marketplace',
        '',
        'Scaling: 1k → 5k → 10k → 50k → 100k+ users'
    ], "Clear roadmap shows evolution from individual productivity to team platform to ecosystem. Each version builds on previous, not replacing.")

    # SLIDE 15: Conclusion
    add_content_slide(prs, 'Building for Success: The Opportunity Ahead', [
        'What We Delivered:',
        '✅ Solved real-time sync elegantly  ✅ Built secure foundation',
        '✅ Achieved performance targets    ✅ Documented thoroughly',
        '',
        'By The Numbers: 10 weeks | 3 people | 16,500 lines | 400+ tests | 85% coverage | 0 bugs | 0 breaches',
        '',
        'The Opportunity:',
        '$8.2B market | 67% of workers use 3+ tools | Real-time sync differentiator',
        '',
        'Next: Launch to early adopters (Q3), gather feedback, iterate, scale'
    ], "We've solved the core problem elegantly. The foundation is solid. The market opportunity is enormous. The team is ready. Let's build.")

    # Save presentation
    output_path = 'C:\\Users\\inistor\\ALTRAN\\CARIAD\\WorkSpace\\Claude_Code\\INI_ToDoManager\\docs\\07_PRESENTATION_PACKAGE\\output\\EXECUTIVE_PRESENTATION.pptx'
    prs.save(output_path)
    print(f"[OK] PowerPoint presentation created: {output_path}")
    return output_path

if __name__ == '__main__':
    try:
        create_powerpoint()
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
