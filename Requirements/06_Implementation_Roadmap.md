# 06 — Implementation Roadmap

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Overview

The project is divided into **3 phases** with **6 milestones** totaling approximately **8 working days**. Each phase builds on the previous and produces a demonstrable, working increment.

---

## 2. Phase 1 — MVP (Days 1–4)

The goal of Phase 1 is a working full-stack app: user can register, log in, create tasks with priorities and due dates, view them in Inbox and Today views, and complete/delete them.

---

### Milestone 1 — Project Setup & Database (Day 1)

**Deliverables:**
- [ ] Create monorepo folder structure (`client/`, `server/`)
- [ ] Initialize `client/` with Vite + React + TypeScript
- [ ] Install and configure Tailwind CSS + shadcn/ui
- [ ] Initialize `server/` with Node.js + Express + TypeScript
- [ ] Set up PostgreSQL (local instance or Docker)
- [ ] Initialize Prisma, write initial schema (`User`, `Task`, `Project`, `Label`)
- [ ] Run first Prisma migration
- [ ] Confirm DB connection and Prisma client works
- [ ] Set up ESLint + Prettier + Husky pre-commit hooks
- [ ] Create `.env` files and `.gitignore`
- [ ] Initialize git repository with initial commit

**Acceptance Criteria:**
- `npm run dev` in `client/` starts Vite on port 5173
- `npm run dev` in `server/` starts Express on port 3001
- `GET /api/health` returns `{ status: "ok" }`
- Prisma Studio shows empty tables

---

### Milestone 2 — Authentication (Day 2)

**Deliverables:**
- [ ] `POST /api/auth/register` — validate input, hash password, create user, return JWT
- [ ] `POST /api/auth/login` — verify credentials, return access token + httpOnly refresh cookie
- [ ] `POST /api/auth/refresh` — validate refresh token, issue new access token
- [ ] `POST /api/auth/logout` — clear refresh cookie
- [ ] `GET /api/auth/me` — return current user from token
- [ ] Auth middleware — `verifyToken` function for protected routes
- [ ] React Login page (email + password form)
- [ ] React Register page
- [ ] Zustand `authStore` — stores user and access token
- [ ] Axios interceptor — attaches Bearer token; refreshes token on 401
- [ ] Protected route wrapper — redirects to `/login` if not authenticated
- [ ] Persist auth state across page refresh (token in memory; refresh via cookie)

**Acceptance Criteria:**
- New user can register and is automatically logged in
- Registered user can log in
- Invalid credentials show an error message
- Refresh token renews the session transparently
- Closing and reopening the browser keeps the user logged in
- Visiting a protected route while logged out redirects to `/login`

---

### Milestone 3 — Core Task CRUD (Day 3)

**Deliverables:**
- [ ] `GET /api/tasks` — list tasks for authenticated user (with filters)
- [ ] `POST /api/tasks` — create task
- [ ] `PATCH /api/tasks/:id` — update task fields
- [ ] `DELETE /api/tasks/:id` — delete task
- [ ] `PATCH /api/tasks/:id/complete` — toggle complete/incomplete
- [ ] Authorization check — user can only access their own tasks
- [ ] `TaskItem` component — checkbox, title, priority badge, due date, more menu
- [ ] `TaskList` component — grouped by Overdue / Today / Tomorrow / Later
- [ ] `AddTaskForm` component — inline expandable, title + due date + priority
- [ ] TanStack Query hooks — `useTasks`, mutations for create/update/delete/complete
- [ ] Optimistic update on complete — instant checkbox feedback, revert on error
- [ ] Toast notifications — task created / completed / deleted with Undo

**Acceptance Criteria:**
- User can add a task with title, due date, and priority
- Tasks appear in the list grouped by date
- Checkbox toggles complete state immediately (optimistic)
- Delete removes the task with an Undo toast
- All operations persist after page refresh

---

### Milestone 4 — Views & Layout (Day 4)

**Deliverables:**
- [ ] Sidebar component — Views, Projects sections, dark mode toggle, user avatar
- [ ] `Layout` wrapper — sidebar + main content area
- [ ] `Inbox` page — tasks with no project
- [ ] `Today` page — tasks due today + overdue, highlighted in red
- [ ] React Router setup — `/inbox`, `/today`, `/project/:id`, `/auth/login`, `/auth/register`
- [ ] Active sidebar item highlighting
- [ ] Responsive layout — sidebar hidden on mobile with hamburger menu
- [ ] Empty state components for Inbox and Today views

**Acceptance Criteria:**
- Sidebar shows Inbox, Today, and project list
- Navigating between views shows the correct filtered tasks
- Today view highlights overdue tasks in red
- Layout adapts correctly on mobile (375px) and desktop (1280px)

---

## 3. Phase 2 — Enhanced Features (Days 5–6)

The goal of Phase 2 is to add organizational power: projects, labels, subtasks, search, and additional views.

---

### Milestone 5 — Projects, Labels & Subtasks (Day 5)

**Deliverables:**
- [ ] `GET/POST /api/projects` and `PATCH/DELETE /api/projects/:id`
- [ ] `GET/POST /api/labels` and `PATCH/DELETE /api/labels/:id`
- [ ] Project task list — `ProjectView` page showing tasks for a specific project
- [ ] Create/rename/delete project from sidebar
- [ ] Color picker for project color
- [ ] Label assignment in AddTaskForm (multi-select dropdown)
- [ ] Label filter view — clicking a label shows all tasks with that label
- [ ] Subtask support — add subtasks to a task from the task detail panel
- [ ] `TaskDetailPanel` — slide-in right panel for viewing/editing task + subtasks
- [ ] `Upcoming` view — next 7 days grouped by day
- [ ] `Completed` view — completed tasks grouped by date

**Acceptance Criteria:**
- User can create, rename, and delete projects
- Tasks can be assigned to projects at creation or via edit
- User can create labels and assign multiple labels to a task
- Clicking a label in the sidebar shows all tasks with that label
- User can add subtasks to any task from the detail panel
- Subtasks appear indented under their parent

---

### Milestone 6 — Search, Filter & Sort (Day 6)

**Deliverables:**
- [ ] Global search (`Ctrl+K`) — searches title + description, shows results with project name
- [ ] Filter tasks by: priority, label, project, due date range
- [ ] Sort tasks by: due date (asc/desc), priority, created date, manual order
- [ ] Keyboard shortcuts wired up: `Q`, `Ctrl+K`, `Ctrl+/`, `Ctrl+Z`
- [ ] Keyboard shortcuts help modal (`Ctrl+/`)
- [ ] Unit tests — auth controller, task controller (Jest + Supertest)
- [ ] Component tests — AddTaskForm, TaskItem (Vitest + Testing Library)

**Acceptance Criteria:**
- Search returns results within 300ms as the user types
- Clicking a search result opens the task in the detail panel
- Tasks can be sorted and filtered in any list view
- All keyboard shortcuts work from any screen

---

## 4. Phase 3 — Advanced Features (Days 7–8)

The goal of Phase 3 is polish and power-user features.

---

### Day 7 — Drag-and-Drop & Dark Mode

**Deliverables:**
- [ ] Drag-and-drop task reordering within a list (using `@dnd-kit/core`)
- [ ] `PATCH /api/tasks/reorder` — persist new order to DB
- [ ] Drag-and-drop project reorder in sidebar
- [ ] Dark mode — CSS custom properties, `prefers-color-scheme` detection + manual toggle
- [ ] Dark mode persisted in `localStorage`
- [ ] Animations — task complete, delete, form expand, toast slide-in

---

### Day 8 — Recurring Tasks, Activity Log & Final Testing

**Deliverables:**
- [ ] Recurring tasks — daily/weekly/monthly/yearly options in task form
- [ ] Auto-create next recurrence on task completion
- [ ] Activity log — list of recent actions per task (created, updated, completed)
- [ ] User profile page — update name, avatar upload
- [ ] End-to-end test pass — verify all MVP flows work end-to-end
- [ ] Fix any regressions found during testing
- [ ] Final README documentation

---

## 5. Summary Table

| Phase | Milestone | Day(s) | Key Output |
|---|---|---|---|
| **1 — MVP** | Setup & Database | 1 | Running dev environment, DB connected |
| | Authentication | 2 | Register, login, JWT auth, protected routes |
| | Core Task CRUD | 3 | Create, edit, delete, complete tasks |
| | Views & Layout | 4 | Inbox, Today, Sidebar, Responsive layout |
| **2 — Enhanced** | Projects, Labels, Subtasks | 5 | Full org structure, detail panel |
| | Search, Filter, Sort | 6 | Search, filters, keyboard shortcuts, tests |
| **3 — Advanced** | Drag-and-Drop, Dark Mode | 7 | DnD reorder, full dark mode, animations |
| | Recurring, Activity, Polish | 8 | Recurring tasks, profile, final QA |

---

## 6. Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Prisma migration issues on schema change | Medium | Medium | Always use `prisma migrate dev`; never edit DB directly |
| JWT refresh token edge cases | Medium | High | Write auth integration tests in Milestone 6 |
| DnD performance with large task lists | Low | Medium | Use `@dnd-kit` virtualization; test with 100+ tasks |
| TypeScript strict-mode errors blocking progress | Medium | Low | Fix type errors incrementally; don't disable strict |
| Scope creep beyond training requirements | High | Medium | Stick to phase scope; new ideas go into Phase 3 backlog |
