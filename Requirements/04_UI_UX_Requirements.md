# 04 — UI/UX Requirements

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Layout & Navigation

### 1.1 Overall Structure

The app uses a **two-panel layout** on desktop and a **bottom tab bar** on mobile.

```
Desktop (≥ 768px)
┌───────────────────────┬──────────────────────────────────┐
│  SIDEBAR  (260px)     │  MAIN CONTENT AREA               │
│                       │                                  │
│  [Search]             │  [Page Header]                   │
│  ─────────────────    │                                  │
│  📋 Inbox          3  │  [ + Add a task...             ] │
│  📅 Today          2  │  ─────────────────────────────   │
│  📆 Upcoming          │  Overdue                         │
│  ✅ Completed         │  ☐  Fix login bug      P1  Mon   │
│                       │  ─────────────────────────────   │
│  MY PROJECTS          │  Today                           │
│  ─────────────────    │  ☐  Write tests        P2  Today │
│  ● Work            5  │  ☑  Review PR          P3  Today │
│  ● Personal        2  │                                  │
│  ● Shopping        1  │                                  │
│  + Add project        │                                  │
└───────────────────────┴──────────────────────────────────┘

Mobile (< 768px)
┌────────────────────────┐
│ [≡]  Inbox         [+] │  ← Header
├────────────────────────┤
│  ☐  Fix login bug      │
│     P1 · Yesterday     │
│  ☐  Write tests        │
│     P2 · Today         │
├────────────────────────┤
│  📋   📅   📆   👤     │  ← Bottom Tab Bar
└────────────────────────┘
```

### 1.2 Sidebar Items

| Section | Items |
|---|---|
| Views | Inbox (with unread count), Today, Upcoming |
| Projects | List of user projects with color dot and task count |
| Labels | List of user-created labels (P2) |
| Footer | Settings icon, User avatar, Dark mode toggle |

---

## 2. Design System

### 2.1 Color Palette

#### Light Mode

| Token | Hex | Usage |
|---|---|---|
| `--bg-base` | `#FFFFFF` | App background |
| `--bg-surface` | `#F4F4F5` | Sidebar, cards |
| `--bg-hover` | `#E4E4E7` | Hover state on list items |
| `--primary` | `#6366F1` | Primary buttons, active sidebar item |
| `--primary-light` | `#EEF2FF` | Active item background |
| `--danger` | `#EF4444` | P1 priority, overdue dates, delete |
| `--warning` | `#F59E0B` | P2 priority indicator |
| `--info` | `#3B82F6` | P3 priority indicator |
| `--success` | `#10B981` | Completed state, positive actions |
| `--text-primary` | `#111827` | Main text |
| `--text-secondary` | `#6B7280` | Metadata (dates, subtask count) |
| `--text-placeholder` | `#9CA3AF` | Input placeholder text |
| `--border` | `#E5E7EB` | Dividers, input borders |

#### Dark Mode

| Token | Hex | Usage |
|---|---|---|
| `--bg-base` | `#1A1A2E` | App background |
| `--bg-surface` | `#16213E` | Sidebar, cards |
| `--bg-hover` | `#1E2A45` | Hover state |
| `--primary` | `#818CF8` | Primary buttons |
| `--primary-light` | `#1E1B4B` | Active item background |
| `--danger` | `#F87171` | P1 / overdue |
| `--warning` | `#FCD34D` | P2 |
| `--info` | `#60A5FA` | P3 |
| `--success` | `#34D399` | Completed |
| `--text-primary` | `#F9FAFB` | Main text |
| `--text-secondary` | `#9CA3AF` | Metadata |
| `--border` | `#2D3748` | Dividers |

### 2.2 Typography

| Scale | Size | Weight | Usage |
|---|---|---|---|
| `text-xs` | 11px | 400 | Timestamps, sub-labels |
| `text-sm` | 13px | 400 | Task metadata, sidebar labels |
| `text-base` | 14px | 400 | Task titles, body text |
| `text-lg` | 16px | 600 | Page headers, section titles |
| `text-xl` | 20px | 700 | App name / branding |

**Font family:** `Inter, ui-sans-serif, system-ui, sans-serif`  
**Line height:** 1.5 (body), 1.2 (headings)

### 2.3 Spacing

Uses an **8px base grid**: `4, 8, 12, 16, 24, 32, 48, 64px`

### 2.4 Border Radius

| Element | Radius |
|---|---|
| Buttons | `6px` |
| Input fields | `6px` |
| Cards / modals | `10px` |
| Badges / chips | `9999px` (pill) |
| Checkboxes | `4px` |

### 2.5 Shadows

| Name | Value | Usage |
|---|---|---|
| `shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | Sidebar items on hover |
| `shadow-md` | `0 4px 6px rgba(0,0,0,0.07)` | Dropdown menus |
| `shadow-lg` | `0 10px 15px rgba(0,0,0,0.10)` | Modals, popovers |

---

## 3. Component Specifications

### 3.1 Task Item

```
┌────────────────────────────────────────────────────────────┐
│  ○  Buy groceries                            P2  Jun 28  ⋯ │
│     🏷 personal  🏷 errands                               │
└────────────────────────────────────────────────────────────┘
```

- **Checkbox** (○ / ✓): 18px circle; indigo border; fills green on complete
- **Title**: 14px, truncates with ellipsis at 1 line; strikethrough when complete
- **Priority badge**: colored dot or pill (P1=red, P2=amber, P3=blue, none=hidden)
- **Due date**: `text-sm text-secondary`; turns red when overdue
- **More menu (⋯)**: appears on hover; options: Edit, Move to project, Delete
- **Labels**: shown as small colored pills below the title

### 3.2 Add Task Input

Expandable form at the top of each task list:

```
[ + Add a task...                                           ]
─────────────────────────────────────────────────── (expanded)
[ Task title                                               ]
[ Description (optional)                                   ]
  📅 Due date   🚩 Priority   📁 Project   [Cancel] [Add Task]
```

- Clicking "+ Add a task..." expands the form inline
- `Enter` in the title field saves if description is empty; otherwise moves focus to description
- `Ctrl+Enter` saves from any field
- `Escape` collapses without saving

### 3.3 Priority Selector

Displayed as a 4-option popover:

```
┌─────────────┐
│ 🔴 P1 Urgent │
│ 🟠 P2 High   │
│ 🔵 P3 Medium │
│ ○  No Priority│
└─────────────┘
```

### 3.4 Date Picker

- Inline calendar popover
- Quick-select chips: Today, Tomorrow, Next Week
- Typing natural dates supported (P3 feature)

### 3.5 Sidebar Project Item

```
  ● Work                                               5
```
- Color dot (16px circle) in project color
- Project name (text-sm)
- Task count badge (text-xs, muted)
- Right-click or hover reveals ⋯ for Edit / Delete

---

## 4. Interaction Patterns

### 4.1 Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Q` | Open Add Task input (global) |
| `Ctrl+K` or `/` | Open search |
| `Enter` | Save task (when in add/edit mode) |
| `Ctrl+Enter` | Save from any field in the task form |
| `Escape` | Cancel edit / close modal |
| `Ctrl+Z` | Undo last completion |
| `Ctrl+/` | Open keyboard shortcuts help modal |

### 4.2 Optimistic UI

All mutating actions update the UI immediately before the server confirms:
- Marking a task complete
- Deleting a task
- Creating a task (appears with a pending indicator)

If the server returns an error, the UI reverts and a toast error is shown.

### 4.3 Toast Notifications

Non-blocking feedback for key events:

| Event | Toast Content |
|---|---|
| Task created | "Task added" |
| Task completed | "Task completed [Undo]" |
| Task deleted | "Task deleted [Undo]" |
| Project created | "Project created" |
| Error | "Something went wrong. Please try again." |

Toasts auto-dismiss after **4 seconds**. "Undo" actions available for **5 seconds**.

### 4.4 Empty States

Each view has a unique empty state with an illustration and CTA:

| View | Illustration | Message | CTA |
|---|---|---|---|
| Inbox | Inbox illustration | "Your inbox is clear!" | + Add task |
| Today | Sun illustration | "Nothing due today — enjoy your day!" | + Add task |
| Project | Folder illustration | "No tasks in this project yet" | + Add task |
| Completed | Checkmark illustration | "No completed tasks yet" | — |

---

## 5. Responsive Behavior

| Breakpoint | Layout Change |
|---|---|
| `< 640px` (mobile) | Sidebar hidden, bottom tab bar shown; single-column layout |
| `640–768px` (tablet) | Sidebar collapsible via hamburger icon |
| `≥ 768px` (desktop) | Full two-panel layout, sidebar always visible |
| `≥ 1280px` (wide) | Content area max-width capped at 800px, centered |

---

## 6. Animation & Motion

All animations respect `prefers-reduced-motion: reduce`.

| Interaction | Animation |
|---|---|
| Task completing | Checkbox fill + title fade to 50% opacity (150ms ease-out) |
| Task deletion | Slide up + fade out (200ms) |
| Sidebar collapse | Slide left (250ms ease-in-out) |
| Modal open/close | Scale + fade (150ms) |
| Toast in/out | Slide up from bottom (200ms) |
| Add task form expand | Height transition (200ms) |

---

## 9. Navbar Specification

The app has a persistent top navbar on all screen sizes.

| Property | Value |
|---|---|
| Height | 52px (desktop) / 48px (mobile) |
| Position | `sticky top: 0`, `z-index: 300` |
| Background | Semi-transparent with `backdrop-filter: blur(20px)` |

**Layout:**
```
[hamburger/toggle] [logo + app name] | [current view title (mobile only)] | [search] [theme toggle] [avatar]
```

**Navbar items:**
- **Hamburger button**: Toggles sidebar drawer on mobile; collapses/expands sidebar on desktop
- **Brand**: Tabler checkbox icon + "TodoApp" gradient text — hidden text on mobile < 480px
- **Current view title**: Shown in center on mobile only (desktop shows title in view header)
- **Search** (`⌘K`): Opens search overlay
- **Theme toggle**: Sun/moon icon — switches between dark and light theme
- **User avatar**: Opens profile/settings dropdown

---

## 10. Kanban Board View

Each view (Inbox, Today, Project) can be displayed as either a **List** or **Board (Kanban)** layout. The toggle is in the view header.

### Columns

| Column | Dot Color | Filter |
|---|---|---|
| Backlog | Gray | `task.status === 'backlog'` |
| In Progress | Violet | `task.status === 'in-progress'` |
| Done | Green | `task.status === 'done'` or `task.completed === true` |

### Task Card anatomy

```
┌─────────────────────────────┐
│ Fix login bug               │
│ [P1 urgent] [Jun 25 overdue]│
│ [Work] [backend]            │
└─────────────────────────────┘
```

- Card width: 240px (desktop), 210px (mobile — horizontal scroll)
- Hover: `translateY(-2px)` + accent border glow
- Cards are draggable via `@dnd-kit/sortable` — drag between columns changes `task.status`

### Task model addition

Add `status: 'backlog' | 'in-progress' | 'done'` to the Task model. New API endpoint:

```
PATCH /tasks/:id/status
Body: { "status": "in-progress" }
```

---

## 11. Theme System (Dark / Light)

The app supports dark and light themes toggled via the navbar button.

### Light Theme Tokens

| Token | Light Value | Usage |
|---|---|---|
| `--bg` | `#F5F4FF` | Page background |
| `--bg1` | `#FFFFFF` | Cards, sidebar |
| `--bg2` | `#EEEDFB` | Input backgrounds |
| `--t0` | `#18163A` | Primary text |
| `--t1` | `#5C5980` | Secondary text |
| `--t2` | `#A8A5C8` | Muted / hint text |
| `--p1c` | `#DC2626` | P1 urgent (darker red for light bg) |
| `--p2c` | `#D97706` | P2 high (darker amber) |
| `--p3c` | `#0284C7` | P3 medium (darker blue) |
| `--okc` | `#059669` | Success / complete |
| `--at` | `#5B21B6` | Accent text (darker violet) |

### Implementation

- Theme stored in `localStorage` and applied as `data-theme="light"` on `<html>`
- CSS custom properties on `:root` (dark default) with `[data-theme="light"]` overrides
- No JavaScript color injection — purely CSS variable switching
- `prefers-color-scheme` media query used as initial default if no stored preference

---

## 12. Responsive Layout — Updated Breakpoints

| Breakpoint | Width | Sidebar | Navbar | Navigation |
|---|---|---|---|---|
| Mobile | < 640px | Hidden (drawer via hamburger) | 48px, hamburger + title + actions | Bottom tab bar (5 items) |
| Tablet | 640–1023px | Hidden (drawer, same as mobile) | 52px | Sidebar drawer |
| Desktop | ≥ 1024px | Visible (215px), collapsible to 52px icon-only | 52px | Sidebar always present |

### Bottom Tab Bar (mobile only, < 640px)

Height: 58px. Five items:

```
[Inbox] [Today] [Projects] [Board] [More]
```

- Active item: accent color + scale(1.1) icon
- "More" opens the sidebar drawer
