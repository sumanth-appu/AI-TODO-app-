# 01 — Market Research

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Overview

Research was conducted across leading Todo apps available in 2026 to identify the most valued features, design patterns, and user expectations before defining requirements for this training project.

---

## 2. Competitive Landscape

### 2.1 Todoist

**Category:** Best overall  
**Platform:** Web, iOS, Android, macOS, Windows, Linux  
**Pricing:** Free (5 projects); Pro $5/month

**Key Features:**
- Natural language input — type "Submit report Friday P1" and it parses the task, date, and priority automatically
- Custom filters — build views like "all overdue P1 tasks in Work project"
- Deep integrations — Slack, Google Calendar, Outlook, GitHub, Zapier, IFTTT
- AI voice capture (Ramble) — turn spoken thoughts into organized tasks
- Sub-tasks with independent due dates and priorities
- Kanban board and list views
- Collaboration with comments and task assignments

**Strengths:** Fastest task capture, widest platform coverage, cleanest UX  
**Weakness:** Price increase in Dec 2025; free plan is restrictive

---

### 2.2 TickTick

**Category:** Best value / most features  
**Platform:** Web, iOS, Android, macOS, Windows  
**Pricing:** Free; Premium $35.99/year

**Key Features:**
- Built-in calendar view, habit tracker, Pomodoro timer
- Kanban board + Eisenhower matrix view
- Smart lists (today, next 7 days, flagged)
- Tags + custom filters
- Universal keyboard shortcuts on desktop
- Pinned notifications and home screen widgets on mobile

**Strengths:** Most features per dollar — manages tasks, habits, and time in one app  
**Weakness:** UI feels slightly dense; less polished than Todoist

---

### 2.3 Microsoft To Do

**Category:** Best free option  
**Platform:** Web, iOS, Android, macOS, Windows  
**Pricing:** Completely free

**Key Features:**
- "My Day" focused daily planning view
- Flagged emails in Outlook auto-appear as tasks
- Shared lists with other Microsoft accounts (no extra setup)
- Steps (lightweight sub-tasks)
- Suggestions based on past behavior

**Strengths:** Zero cost, deep Microsoft 365 integration, clean minimalist design  
**Weakness:** Limited power features; no Kanban; no labels

---

### 2.4 Any.do

**Category:** Best for simplicity  
**Platform:** Web, iOS, Android  
**Pricing:** Free; Premium $5.99/month

**Key Features:**
- Daily planning ritual ("Plan My Day")
- AI task suggestions and auto-scheduling
- WhatsApp integration for task creation via chat
- Clean onboarding — fastest time-to-first-task of any app tested

**Strengths:** Best new-user experience, minimal learning curve  
**Weakness:** Advanced features locked behind premium; fewer integrations

---

### 2.5 Things 3

**Category:** Best Apple-native experience  
**Platform:** iOS, macOS only  
**Pricing:** One-time $9.99 (iOS) / $49.99 (macOS)

**Key Features:**
- "Areas" concept — group projects under life areas (Work, Health, Finance)
- Today + Evening sections inside the Today view
- Magic Plus button for fast capture in any context
- Deep Shortcuts/Siri integration on iOS

**Strengths:** Most polished design of any task app; no subscription  
**Weakness:** Apple ecosystem only; no web or Android app

---

## 3. Feature Frequency Analysis

Features that appear across **3 or more** of the top apps — highest implementation priority:

| Feature | Todoist | TickTick | MS To Do | Any.do | Things 3 | Count |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Task title + description | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| Due date | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| Priority levels | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| Projects / Lists | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| "Today" focused view | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| Search | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| Mark complete / undo | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| Sub-tasks | ✓ | ✓ | ✓ | — | ✓ | **4** |
| Labels / Tags | ✓ | ✓ | — | ✓ | — | **3** |
| Dark mode | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |
| Drag-and-drop reorder | ✓ | ✓ | — | ✓ | ✓ | **4** |
| Recurring tasks | ✓ | ✓ | ✓ | ✓ | ✓ | **5** |

---

## 4. UX/UI Trends (2025–2026)

Based on research across UX publications and design showcases:

1. **Minimalism with progressive disclosure** — Show the essentials; reveal advanced fields on demand (e.g., expanding an add-task form).
2. **Optimistic UI** — Reflect changes instantly in the UI; sync to server in the background. Feels faster and more responsive.
3. **Keyboard-first power users** — Global shortcuts, inline editing, quick-capture shortcut (e.g., press `Q` to open task input from anywhere).
4. **Dark mode as a default requirement** — Not a nice-to-have; users expect it.
5. **AI-enhanced input** — Natural language parsing for dates ("next Friday") and priorities is a growing expectation.
6. **Accessibility (WCAG 2.1 AA)** — Keyboard navigation, screen reader support, 4.5:1 contrast ratio.
7. **Mobile-first responsive design** — Bottom navigation for mobile, sidebar for desktop.
8. **Empty state design** — Friendly illustrations with clear calls to action when a list is empty.

---

## 5. Key Conclusions for This Project

1. **Core loop must be fast** — Adding a task in under 2 interactions is non-negotiable.
2. **Projects + Today view = minimum viable app** — Everything else is enhancement.
3. **Priority levels and due dates drive daily use** — They are the primary sorting and filtering axes.
4. **Subtasks add significant value** with relatively low implementation cost.
5. **Labels/Tags** differentiate a basic app from a power user tool.
6. **Dark mode** should be included from the start, not retrofitted later.

---

## 6. Sources

- [Zapier — 7 Best To-Do List Apps 2026](https://zapier.com/blog/best-todo-list-apps/)
- [TaskSpot — Todoist vs TickTick vs MS To Do vs Google Tasks](https://www.taskspot.app/blog/todoist-vs-ticktick-vs-microsoft-to-do-vs-google-tasks)
- [TheSoftwareScout — Best To-Do List Apps 2026](https://thesoftwarescout.com/best-to-do-list-apps-2026/)
- [Any.do Blog — The 9 Best To-Do List Apps in 2026](https://www.any.do/blog/the-9-best-to-do-list-apps-in-2026-tested-and-compared/)
- [Todoist Features Page](https://www.todoist.com/features)
- [Unstar.app — Todoist vs TickTick vs Things 3 Ranked 2026](https://unstar.app/blog/todoist-ticktick-things-3-microsoft-todo-apple-reminders-todo-apps-ranked-2026)
