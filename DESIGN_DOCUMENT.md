# Todo App — High-Level Design Document

**Project:** AI Training by CodeEasyLabs — Todo App  
**Date:** June 2026  
**Version:** 1.0

---

## 1. Executive Summary

This document defines the architecture, features, UI/UX strategy, and technology stack for a full-stack Todo App built as a training project. The design is informed by analysis of leading apps (Todoist, TickTick, Microsoft To Do, Any.do) and current full-stack best practices (React + Node.js + PostgreSQL).

The goal is a clean, functional, and extensible app that teaches real-world engineering patterns: REST APIs, JWT auth, relational data modeling, component-based UI, and responsive design.

---

## 2. Market Research Summary

### 2.1 Top Todo Apps (2026)

| App | Strengths | Key Differentiator |
|---|---|---|
| **Todoist** | NLP input, cross-platform, ecosystem integrations | Best overall UX + AI voice (Ramble) |
| **TickTick** | Calendar, habits, Pomodoro, Kanban | Most features per dollar |
| **Microsoft To Do** | Free, Outlook integration, "My Day" view | Best for Microsoft ecosystem |
| **Any.do** | Minimalist, daily planner, AI suggestions | Simplest onboarding |
| **Things 3** | Apple-native, polished design, Areas | Best Mac/iOS native experience |

### 2.2 Universal Features Worth Implementing

1. Quick task capture (single-line input at the top)
2. Projects / Lists to group tasks
3. Priority levels (P1–P4 or High/Medium/Low/None)
4. Due dates with overdue highlighting
5. Subtasks for breaking down complex work
6. Labels/Tags for cross-project filtering
7. "My Day" / Today view for daily focus
8. Dark mode support
9. Search across all tasks
10. Drag-and-drop reordering

---

## 3. Feature Scope (Training Project)

### 3.1 MVP — Phase 1

- User registration & login (JWT auth)
- Create, Read, Update, Delete tasks
- Task title, description, due date, priority
- Mark task complete / incomplete
- "All Tasks" and "Today" views
- Persistent storage (PostgreSQL)

### 3.2 Enhanced — Phase 2

- Projects / Lists (create, rename, delete)
- Labels / Tags (color-coded, multi-tag per task)
- Subtasks (nested under a parent task)
- Filter & Sort (by date, priority, label)
- Search (across title + description)

### 3.3 Advanced — Phase 3

- Drag-and-drop reorder (within a list)
- Dark mode toggle
- User profile & avatar
- Activity log (created / updated / completed)
- Recurring tasks (daily, weekly, monthly)

---

## 4. UI/UX Design Strategy

### 4.1 Design Principles

1. **Clarity over density** — One action per screen section; no cognitive overload.
2. **Speed of capture** — Adding a task must take ≤2 interactions.
3. **Progressive disclosure** — Show title input first; expand for due date/priority on demand.
4. **Familiar patterns** — Sidebar navigation, checkbox completion, swipe-to-delete (mobile).
5. **Accessibility first** — WCAG 2.1 AA: 4.5:1 contrast, keyboard-navigable, ARIA labels.

### 4.2 Screen Layout

```
┌─────────────────────────────────────────────────┐
│  SIDEBAR                │  MAIN CONTENT AREA     │
│  ─────────────────────  │  ─────────────────────  │
│  📋 Inbox               │  [ + Add a task...    ] │
│  📅 Today               │                         │
│  📆 Upcoming            │  ── Overdue ──          │
│  ✅ Completed           │  ☐  Fix login bug    P1 │
│                         │  ── Today ──            │
│  PROJECTS               │  ☐  Write tests      P2 │
│  ─────────────────────  │  ☑  Review PR        P3 │
│  + Work                 │                         │
│  + Personal             │  ── Tomorrow ──         │
│  + Shopping             │  ☐  Deploy to prod   P1 │
└─────────────────────────────────────────────────┘
```

### 4.3 Color & Typography

| Token | Light Mode | Dark Mode |
|---|---|---|
| Background | `#FFFFFF` | `#1A1A2E` |
| Surface | `#F4F4F5` | `#16213E` |
| Primary Action | `#6366F1` (Indigo) | `#818CF8` |
| Danger / P1 | `#EF4444` | `#F87171` |
| Warning / P2 | `#F59E0B` | `#FCD34D` |
| Success | `#10B981` | `#34D399` |
| Text Primary | `#111827` | `#F9FAFB` |
| Text Muted | `#6B7280` | `#9CA3AF` |

**Font:** Inter (system-ui fallback) — 14px base, 1.5 line-height.

### 4.4 Key UX Patterns

- **Inline editing** — Click task title to edit in-place, no modal.
- **Quick add** — Press `Q` globally to focus the add-task input.
- **Keyboard shortcuts** — `Enter` to save, `Esc` to cancel, `Ctrl+/` for help.
- **Optimistic UI** — Mark complete immediately; sync to server in background.
- **Empty states** — Friendly illustration + call-to-action when list is empty.
- **Toast notifications** — Non-blocking feedback for create/update/delete actions.

---

## 5. Technical Architecture

### 5.1 System Architecture Diagram

```
┌──────────────┐     HTTPS / REST      ┌──────────────────┐
│   React SPA  │ ─────────────────────▶│  Express.js API  │
│  (Vite)      │◀─────────────────────┤  (Node.js)        │
└──────────────┘       JSON            └────────┬─────────┘
       │                                         │
   Browser                                  Prisma ORM
   (Port 5173)                                   │
                                        ┌────────▼─────────┐
                                        │   PostgreSQL DB   │
                                        │   (Port 5432)     │
                                        └──────────────────┘
```

### 5.2 Technology Stack

| Layer | Technology | Reason |
|---|---|---|
| **Frontend Framework** | React 19 + Vite | Fast dev server, component model |
| **Routing** | React Router v7 | Industry standard SPA routing |
| **State Management** | Zustand | Lightweight, no boilerplate |
| **Server State / Cache** | TanStack Query | Caching, background sync, loading states |
| **Styling** | Tailwind CSS v4 | Utility-first, fast prototyping |
| **UI Components** | shadcn/ui | Accessible, unstyled, customizable |
| **Forms** | React Hook Form + Zod | Validation + type safety |
| **Language** | TypeScript | Type safety across stack |
| **Backend Runtime** | Node.js 22 | JS full-stack, non-blocking I/O |
| **API Framework** | Express.js | Minimal, well-documented |
| **Auth** | JWT (jsonwebtoken) + bcrypt | Stateless auth, secure passwords |
| **ORM** | Prisma | Type-safe queries, easy migrations |
| **Database** | PostgreSQL 16 | Relational, ACID, free/open-source |
| **Testing (FE)** | Vitest + Testing Library | Fast, Vite-native |
| **Testing (BE)** | Jest + Supertest | API integration tests |
| **Linting** | ESLint + Prettier | Code consistency |

### 5.3 Project Folder Structure

```
todo-app/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── TaskItem.tsx
│   │   │   ├── TaskList.tsx
│   │   │   ├── AddTaskForm.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── pages/             # Route-level components
│   │   │   ├── Today.tsx
│   │   │   ├── Inbox.tsx
│   │   │   └── ProjectView.tsx
│   │   ├── hooks/             # Custom React hooks
│   │   ├── store/             # Zustand state slices
│   │   ├── api/               # Axios API client functions
│   │   ├── types/             # Shared TypeScript types
│   │   └── main.tsx
│   └── package.json
│
├── server/                    # Express backend
│   ├── src/
│   │   ├── routes/            # Express route handlers
│   │   │   ├── auth.ts
│   │   │   ├── tasks.ts
│   │   │   └── projects.ts
│   │   ├── middleware/        # Auth, error handling
│   │   ├── controllers/       # Business logic
│   │   ├── prisma/            # Schema + migrations
│   │   └── index.ts
│   └── package.json
│
└── DESIGN_DOCUMENT.md
```

---

## 6. Data Model

### 6.1 Entity Relationship Diagram

```
┌──────────┐       ┌──────────┐       ┌──────────┐
│   User   │──1:N──│  Project │──1:N──│   Task   │
└──────────┘       └──────────┘       └──────────┘
     │                                     │
     └──────────────1:N───────────────────▶│
                                           │──N:M──┐
                                      ┌────▼───┐   │
                                      │Subtask │   │
                                      └────────┘   │
                                               ┌───▼───┐
                                               │ Label │
                                               └───────┘
```

### 6.2 Core Schemas (Prisma)

```prisma
model User {
  id        Int       @id @default(autoincrement())
  email     String    @unique
  name      String
  password  String
  createdAt DateTime  @default(now())
  projects  Project[]
  tasks     Task[]
}

model Project {
  id        Int      @id @default(autoincrement())
  name      String
  color     String   @default("#6366F1")
  userId    Int
  user      User     @relation(fields: [userId], references: [id])
  tasks     Task[]
  createdAt DateTime @default(now())
}

model Task {
  id          Int       @id @default(autoincrement())
  title       String
  description String?
  completed   Boolean   @default(false)
  priority    Priority  @default(NONE)
  dueDate     DateTime?
  order       Int       @default(0)
  userId      Int
  projectId   Int?
  parentId    Int?
  user        User      @relation(fields: [userId], references: [id])
  project     Project?  @relation(fields: [projectId], references: [id])
  parent      Task?     @relation("Subtasks", fields: [parentId], references: [id])
  subtasks    Task[]    @relation("Subtasks")
  labels      Label[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}

model Label {
  id    Int    @id @default(autoincrement())
  name  String
  color String
  tasks Task[]
}

enum Priority {
  P1  // Urgent
  P2  // High
  P3  // Medium
  NONE
}
```

---

## 7. API Design

### 7.1 Auth Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user |

### 7.2 Tasks Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all tasks (filters: `?projectId`, `?today`, `?completed`) |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get single task with subtasks |
| PATCH | `/api/tasks/:id` | Update task fields |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/:id/complete` | Toggle complete |
| PATCH | `/api/tasks/reorder` | Update task order |

### 7.3 Projects Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects` | Get user's projects |
| POST | `/api/projects` | Create project |
| PATCH | `/api/projects/:id` | Rename / recolor project |
| DELETE | `/api/projects/:id` | Delete project + tasks |

---

## 8. Security Considerations

1. **Passwords** hashed with `bcrypt` (salt rounds: 12).
2. **JWT** — short expiry (15 min access token) + refresh token stored in httpOnly cookie.
3. **Authorization** — Every API request verifies the resource belongs to the authenticated user.
4. **Input validation** — Zod schemas on both client and server.
5. **SQL injection** — Prisma parameterized queries (no raw SQL).
6. **CORS** — Restricted to frontend origin only.
7. **Rate limiting** — `express-rate-limit` on auth endpoints.
8. **Helmet.js** — HTTP security headers.

---

## 9. Implementation Roadmap

| Phase | Milestone | Estimated Effort |
|---|---|---|
| **1 — Setup** | Project scaffolding, DB connection, auth endpoints | 1 day |
| **2 — Core CRUD** | Task model, REST API, basic React UI | 2 days |
| **3 — Views** | Inbox, Today, Upcoming views + filtering | 1 day |
| **4 — Projects** | Project CRUD, sidebar navigation | 1 day |
| **5 — Polish** | Subtasks, labels, drag-and-drop, dark mode | 2 days |
| **6 — Testing** | Unit tests FE + BE, integration tests | 1 day |
| **Total** | | **~8 days** |

---

## 10. References

- [Zapier — 7 Best To-Do List Apps 2026](https://zapier.com/blog/best-todo-list-apps/)
- [TaskSpot — Todoist vs TickTick vs MS To Do comparison](https://www.taskspot.app/blog/todoist-vs-ticktick-vs-microsoft-to-do-vs-google-tasks)
- [TheSoftwareScout — Best To-Do List Apps 2026](https://thesoftwarescout.com/best-to-do-list-apps-2026/)
- [FullStack Blog — Scalable React + Node.js 2025](https://www.fullstack.com/labs/resources/blog/best-practices-for-scalable-secure-react-node-js-apps-in-2025)
- [Robin Wieruch — React Tech Stack 2025](https://www.robinwieruch.de/react-tech-stack/)
- [UX Playbook — 11 UI Design Best Practices 2026](https://uxplaybook.org/articles/ui-fundamentals-best-practices-for-ux-designers)
- [TechRev — Top 10 UI/UX Best Practices 2026](https://www.techrev.us/blog/top-10-proven-ui-ux-design-best-practices-to-win-users-in-2026/)
- [Todoist Features](https://www.todoist.com/features)
