# 01 — UI Mockups (Low Level Design)

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## Screen 1 — Login Page

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                      ✓ TodoApp                          │
│                                                         │
│              Welcome back                               │
│              Sign in to your account                    │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Email address                                  │    │
│  │  ┌───────────────────────────────────────────┐  │    │
│  │  │  you@example.com                          │  │    │
│  │  └───────────────────────────────────────────┘  │    │
│  │                                                 │    │
│  │  Password                                       │    │
│  │  ┌───────────────────────────────────────────┐  │    │
│  │  │  ••••••••••••                         👁  │  │    │
│  │  └───────────────────────────────────────────┘  │    │
│  │                                                 │    │
│  │  ┌─────────────────────────────────────────┐    │    │
│  │  │           Sign in                       │    │    │
│  │  └─────────────────────────────────────────┘    │    │
│  │                                                 │    │
│  │  Don't have an account?  Create one             │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Component Breakdown:**
- Logo + app name centered at top
- Card container (max-width 400px, centered, shadow-md)
- Email input: type="email", autocomplete="email"
- Password input: type="password", toggle eye icon to show/hide
- Sign In button: full-width, primary (indigo), loading spinner on submit
- Error state: red border on inputs + inline error message below field
- Link to Register page

**Validation Rules:**
- Email: required, valid email format
- Password: required, min 8 characters
- Error: "Invalid email or password" (never specify which is wrong — security)

**States:**
1. Default — empty form
2. Loading — button shows spinner, inputs disabled
3. Error — red borders, error message below inputs
4. Success — redirect to `/inbox`

---

## Screen 2 — Register Page

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                      ✓ TodoApp                          │
│                                                         │
│              Create your account                        │
│                                                         │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Full name                                      │    │
│  │  ┌───────────────────────────────────────────┐  │    │
│  │  │  Jane Smith                               │  │    │
│  │  └───────────────────────────────────────────┘  │    │
│  │                                                 │    │
│  │  Email address                                  │    │
│  │  ┌───────────────────────────────────────────┐  │    │
│  │  │  you@example.com                          │  │    │
│  │  └───────────────────────────────────────────┘  │    │
│  │                                                 │    │
│  │  Password                                       │    │
│  │  ┌───────────────────────────────────────────┐  │    │
│  │  │  ••••••••••••                         👁  │  │    │
│  │  └───────────────────────────────────────────┘  │    │
│  │  ████████████████░░░░  Strong                   │    │
│  │                                                 │    │
│  │  ┌─────────────────────────────────────────┐    │    │
│  │  │           Create account                │    │    │
│  │  └─────────────────────────────────────────┘    │    │
│  │                                                 │    │
│  │  Already have an account?  Sign in              │    │
│  └─────────────────────────────────────────────────┘    │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Password Strength Bar:**
- Weak (red, 1 block) — < 8 chars
- Fair (amber, 2 blocks) — 8+ chars, no special char
- Good (blue, 3 blocks) — 8+ chars + number or special
- Strong (green, 4 blocks) — 12+ chars + mixed

---

## Screen 3 — Main Layout (Desktop)

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  SIDEBAR (260px fixed)          │  MAIN CONTENT AREA                         │
│                                 │                                             │
│  ┌──────────────────────────┐   │  ┌───────────────────────────────────────┐ │
│  │ 🔍 Search tasks...   ⌘K │   │  │  Inbox                            3   │ │
│  └──────────────────────────┘   │  └───────────────────────────────────────┘ │
│                                 │                                             │
│  VIEWS                          │  ┌─────────────────────────────────────┐   │
│  ── ── ── ── ── ── ──           │  │ + Add a task...                     │   │
│  📋  Inbox              3       │  └─────────────────────────────────────┘   │
│  📅  Today              2       │                                             │
│  📆  Upcoming                   │  ─── Overdue ───────────────────────────   │
│  ✅  Completed                  │                                             │
│                                 │  ☐  Fix login bug            🔴 P1  Mon    │
│  MY PROJECTS                    │     🏷 backend                             │
│  ── ── ── ── ── ── ──           │                                             │
│  ●  Work               5 ···   │  ─── Today ────────────────────────────   │
│  ●  Personal           2 ···   │                                             │
│  ●  Shopping           1 ···   │  ☐  Write unit tests         🟠 P2  Today  │
│                                 │  ☑  Review pull request      🔵 P3  Today  │
│  + Add project                  │                                             │
│                                 │  ─── Tomorrow ─────────────────────────   │
│  ── ── ── ── ── ── ──           │                                             │
│                                 │  ☐  Deploy to production     🔴 P1  Tue    │
│  ◐  Dark mode                   │  ☐  Update documentation          Tue    │
│  👤  Jane Smith       ⚙        │                                             │
└──────────────────────────────────────────────────────────────────────────────┘
```

---

## Screen 4 — Add Task Form (Expanded Inline)

```
  ┌──────────────────────────────────────────────────────────────────┐
  │  + Add a task...                                                 │
  └──────────────────────────────────────────────────────────────────┘
                         ↓ (on click / press Q)
  ┌──────────────────────────────────────────────────────────────────┐
  │  Task title                                                      │
  │  ┌────────────────────────────────────────────────────────────┐  │
  │  │  Buy groceries for the week                                │  │
  │  └────────────────────────────────────────────────────────────┘  │
  │                                                                  │
  │  Description (optional)                                          │
  │  ┌────────────────────────────────────────────────────────────┐  │
  │  │  - Milk, eggs, bread                                       │  │
  │  │  - Check if we need coffee                                 │  │
  │  └────────────────────────────────────────────────────────────┘  │
  │                                                                  │
  │  📅 Jun 28       🚩 P2 High    📁 Personal    🏷 Add label      │
  │                                                                  │
  │  ┌──────────────┐   ┌────────────────────────────────────────┐  │
  │  │    Cancel    │   │              Add Task                  │  │
  │  └──────────────┘   └────────────────────────────────────────┘  │
  └──────────────────────────────────────────────────────────────────┘
```

**Interaction Rules:**
- Title field auto-focuses on expand
- `Enter` in title (empty description) → saves immediately
- `Ctrl+Enter` from any field → saves
- `Escape` → collapses without saving
- Date picker: opens as a popover calendar below the date chip
- Priority picker: opens as a dropdown list below the priority chip

---

## Screen 5 — Task Detail Panel (Right Slide-in)

```
┌──────────────────────────────────────────────────────────────────┐
│  MAIN LIST (narrowed)       │  TASK DETAIL PANEL (380px)         │
│                             │                                     │
│  ☐  Buy groceries     ●    │  ← Back     Buy groceries      ✕   │
│  ☐  Write tests            │  ─────────────────────────────────  │
│  ☑  Review PR              │  ☐  Buy groceries for the week      │
│                             │                                     │
│                             │  Description                        │
│                             │  ┌───────────────────────────────┐ │
│                             │  │ - Milk, eggs, bread            │ │
│                             │  │ - Check if we need coffee      │ │
│                             │  └───────────────────────────────┘ │
│                             │                                     │
│                             │  📅 Due date       Jun 28, 2026    │
│                             │  🚩 Priority       P2 High         │
│                             │  📁 Project        Personal        │
│                             │  🔄 Recurring      None            │
│                             │                                     │
│                             │  ─── Sub-tasks ────────────────    │
│                             │  ☐  Buy milk                       │
│                             │  ☐  Buy eggs                       │
│                             │  ☐  Buy bread                      │
│                             │  + Add sub-task                    │
│                             │                                     │
│                             │  ─── Labels ───────────────────    │
│                             │  🟣 personal   🟢 errands          │
│                             │  + Add label                       │
│                             │                                     │
│                             │  Created Jun 27 · Updated Jun 27   │
│                             │                                     │
│                             │  [ Delete task ]                   │
└──────────────────────────────────────────────────────────────────┘
```

---

## Screen 6 — Today View

```
  📅 Today — Friday, June 27                              2 tasks
  ─────────────────────────────────────────────────────────────────

  ─── Overdue ──────────────────────────────────────────────────
  ☐  Fix login bug                               🔴 P1  Jun 25
     🏷 backend · Work

  ─── Today ────────────────────────────────────────────────────
  ☐  Write unit tests                            🟠 P2  Today
     🏷 testing · Work

  ☑  Review pull request                         🔵 P3  Today
     Completed at 10:32 AM

  ─── No tasks for tomorrow ────────────────────────────────────
  + Add a task for tomorrow
```

---

## Screen 7 — Mobile Layout (375px)

```
┌──────────────────────────┐
│  ≡   Inbox           +   │  ← Header bar
├──────────────────────────┤
│                          │
│  ─── Overdue ────────    │
│  ☐  Fix login bug        │
│     🔴 P1 · Jun 25       │
│                          │
│  ─── Today ──────────    │
│  ☐  Write unit tests     │
│     🟠 P2 · Today        │
│                          │
│  ☑  Review PR            │
│     Done · P3            │
│                          │
│                          │
│                          │
├──────────────────────────┤
│  📋    📅    📆    👤    │  ← Bottom Tab Bar
└──────────────────────────┘

Slide-in sidebar (hamburger ≡):
┌──────────────────────────┐
│  ✕  Menu                 │
│  ── ── ── ── ── ──        │
│  📋  Inbox           3   │
│  📅  Today           2   │
│  📆  Upcoming            │
│  ✅  Completed           │
│  ── ── ── ── ── ──        │
│  MY PROJECTS             │
│  ●  Work             5   │
│  ●  Personal         2   │
│  + Add project           │
└──────────────────────────┘
```

---

## Screen 8 — Search Overlay (Ctrl+K)

```
┌──────────────────────────────────────────────────────────────────┐
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░   │  (backdrop)
│                                                                  │
│     ┌────────────────────────────────────────────────────────┐  │
│     │  🔍  unit tests                                    ✕  │  │
│     ├────────────────────────────────────────────────────────┤  │
│     │  TASKS                                                  │  │
│     │                                                         │  │
│     │  ☐  Write unit tests              Work · Today   🟠 P2 │  │
│     │  ☐  Add unit tests for auth       Work · Jul 1   🔵 P3 │  │
│     │  ☑  Unit test setup               Work · Jun 20        │  │
│     │                                                         │  │
│     │  PROJECTS                                               │  │
│     │  No matching projects                                   │  │
│     │                                                         │  │
│     │  ↑↓ Navigate   Enter Select   Esc Close                │  │
│     └────────────────────────────────────────────────────────┘  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## Screen 9 — Priority Popover

```
  🚩 Priority ↓
  ┌─────────────────┐
  │ 🔴  P1 Urgent   │  ← selected = checkmark
  │ 🟠  P2 High     │
  │ 🔵  P3 Medium   │
  │ ○   No Priority │
  └─────────────────┘
```

---

## Screen 10 — Toast Notifications

```
Bottom-right corner (desktop) / bottom-center (mobile):

  ┌──────────────────────────────────┐
  │  ✓  Task completed      [Undo]  │  ← success (green left border)
  └──────────────────────────────────┘

  ┌──────────────────────────────────┐
  │  ✕  Something went wrong        │  ← error (red left border)
  └──────────────────────────────────┘

  ┌──────────────────────────────────┐
  │  ✓  Task added          [View]  │  ← info (indigo left border)
  └──────────────────────────────────┘
```

Auto-dismiss: 4 seconds. Undo available: 5 seconds.

---

## Component File Map

| Screen | React Component | File Path |
|---|---|---|
| Login | `LoginPage` | `client/src/pages/auth/Login.tsx` |
| Register | `RegisterPage` | `client/src/pages/auth/Register.tsx` |
| Main Layout | `Layout` | `client/src/components/layout/Layout.tsx` |
| Sidebar | `Sidebar` | `client/src/components/layout/Sidebar.tsx` |
| Task Item | `TaskItem` | `client/src/components/tasks/TaskItem.tsx` |
| Task List | `TaskList` | `client/src/components/tasks/TaskList.tsx` |
| Add Task Form | `AddTaskForm` | `client/src/components/tasks/AddTaskForm.tsx` |
| Task Detail Panel | `TaskDetailPanel` | `client/src/components/tasks/TaskDetailPanel.tsx` |
| Inbox View | `InboxPage` | `client/src/pages/Inbox.tsx` |
| Today View | `TodayPage` | `client/src/pages/Today.tsx` |
| Search Overlay | `SearchOverlay` | `client/src/components/SearchOverlay.tsx` |
| Toast | `Toast` | `client/src/components/ui/Toast.tsx` |
| Priority Popover | `PriorityPicker` | `client/src/components/ui/PriorityPicker.tsx` |
| Date Picker | `DatePicker` | `client/src/components/ui/DatePicker.tsx` |

---

## 11. Kanban Board View

```
┌─────────────────────────────────────────────────────────────────┐
│  ← [hamburger] TodoApp           ⌘K  🌙  [JS]                  │
├─────────────────────────────────────────────────────────────────┤
│ [Sidebar]  │ Work  ·  5 tasks          [☰ List][▦ Board] [+ Add] │
│            ├──────────────────────────────────────────────────── │
│ Inbox      │ ┌─── Backlog (3) ───┐  ┌─ In Progress (2) ─┐  ┌── Done (2) ──┐ │
│ Today  (4) │ │ [Update API docs] │  │ [Fix login bug ●] │  │ [Review PR]  │ │
│ Upcoming   │ │  P3  Jul 3  docs  │  │  P1  Jun 25 ov    │  │  P3  Work    │ │
│ Completed  │ │                   │  │                   │  │              │ │
│ ────────── │ │ [Write unit tests]│  │ [Deploy to prod]  │  │ [CI/CD setup]│ │
│ Work   (5) │ │  P2  Today  test  │  │  P1  Tomorrow     │  │  P2  devops  │ │
│ Personal(3)│ │                   │  │                   │  │              │ │
│ Shopping(1)│ │ [Code review]     │  │                   │  │              │ │
│            │ │  P3               │  │                   │  │              │ │
│ + Add proj │ │ [+ Add task]      │  │ [+ Add task]      │  │ [+ Add task] │ │
│            │ └───────────────────┘  └───────────────────┘  └──────────────┘ │
│ [JS] ←→    │                                                                  │
└────────────┴─────────────────────────────────────────────────────────────────┘
```

**Component breakdown:**
- `KanbanBoard` — horizontal flex container with overflow-x scroll
- `KanbanColumn` — fixed-width (240px) card; header shows column name + count + colored dot
- `KanbanCard` — task card with title, priority chip, due date, project label, draggable
- Drag handle: the entire card is draggable (cursor: grab)

**Interaction states:**
- Hover: card lifts 2px + accent border glow
- Dragging: card scales down slightly, column highlights as drop target
- Drop: card snaps into position with slide-up animation

---

## 12. Responsive Mobile Layout (375px)

```
┌─────────────────┐
│ ☰  TodoApp   🌙 │  ← Navbar (48px)
├─────────────────┤
│ Inbox  3 tasks  │  ← View header
│               + │
├─────────────────┤
│ ○ Buy charger   │
│   P2  Today     │
├─────────────────┤
│ ○ Update README │
│   P3  docs      │
├─────────────────┤
│ ○ Dentist call  │
│                 │
├─────────────────┤
│                 │
│                 │
│                 │
├─────────────────┤
│ ⬡  ☀  📁  ▦  ≡ │  ← Bottom tab bar (58px)
│Inbox Today Proj Brd More│
└─────────────────┘
```

**Mobile-specific behaviors:**
- Sidebar hidden by default; opens as full-height drawer from left on hamburger tap
- Dark overlay behind drawer (`rgba(0,0,0,0.5)` + backdrop-blur) — tap to close
- Add task button shows only icon (no label text) to save space
- Kanban columns scroll horizontally (min-width 210px each)
- Detail panel takes full screen width (`width: 100vw`)

---

## 13. Collapsible Sidebar (Desktop)

```
Expanded (215px):               Collapsed (52px):
┌───────────────────┐          ┌────┐
│ ☑ TodoApp       ↤ │          │ ☑  │
├───────────────────┤          ├────┤
│ VIEWS             │          │    │
│ ⬡  Inbox      3  │          │ ⬡  │
│ ☀  Today      4  │          │ ☀  │
│ 📅 Upcoming       │          │ 📅 │
│ ✓  Completed      │          │ ✓  │
│ PROJECTS          │          │    │
│ ● Work        5   │          │ ●  │
│ ● Personal    3   │          │ ●  │
│ ● Shopping    1   │          │ ●  │
├───────────────────┤          ├────┤
│ [JS] Jane Smith → │          │[JS]│
└───────────────────┘          └────┘
```

**Collapse behavior:**
- Sidebar `width` transitions from 215px → 52px with `cubic-bezier(.4,0,.2,1)`
- Labels (`si-lbl`) fade out (`opacity: 0`) — they remain in DOM for accessibility
- Counts fade out
- Section headers (`VIEWS`, `PROJECTS`) fade out
- Toggle button in footer changes icon from collapse → expand arrow
- Tooltip on hover shows item label when collapsed
