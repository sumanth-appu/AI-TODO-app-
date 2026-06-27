# Todo App — Implementation Plan

**Project:** AI Training by CodeEasyLabs  
**Stack:** React 19 · Vite 6 · Express 5 · PostgreSQL 16 · Prisma 6 · TypeScript 5  
**Design references:** `DESIGN_DOCUMENT.md`, `Requirements/`, `Requirements/Low_Level_Design/`, `mockup.html`

---

## Progress Log

> Add a dated entry here every time you complete a phase or make a notable decision.

| Date | Author | Update |
|---|---|---|
| 2026-06-27 | — | Plan created. All phases at NOT STARTED. |

---

## Quick Status Dashboard

| Phase | Title | Tasks | Done | Status |
|---|---|---|---|---|
| 0 | Project Setup & Infrastructure | 14 | 0 | `NOT STARTED` |
| 1 | Database & Prisma Schema | 10 | 0 | `NOT STARTED` |
| 2 | Backend — Authentication | 15 | 0 | `NOT STARTED` |
| 3 | Backend — Tasks API | 13 | 0 | `NOT STARTED` |
| 4 | Backend — Projects & Labels API | 10 | 0 | `NOT STARTED` |
| 5 | Frontend — Auth Flow | 11 | 0 | `NOT STARTED` |
| 6 | Frontend — Layout & Navigation | 13 | 0 | `NOT STARTED` |
| 7 | Frontend — Task List Views | 15 | 0 | `NOT STARTED` |
| 8 | Frontend — Kanban Board | 11 | 0 | `NOT STARTED` |
| 9 | Frontend — Theme & Responsive | 9 | 0 | `NOT STARTED` |
| 10 | Enhanced — Projects, Labels & Search UI | 14 | 0 | `NOT STARTED` |
| 11 | Advanced — DnD, Subtasks & Recurring | 11 | 0 | `NOT STARTED` |
| 12 | MCP Server | 12 | 0 | `NOT STARTED` |
| 13 | Testing & Production | 12 | 0 | `NOT STARTED` |
| | **TOTAL** | **160** | **0** | |

---

## Status Key

| Symbol | Meaning |
|---|---|
| `[ ]` | Not Started |
| `[~]` | In Progress |
| `[x]` | Completed |
| `[!]` | Blocked — see Comments |

---

---

## Phase 0 — Project Setup & Infrastructure

> **Status:** `NOT STARTED` · **Progress:** 0 / 14 · **Ref:** `LLD/08_Project_Setup.md`

**Goal:** A working dev environment with both dev servers running, the database connected, and tooling configured. No features yet — just a solid foundation.

---

- [ ] **P0-01** — Create root folder `todo-app/` containing `client/`, `server/`, and `Requirements/` subdirectories  
  **Test:** `ls todo-app/` shows `client/`, `server/`, `Requirements/`  
  **Comments:** —

- [ ] **P0-02** — Initialize Vite + React + TypeScript client: `npm create vite@latest client -- --template react-ts`  
  **Test:** `npm run dev --prefix client` starts on port 5173, browser shows React welcome page  
  **Comments:** —

- [ ] **P0-03** — Install all client dependencies (react-router-dom v7, zustand v5, @tanstack/react-query v5, axios, react-hook-form, zod, @hookform/resolvers, date-fns, @dnd-kit/core, @dnd-kit/sortable, @tabler/icons-react)  
  **Test:** `npm ls --prefix client` lists all packages without peer-dep errors  
  **Comments:** Exact versions in `LLD/08_Project_Setup.md §2`

- [ ] **P0-04** — Install and configure Tailwind CSS v4 + `@tailwindcss/vite` plugin in client  
  **Test:** Add `class="text-red-500"` to `App.tsx` — red text appears in browser  
  **Comments:** Tailwind v4 uses `@import "tailwindcss"` in CSS, not a config file

- [ ] **P0-05** — Add path alias `@/*` → `./src/*` in `client/tsconfig.json` and `client/vite.config.ts`  
  **Test:** Import `import { foo } from '@/lib/foo'` resolves without error in `tsc --noEmit`  
  **Comments:** —

- [ ] **P0-06** — Configure Vite dev-proxy: `/api` → `http://localhost:3001` in `vite.config.ts`  
  **Test:** `curl http://localhost:5173/api/health` returns the same response as `http://localhost:3001/api/health`  
  **Comments:** Avoids CORS issues in development

- [ ] **P0-07** — Initialize Express + TypeScript server: `npm init -y` in `server/`, install all server dependencies (express v5, @prisma/client, prisma, jsonwebtoken, bcrypt, zod, helmet, cors, cookie-parser, express-rate-limit, tsx, @types/*)  
  **Test:** `npm run dev --prefix server` starts on port 3001  
  **Comments:** Exact versions in `LLD/08_Project_Setup.md §3`

- [ ] **P0-08** — Create `server/src/index.ts` with Express app: `helmet`, `cors`, `express.json`, `cookieParser`, and `GET /api/health` route  
  **Test:** `curl http://localhost:3001/api/health` → `{ "status": "ok" }`  
  **Comments:** —

- [ ] **P0-09** — Create Docker Compose file at project root for PostgreSQL 16 Alpine  
  **Test:** `docker-compose up -d db` starts a container; `docker ps` shows it healthy on port 5432  
  **Comments:** See `LLD/08_Project_Setup.md §10` for the YAML

- [ ] **P0-10** — Create `server/.env.example` and `client/.env.example`, copy to `.env`; fill in `DATABASE_URL` and generate JWT secrets with `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`  
  **Test:** `cat server/.env` contains non-empty `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`  
  **Comments:** NEVER commit `.env` files

- [ ] **P0-11** — Create `.gitignore` at project root covering `node_modules/`, `dist/`, `.env`, `*.db`  
  **Test:** `git status` does not show any `node_modules` or `.env` files as untracked  
  **Comments:** —

- [ ] **P0-12** — Initialize git repository with initial commit  
  **Test:** `git log --oneline` shows exactly one commit with all scaffold files  
  **Comments:** —

- [ ] **P0-13** — Configure ESLint + Prettier for both `client/` and `server/`  
  **Test:** `npm run lint --prefix client` and `npm run lint --prefix server` both exit 0 on the fresh scaffold  
  **Comments:** —

- [ ] **P0-14** — Run the full first-run setup end-to-end from scratch (clean state) following `LLD/08_Project_Setup.md §9`  
  **Test:** All 4 milestone criteria pass: Vite on :5173, Express on :3001, `/api/health` returns OK, Prisma Studio opens (even before schema)  
  **Comments:** Treat this as a smoke test of the whole setup

**Phase 0 Notes:**
> _(Add any setup-specific decisions, blocked items, or environment notes here as you work through this phase.)_

---

---

## Phase 1 — Database & Prisma Schema

> **Status:** `NOT STARTED` · **Progress:** 0 / 10 · **Ref:** `LLD/03_Database_Design.md`

**Goal:** A fully-defined and migrated database schema. All five tables created with correct relationships, enums, and indexes. Seed data working.

---

- [ ] **P1-01** — Run `npx prisma init` inside `server/`; update `DATABASE_URL` in `schema.prisma` datasource block  
  **Test:** `npx prisma db pull` (or just validate) exits 0; `prisma/schema.prisma` exists  
  **Comments:** —

- [ ] **P1-02** — Define `User` model in `schema.prisma` (id, name, email unique, passwordHash, avatarUrl, createdAt, updatedAt)  
  **Test:** `npx prisma validate` exits 0  
  **Comments:** See `LLD/03_Database_Design.md §3` for full DDL

- [ ] **P1-03** — Define `Project` model (id, name, color, orderIndex, userId FK, createdAt, updatedAt) with relation to User  
  **Test:** `npx prisma validate` exits 0  
  **Comments:** —

- [ ] **P1-04** — Define enums: `Priority` (P1 / P2 / P3 / NONE), `Recurring` (DAILY / WEEKLY / MONTHLY / YEARLY), `TaskStatus` (BACKLOG / IN_PROGRESS / DONE)  
  **Test:** `npx prisma validate` exits 0; all three enums visible in generated client types  
  **Comments:** `TaskStatus` is new — required for Kanban board (see `LLD/07_Frontend_Components.md §10`)

- [ ] **P1-05** — Define `Task` model (id, title, description, completed, completedAt, priority, status, dueDate, orderIndex, recurring, userId FK, projectId FK nullable, parentId FK self-ref nullable, createdAt, updatedAt)  
  **Test:** `npx prisma validate` exits 0  
  **Comments:** Self-referencing `parentId` enables subtasks. `status` default is `BACKLOG`

- [ ] **P1-06** — Define `Label` model and `_LabelToTask` implicit M:N join (id, name, color, userId FK)  
  **Test:** `npx prisma validate` exits 0  
  **Comments:** Use `@@relation` to scope labels to the user

- [ ] **P1-07** — Add indexes to schema: `@@index([userId])` on Task, `@@index([userId, dueDate])` on Task, `@@index([userId])` on Project, `@@unique([email])` on User  
  **Test:** `npx prisma validate` exits 0  
  **Comments:** See full index list in `LLD/03_Database_Design.md §5`

- [ ] **P1-08** — Run first migration: `npx prisma migrate dev --name init`  
  **Test:** `docker exec` into Postgres and `\dt` shows 5 tables: `User`, `Task`, `Project`, `Label`, `_LabelToTask`  
  **Comments:** —

- [ ] **P1-09** — Create `server/lib/prisma.ts` singleton (prevents multiple PrismaClient instances in dev)  
  **Test:** Import `prisma` from `@/lib/prisma` in a test file — no "multiple PrismaClient instances" warning in console  
  **Comments:** Standard pattern: `global.__prisma ?? new PrismaClient()`

- [ ] **P1-10** — Write seed script `server/prisma/seed.ts`: create 1 test user, 3 projects, 10 tasks with various priorities/statuses/due dates, 3 labels  
  **Test:** `npm run db:seed --prefix server` exits 0; Prisma Studio shows populated rows  
  **Comments:** Seed user email: `demo@test.com`, password: `password123` (hashed with bcrypt)

**Phase 1 Notes:**
> _(Record migration decisions and schema changes here.)_

---

---

## Phase 2 — Backend: Authentication

> **Status:** `NOT STARTED` · **Progress:** 0 / 15 · **Ref:** `LLD/04_Authentication.md`, `LLD/06_API_Design.md §3`

**Goal:** Secure JWT two-token auth with register, login, refresh, logout, and a working auth middleware.

---

- [ ] **P2-01** — Create `server/src/lib/jwt.ts`: `signAccessToken(userId)`, `signRefreshToken(userId)`, `verifyAccessToken(token)`, `verifyRefreshToken(token)` using `jsonwebtoken`  
  **Test:** Unit test: `verifyAccessToken(signAccessToken(1))` returns `{ userId: 1 }`; expired token throws `TokenExpiredError`  
  **Comments:** Access token: 15m expiry. Refresh token: 7d expiry. See `LLD/04_Authentication.md §2`

- [ ] **P2-02** — Create `server/src/lib/bcrypt.ts`: `hashPassword(plain)` with 12 salt rounds, `comparePassword(plain, hash)` with constant-time comparison  
  **Test:** Unit test: `comparePassword('secret', await hashPassword('secret'))` resolves `true`; `comparePassword('wrong', hash)` resolves `false`  
  **Comments:** Constant-time comparison prevents timing attacks

- [ ] **P2-03** — Create `server/src/lib/cookies.ts`: export `refreshCookieOptions` (httpOnly, sameSite: 'Strict', path: '/api/auth', maxAge: 7 days, secure in production)  
  **Test:** Log `refreshCookieOptions` in test — `httpOnly: true`, `sameSite: 'Strict'`  
  **Comments:** `secure` must be `process.env.NODE_ENV === 'production'` to work locally

- [ ] **P2-04** — Write Zod schema `registerSchema` (name: min 2, email: valid email, password: min 8 chars) in `server/src/schemas/auth.schema.ts`  
  **Test:** `registerSchema.safeParse({ name: 'J', email: 'bad', password: '1' })` returns `success: false` with 3 issues  
  **Comments:** —

- [ ] **P2-05** — Write Zod schema `loginSchema` (email, password required) in the same file  
  **Test:** `loginSchema.safeParse({})` returns `success: false`  
  **Comments:** —

- [ ] **P2-06** — Create `server/src/middleware/auth.middleware.ts`: `authenticate` function reads `Authorization: Bearer <token>`, calls `verifyAccessToken`, sets `req.userId`; returns 401 if missing or invalid  
  **Test:** Request with no header → 401 `UNAUTHORIZED`. Request with valid token → `req.userId` is set and `next()` called  
  **Comments:** Extend Express `Request` type to add `userId: number`

- [ ] **P2-07** — Implement `POST /api/auth/register` controller: validate body, check email uniqueness (409 `EMAIL_TAKEN`), hash password, create user, sign both tokens, set refresh cookie, return `{ data: { user, accessToken } }`  
  **Test:** `POST /api/auth/register` with valid body → `201` response, `Set-Cookie: refreshToken` header present  
  **Comments:** —

- [ ] **P2-08** — Implement `POST /api/auth/login` controller: validate body, find user by email, compare password (401 `INVALID_CREDENTIALS` on mismatch), sign tokens, set cookie, return user + accessToken  
  **Test:** Valid credentials → `200` + cookie. Wrong password → `401`. Non-existent email → `401`  
  **Comments:** Return the same error message for both wrong email and wrong password (security)

- [ ] **P2-09** — Implement `POST /api/auth/refresh` controller: read `refreshToken` cookie, verify with `verifyRefreshToken`, sign new access token, return `{ data: { accessToken } }`  
  **Test:** Request with valid cookie → `200` + new accessToken. Expired/missing cookie → `401 TOKEN_EXPIRED`  
  **Comments:** —

- [ ] **P2-10** — Implement `POST /api/auth/logout` controller: clear the `refreshToken` cookie, return `204`  
  **Test:** After logout, cookie is cleared (check `Set-Cookie` header sets `Max-Age=0`)  
  **Comments:** —

- [ ] **P2-11** — Implement `GET /api/auth/me` controller: protected route, return `{ data: { user } }` from `req.userId` via Prisma  
  **Test:** Valid token → `200` with user object. No token → `401`  
  **Comments:** Exclude `passwordHash` from the Prisma select

- [ ] **P2-12** — Apply `express-rate-limit` to all `/api/auth/*` routes: 10 requests / minute per IP  
  **Test:** Send 11 `POST /api/auth/login` requests in rapid succession → 12th returns `429`  
  **Comments:** —

- [ ] **P2-13** — Create `server/src/routes/auth.routes.ts` and register all 5 auth routes on the Express app  
  **Test:** All 5 endpoints return the correct response codes (even just for missing-body cases)  
  **Comments:** Mount at `/api/auth` in `server/src/index.ts`

- [ ] **P2-14** — Create `server/src/middleware/error.middleware.ts`: global Express error handler that returns `{ error: { code, message } }` for all unhandled errors  
  **Test:** Throw a new Error from a route → response is `500` with `{ error: { code: 'INTERNAL_ERROR' } }`  
  **Comments:** Must be the LAST middleware registered

- [ ] **P2-15** — Full auth integration test (manual with curl or REST client): register → login → call `/me` with token → refresh → logout → call `/me` again  
  **Test:** Full sequence completes without errors; final `/me` call returns `401` after logout  
  **Comments:** Document the curl commands or save a Postman collection

**Phase 2 Notes:**
> _(Record any security decisions or edge cases discovered during implementation.)_

---

---

## Phase 3 — Backend: Tasks API

> **Status:** `NOT STARTED` · **Progress:** 0 / 13 · **Ref:** `LLD/06_API_Design.md §4`

**Goal:** Full task CRUD with filters, authorization enforcement, status endpoint (for Kanban), and reorder endpoint.

---

- [ ] **P3-01** — Write Zod schemas in `server/src/schemas/task.schema.ts`: `createTaskSchema` (title required, description, dueDate, priority, projectId, parentId optional), `updateTaskSchema` (all optional), `completeSchema` ({ completed: boolean }), `statusSchema` ({ status: TaskStatus }), `reorderSchema` ({ ids: number[] })  
  **Test:** `createTaskSchema.safeParse({})` → `success: false` (title required). `createTaskSchema.safeParse({ title: 'x' })` → `success: true`  
  **Comments:** —

- [ ] **P3-02** — Implement `GET /api/tasks` controller: fetch tasks for `req.userId` with optional query filters: `today` (due today + overdue), `upcoming` (next 7 days), `completed`, `projectId`, `priority`, `limit` (default 50), `cursor` (pagination)  
  **Test:** `GET /api/tasks?today=true` returns only tasks with `dueDate <= today` that are not completed. `GET /api/tasks?projectId=1` returns only tasks in project 1  
  **Comments:** Use Prisma `where` clauses. `today` filter: `dueDate: { lte: endOfToday() }`

- [ ] **P3-03** — Implement `POST /api/tasks` controller: validate body, check `projectId` ownership if provided (404 `PROJECT_NOT_FOUND`), create task with `userId: req.userId`, return 201 with full task (include project, labels, subtasks)  
  **Test:** `POST /api/tasks` with `{ "title": "Test" }` → `201` with task object containing `id`, `status: "BACKLOG"`, `completed: false`  
  **Comments:** —

- [ ] **P3-04** — Implement `GET /api/tasks/:id` controller: fetch single task with subtasks populated; 403 if task.userId !== req.userId; 404 if not found  
  **Test:** Fetch own task → `200`. Fetch another user's task → `403`. Fetch non-existent → `404`  
  **Comments:** —

- [ ] **P3-05** — Implement `PATCH /api/tasks/:id` controller: validate partial body, check ownership, update task fields, return updated task  
  **Test:** Update `title` → response contains new title. Update `priority` → response contains new priority  
  **Comments:** Do NOT reset `status` or `completed` via this endpoint (use dedicated endpoints)

- [ ] **P3-06** — Implement `DELETE /api/tasks/:id` controller: check ownership, delete task (Prisma cascade deletes subtasks), return 204  
  **Test:** Delete task with subtasks → parent and all subtasks removed (verify with GET). Return `204` no content  
  **Comments:** —

- [ ] **P3-07** — Implement `PATCH /api/tasks/:id/complete` controller: accepts `{ completed: boolean }`, toggles `completed` and sets `completedAt`, updates `status` to `DONE`/`BACKLOG` accordingly; if task has `recurring` set and `completed: true`, create next recurrence (stub for now)  
  **Test:** Complete a task → `completed: true`, `completedAt` is set, `status: "DONE"`. Un-complete → reversed  
  **Comments:** —

- [ ] **P3-08** — Implement `PATCH /api/tasks/:id/status` controller: accepts `{ status: TaskStatus }`, updates task status (BACKLOG / IN_PROGRESS / DONE); if status is DONE, also sets `completed: true`  
  **Test:** `PATCH /tasks/4/status` with `{ "status": "IN_PROGRESS" }` → task has `status: "IN_PROGRESS"`, `completed: false`  
  **Comments:** This is the Kanban drag-and-drop endpoint

- [ ] **P3-09** — Implement `PATCH /api/tasks/reorder` controller: accepts `{ ids: number[] }`, verifies all IDs belong to `req.userId`, bulk-updates `orderIndex` to array position  
  **Test:** Send `{ ids: [5, 2, 8] }` → task 5 has `orderIndex: 0`, task 2 has `orderIndex: 1`, task 8 has `orderIndex: 2`  
  **Comments:** Use Prisma `$transaction` for atomicity. Route must be registered BEFORE `/:id`

- [ ] **P3-10** — Create `server/src/routes/tasks.routes.ts`: mount all task routes under `/api/tasks`, apply `authenticate` middleware to all  
  **Test:** All task routes return 401 with no auth token  
  **Comments:** Order matters: `PATCH /reorder` must come before `PATCH /:id`

- [ ] **P3-11** — Authorization test: create a second test user; attempt to GET, PATCH, DELETE, and complete the first user's tasks as the second user  
  **Test:** All cross-user attempts return `403 FORBIDDEN`  
  **Comments:** This is a critical security test

- [ ] **P3-12** — Verify `GET /tasks` includes and sorts by `orderIndex ASC` (then `createdAt` as tiebreaker)  
  **Test:** Create 3 tasks → reorder via P3-09 → GET tasks → returned in new order  
  **Comments:** —

- [ ] **P3-13** — Verify cascade: delete a project → all its tasks are deleted  
  **Test:** Create project with 5 tasks → delete project → `GET /tasks?projectId=<id>` returns empty array  
  **Comments:** Defined at DB level via Prisma `onDelete: Cascade` on Task.project relation

**Phase 3 Notes:**
> _(Record filter query edge cases or pagination decisions here.)_

---

---

## Phase 4 — Backend: Projects & Labels API

> **Status:** `NOT STARTED` · **Progress:** 0 / 10 · **Ref:** `LLD/06_API_Design.md §5, §6`

**Goal:** Full CRUD for projects and labels, with task association for labels.

---

- [ ] **P4-01** — Write Zod schemas `createProjectSchema` (name: min 2, color: hex string), `updateProjectSchema` (all optional) in `server/src/schemas/project.schema.ts`  
  **Test:** `createProjectSchema.safeParse({ name: 'X', color: '#6366F1' })` → `success: true`  
  **Comments:** —

- [ ] **P4-02** — Implement `GET /api/projects`: return all projects for `req.userId` ordered by `orderIndex`, include `_count.tasks` for badge display  
  **Test:** Returns array with `taskCount` field on each project  
  **Comments:** —

- [ ] **P4-03** — Implement `POST /api/projects`: validate body, create project with `userId: req.userId` and `orderIndex` = current count  
  **Test:** Create project → `201` with new project. Create 51st project → `400` (max 50)  
  **Comments:** Enforce 50-project limit per `FR-PROJ-01`

- [ ] **P4-04** — Implement `PATCH /api/projects/:id`: validate ownership, update `name`/`color`/`orderIndex`  
  **Test:** Rename project → GET projects shows new name  
  **Comments:** —

- [ ] **P4-05** — Implement `DELETE /api/projects/:id`: validate ownership, delete (cascade deletes tasks)  
  **Test:** Delete project with 3 tasks → `GET /tasks?projectId=<id>` returns empty; project gone from GET /projects  
  **Comments:** —

- [ ] **P4-06** — Create `server/src/routes/projects.routes.ts` and register in `index.ts`  
  **Test:** All project routes return 401 with no auth token  
  **Comments:** —

- [ ] **P4-07** — Implement `GET/POST/PATCH/DELETE /api/labels`: same pattern as projects; label names scoped to user  
  **Test:** Create label → `201`. Assign label IDs to task via `POST /tasks` → label chips show on task  
  **Comments:** Labels are assigned via `labelIds: number[]` in the task create/update body

- [ ] **P4-08** — Implement label DELETE: remove label from all tasks (disconnect in Prisma M:N), then delete label  
  **Test:** Assign label to 3 tasks → delete label → all 3 tasks still exist, label chip gone from each  
  **Comments:** Use `prisma.task.updateMany({ data: { labels: { disconnect: { id: labelId } } } })`

- [ ] **P4-09** — Create `server/src/routes/labels.routes.ts` and register in `index.ts`  
  **Test:** All label routes return 401 with no auth token  
  **Comments:** —

- [ ] **P4-10** — Full backend integration test: use seed data to test all project + label endpoints in sequence (create → read → update → assign label to task → delete)  
  **Test:** Full sequence completes without errors; task returned by GET shows correct project and labels  
  **Comments:** —

**Phase 4 Notes:**
> _(Record any label scope or multi-user isolation decisions here.)_

---

---

## Phase 5 — Frontend: Auth Flow

> **Status:** `NOT STARTED` · **Progress:** 0 / 11 · **Ref:** `LLD/04_Authentication.md §5–7`, `LLD/07_Frontend_Components.md §6`

**Goal:** Login and register pages with form validation, Zustand auth store, Axios interceptors, and protected routing.

---

- [ ] **P5-01** — Create `client/src/store/authStore.ts` (Zustand): state: `user`, `accessToken`; actions: `setAuth(user, token)`, `clearAuth()`, `getToken()`  
  **Test:** `useAuthStore.getState().setAuth(mockUser, 'token123')` → `getToken()` returns `'token123'`  
  **Comments:** Access token lives ONLY in memory (never localStorage) per security design

- [ ] **P5-02** — Create `client/src/lib/axiosClient.ts`: Axios instance with `baseURL: '/api'`; request interceptor attaches `Authorization: Bearer <token>`; response interceptor catches 401, calls `POST /auth/refresh`, retries original request  
  **Test:** Make authenticated API call with an expired token → interceptor refreshes silently → original call succeeds  
  **Comments:** Use a flag to prevent refresh loop if refresh itself fails. See `LLD/04_Authentication.md §6`

- [ ] **P5-03** — Create `client/src/lib/queryClient.ts`: TanStack Query `QueryClient` singleton with default `staleTime: 30_000` and `retry: 1`  
  **Test:** Import `queryClient` in two files → same instance (referential equality)  
  **Comments:** —

- [ ] **P5-04** — Create `client/src/api/auth.ts`: `login(email, password)`, `register(name, email, password)`, `logout()`, `refreshToken()`, `getMe()` functions using `axiosClient`  
  **Test:** `login('demo@test.com', 'password123')` returns `{ user, accessToken }` (with seed data running)  
  **Comments:** —

- [ ] **P5-05** — Create `client/src/hooks/useAuth.ts`: wraps TanStack Query `useQuery` for `/auth/me` and exposes login/register/logout mutations  
  **Test:** `useAuth().user` is populated after a successful login call  
  **Comments:** —

- [ ] **P5-06** — Create `client/src/pages/auth/Login.tsx`: form with email + password fields using `react-hook-form` + Zod resolver; shows field-level errors; submits via `useAuth().login`  
  **Test:** Submit blank form → both fields show "Required" error without API call. Submit wrong credentials → inline error message from API  
  **Comments:** —

- [ ] **P5-07** — Create `client/src/pages/auth/Register.tsx`: form with name, email, password, confirm-password; same RHF + Zod pattern  
  **Test:** Password mismatch → "Passwords do not match" error before submit. Existing email → inline `EMAIL_TAKEN` error  
  **Comments:** —

- [ ] **P5-08** — Create `client/src/components/layout/ProtectedRoute.tsx`: checks `useAuthStore().user`; renders children if authenticated; redirects to `/login` otherwise  
  **Test:** Unauthenticated visit to `/inbox` → browser redirected to `/login`  
  **Comments:** —

- [ ] **P5-09** — Wire React Router v7 routes in `client/src/App.tsx`: `/login`, `/register` (public), `/` redirect to `/inbox`, all other routes wrapped in `ProtectedRoute`  
  **Test:** Navigation between `/login` and `/register` works. `/inbox` without auth → `/login`  
  **Comments:** Use `createBrowserRouter` from react-router-dom v7

- [ ] **P5-10** — Implement session persistence on page load: on app mount, call `POST /auth/refresh` to restore access token from cookie; populate `authStore` if successful; redirect to `/login` if not  
  **Test:** Log in → hard-refresh browser → still authenticated (no redirect to login)  
  **Comments:** Run this before rendering routes (in `App.tsx` or a top-level component)

- [ ] **P5-11** — Full auth UI flow test: open browser → register new user → redirected to /inbox → hard refresh → still on /inbox → logout from sidebar → on /login  
  **Test:** All steps complete without errors or broken redirects  
  **Comments:** —

**Phase 5 Notes:**
> _(Record any session restoration or token refresh edge cases discovered.)_

---

---

## Phase 6 — Frontend: Layout & Navigation

> **Status:** `NOT STARTED` · **Progress:** 0 / 13 · **Ref:** `LLD/07_Frontend_Components.md §1–3`, `mockup.html`

**Goal:** Responsive shell: sticky navbar, collapsible sidebar (desktop) / drawer (mobile), bottom tab bar (mobile), and the main content area.

---

- [ ] **P6-01** — Create `client/src/store/uiStore.ts` (Zustand): state: `sidebarOpen` (mobile drawer), `sidebarCollapsed` (desktop icon-only), `openTaskId`, `searchOpen`, `theme`, `viewMode`; actions: `toggleSidebar`, `closeSidebar`, `collapseSidebar`, `openTask`, `closeTask`, `openSearch`, `setTheme`, `setViewMode`  
  **Test:** `toggleSidebar()` flips `sidebarOpen`. `collapseSidebar()` flips `sidebarCollapsed`  
  **Comments:** —

- [ ] **P6-02** — Create `client/src/index.css`: import Tailwind, define all CSS custom properties (dark theme defaults, `[data-theme="light"]` overrides) matching `Requirements/04_UI_UX_Requirements.md §3` and `§11`  
  **Test:** View app in browser — background is `#07060E`. Toggle `data-theme="light"` on `<html>` in devtools — background changes to `#F5F4FF`  
  **Comments:** CSS variables are the single source of truth for theming

- [ ] **P6-03** — Create `client/src/components/layout/Navbar.tsx`: fixed top bar (52px) with hamburger toggle | brand logo+name | view title (mobile only) | search icon | theme toggle | user avatar; reads from `uiStore`  
  **Test:** At 375px: brand name hidden, view title visible in center. At 1024px+: brand name visible, view title hidden  
  **Comments:** See wireframe in `mockup.html` navbar section

- [ ] **P6-04** — Create `client/src/components/ui/ThemeToggle.tsx`: button that toggles `data-theme` on `<html>` and saves to `localStorage`; reads initial preference from `localStorage` → system `prefers-color-scheme` → default dark  
  **Test:** Click toggle → theme changes immediately. Refresh page → theme persists  
  **Comments:** —

- [ ] **P6-05** — Create `client/src/components/layout/Sidebar.tsx`: Views section (Inbox, Today, Upcoming, Completed) + Projects section (dynamic list from `useProjects`) + footer (avatar, user name, collapse button); applies `sidebar-collapsed` class when `uiStore.sidebarCollapsed`  
  **Test:** Desktop: sidebar shows full labels and counts at 215px. Click collapse → width animates to 52px, labels fade out  
  **Comments:** See ASCII wireframe in `LLD/01_UI_Mockups.md §13`

- [ ] **P6-06** — Sidebar mobile drawer behavior: when viewport < 1024px, sidebar is `position: fixed`, `transform: translateX(-100%)` by default; `transform: translateX(0)` when `sidebarOpen === true`; dark overlay behind it  
  **Test:** At 768px: tap hamburger → sidebar slides in. Tap overlay → sidebar closes  
  **Comments:** Overlay click handler calls `uiStore.closeSidebar()`

- [ ] **P6-07** — Create `client/src/components/layout/BottomTabBar.tsx`: visible only on mobile (< 640px via Tailwind `sm:hidden`); 5 tabs: Inbox, Today, Projects, Board, More  
  **Test:** At 375px: bottom tab bar visible. At 640px+: hidden  
  **Comments:** "Board" tab calls `setViewMode('kanban')`. "More" tab calls `toggleSidebar()`

- [ ] **P6-08** — Create `client/src/components/layout/Layout.tsx`: composes Navbar + sidebar overlay + Sidebar + `<main>` + TaskDetailPanel (Phase 7) + ToastContainer + SearchOverlay (Phase 10) + BottomTabBar; passes `sb-col` and `sb-open` classes to root element from `uiStore`  
  **Test:** All layout pieces render. Collapsing sidebar shifts main content left. Detail panel (stubbed) pushes main content left on desktop  
  **Comments:** —

- [ ] **P6-09** — Integrate `Layout` into React Router: all protected routes render inside `<Layout />`  
  **Test:** Navigating to `/inbox` shows the navbar, sidebar, and main content area (empty for now)  
  **Comments:** —

- [ ] **P6-10** — Active sidebar item highlighting: sidebar item for the current route is highlighted with accent color and left border  
  **Test:** Navigate to Today → Today item highlighted. Navigate to a project → that project highlighted  
  **Comments:** Use React Router `useMatch` or `NavLink` with `isActive`

- [ ] **P6-11** — Task count badges on sidebar items: Inbox, Today, and each project show live task counts  
  **Test:** Inbox shows the correct count of tasks with no project. Completing a task decrements the count immediately  
  **Comments:** Read counts from TanStack Query cache; update optimistically on complete

- [ ] **P6-12** — Add `<head>` metadata: set `<title>` to `"<ViewName> — TodoApp"` on each navigation  
  **Test:** Browser tab shows "Inbox — TodoApp" on /inbox and "Today — TodoApp" on /today  
  **Comments:** Use `react-router-dom`'s `<title>` element or a custom `usePageTitle` hook

- [ ] **P6-13** — Responsive layout full test: manually test all breakpoints (375px, 640px, 768px, 1024px, 1280px, 1440px) against the mockup  
  **Test:** At each breakpoint: sidebar behavior, bottom tabs, font sizes, and spacing all match `mockup.html`  
  **Comments:** —

**Phase 6 Notes:**
> _(Record any responsive breakpoint adjustments here.)_

---

---

## Phase 7 — Frontend: Task List Views

> **Status:** `NOT STARTED` · **Progress:** 0 / 15 · **Ref:** `LLD/07_Frontend_Components.md §4–5`, `LLD/01_UI_Mockups.md §3–7`

**Goal:** Full task CRUD UI: task items, list groups, add form, detail panel, and all four list-mode views (Inbox, Today, Upcoming, Completed).

---

- [ ] **P7-01** — Create `client/src/api/tasks.ts`: `listTasks(filters)`, `createTask(body)`, `getTask(id)`, `updateTask(id, body)`, `deleteTask(id)`, `completeTask(id, completed)`, `updateTaskStatus(id, status)`, `reorderTasks(ids)` using `axiosClient`  
  **Test:** `listTasks({ today: true })` returns correct tasks from seed data  
  **Comments:** —

- [ ] **P7-02** — Create `client/src/hooks/useTasks.ts`: `useQuery` for task list with filters; `useMutation` for create, update, delete, complete — with optimistic updates for complete and delete  
  **Test:** Optimistic complete: click checkbox → task strikes through instantly before server responds. On error: task un-strikes  
  **Comments:** See optimistic update pattern in `LLD/07_Frontend_Components.md §5`

- [ ] **P7-03** — Create `client/src/components/tasks/TaskItem.tsx`: renders checkbox (with priority color ring), title (struck if done), priority chip, due date chip (red if overdue, green if today), label chips, hover context menu (edit / delete / detail)  
  **Test:** P1 task: checkbox ring is red and pulses. Overdue due date: chip is red. Completed task: title struck-through, slightly faded  
  **Comments:** Click anywhere on item → opens detail panel. Click checkbox → toggles complete

- [ ] **P7-04** — Create `client/src/components/tasks/TaskGroup.tsx`: group header (label, task count, divider) + list of `TaskItem` components  
  **Test:** Group header "Overdue" renders with red accent when passed `isOverdue: true`  
  **Comments:** —

- [ ] **P7-05** — Create `client/src/components/tasks/TaskList.tsx`: receives tasks + view name, builds groups (Overdue / Today / Tomorrow / This Week / Later), renders `TaskGroup` for each  
  **Test:** Pass 5 tasks with different due dates → correct group headings appear; each task in the right group  
  **Comments:** —

- [ ] **P7-06** — Create `client/src/components/tasks/AddTaskForm.tsx`: inline expandable form (not a modal); fields: title (required), due date picker, priority selector, project selector; saves on Enter or "Add" button; cancels on Escape or "Cancel"  
  **Test:** Press `Q` → form expands. Enter title + press Enter → task created, form clears. Press Escape → form closes without saving  
  **Comments:** See wireframe `LLD/01_UI_Mockups.md §4`. Form expands inline in the task list

- [ ] **P7-07** — Create `client/src/components/tasks/TaskDetailPanel.tsx`: slide-in panel from right (300px desktop, full-screen mobile); shows title (editable), description (editable), due date, priority, project, status, subtask list (Phase 11), delete button; close on "Back" or Escape  
  **Test:** Click task → panel slides in. Edit title inline → PATCH saved on blur. Click "Delete" → confirmation → task removed → panel closes  
  **Comments:** See wireframe `LLD/01_UI_Mockups.md §5`

- [ ] **P7-08** — Create `client/src/components/ui/ToastContainer.tsx` and `Toast.tsx`: toast slides up from bottom-center; types: success (green), info (violet), error (red); auto-dismisses after 3.2s; "Undo" action on delete toast  
  **Test:** Delete task → toast shows with "Undo" button. Click Undo within 5s → task restored. Toast disappears after 3.2s automatically  
  **Comments:** —

- [ ] **P7-09** — Create `client/src/pages/Inbox.tsx`: filters tasks with no `projectId`, passes to `TaskList` with view name "Inbox"; includes view header (title + task count + List/Board toggle + Add Task button)  
  **Test:** Tasks without a project appear. Tasks with a project do NOT appear  
  **Comments:** —

- [ ] **P7-10** — Create `client/src/pages/Today.tsx`: filters tasks due today + overdue; groups into "Overdue" (red header) and "Today"; overdue tasks highlighted  
  **Test:** Overdue tasks appear in the Overdue group with red styling. Today tasks in Today group. Tomorrow tasks do NOT appear  
  **Comments:** —

- [ ] **P7-11** — Create `client/src/pages/Upcoming.tsx`: tasks due in next 7 days, grouped by day (Mon Jun 30, Tue Jul 1, etc.); days with no tasks show "Nothing scheduled"  
  **Test:** Tasks with `due: 'tmrw'` appear under tomorrow's date group  
  **Comments:** —

- [ ] **P7-12** — Create `client/src/pages/Completed.tsx`: completed tasks grouped by completion date; "Mark as incomplete" context menu item on each task  
  **Test:** Complete a task → it appears in Completed view. Mark incomplete → moves back to Inbox  
  **Comments:** —

- [ ] **P7-13** — `EmptyState` component: shown when a view has no tasks; includes a view-appropriate icon and message  
  **Test:** Empty Inbox shows icon + "Inbox is clear". Empty Today shows "Nothing due today"  
  **Comments:** —

- [ ] **P7-14** — Keyboard shortcut `Q` to open Add Task form from any list view  
  **Test:** Press `Q` on Inbox page → Add Task form expands at top of list  
  **Comments:** Register on `keydown` in `Layout.tsx`; skip if focus is in an input

- [ ] **P7-15** — End-to-end task flow test: Add → view in list → open detail panel → edit title → complete → appears in Completed → mark incomplete → back in Inbox → delete via toast undo  
  **Test:** Entire flow completes without page reload; data persists after refresh  
  **Comments:** —

**Phase 7 Notes:**
> _(Record any optimistic update edge cases or list grouping logic decisions here.)_

---

---

## Phase 8 — Frontend: Kanban Board

> **Status:** `NOT STARTED` · **Progress:** 0 / 11 · **Ref:** `LLD/07_Frontend_Components.md §10`, `LLD/01_UI_Mockups.md §11`, `mockup.html`

**Goal:** A functional three-column Kanban board view accessible from any task list via the List/Board toggle. Drag-and-drop between columns changes task status.

---

- [ ] **P8-01** — Add List/Board toggle buttons to the view header in each page (Inbox, Today, Upcoming, ProjectView)  
  **Test:** Clicking Board icon switches to Kanban layout. Clicking List icon switches back. Toggle state persists in `uiStore.viewMode`  
  **Comments:** —

- [ ] **P8-02** — Create `client/src/components/tasks/KanbanBoard.tsx`: wraps three `KanbanColumn` components in a `DndContext` from `@dnd-kit/core`; `onDragEnd` fires `updateTaskStatus` mutation  
  **Test:** Component renders without error when passed an empty task array  
  **Comments:** See `LLD/07_Frontend_Components.md §10` for the full TSX implementation

- [ ] **P8-03** — Create `client/src/components/tasks/KanbanColumn.tsx`: `useDroppable({ id: columnId })`; renders column header (dot + name + count) + scrollable card list + "+ Add task" footer  
  **Test:** Each column shows the correct name and card count. Column header dot matches the status color (gray/violet/green)  
  **Comments:** —

- [ ] **P8-04** — Create `client/src/components/tasks/KanbanCard.tsx`: `useDraggable({ id: taskId })`; shows task title, priority chip, due date chip, project label, label chips  
  **Test:** Card renders. `cursor: grab` on hover. `cursor: grabbing` while dragging  
  **Comments:** Clicking a card (without dragging) opens the TaskDetailPanel

- [ ] **P8-05** — Wire drag-and-drop: when card is dropped on a different column, call `updateTaskStatus(taskId, newStatus)` mutation with optimistic update  
  **Test:** Drag "Backlog" card to "In Progress" column → card moves immediately (optimistic) → API called → status in DB updated  
  **Comments:** If status is DONE, also set `completed: true` optimistically

- [ ] **P8-06** — Kanban view is filtered by the current view: Inbox Kanban shows only inbox tasks; Work project Kanban shows only Work tasks  
  **Test:** Navigate to Work project → switch to Board → only Work tasks appear across columns  
  **Comments:** —

- [ ] **P8-07** — Kanban columns scroll independently (vertically) when cards overflow  
  **Test:** Add 10+ tasks to Backlog → cards scroll inside the Backlog column without scrolling the whole page  
  **Comments:** `overflow-y: auto` on `.kb-cards` container

- [ ] **P8-08** — Kanban horizontal scroll on mobile (min column width 210px)  
  **Test:** At 375px, drag Kanban area left → columns scroll horizontally. Each column is fully readable  
  **Comments:** —

- [ ] **P8-09** — "+ Add task" in Kanban column footer opens Add Task form with `status` pre-set to the column's status  
  **Test:** Click "+ Add task" in In Progress column → form opens → newly created task appears in In Progress column  
  **Comments:** —

- [ ] **P8-10** — Accessibility: Kanban DnD has keyboard fallback (Tab to card, Space to "pick up", arrow keys to move between columns, Space/Enter to drop)  
  **Test:** Navigate entirely with keyboard: Tab to a card → press Space → press Right → press Space to drop → task moves to next column  
  **Comments:** `@dnd-kit` supports keyboard sensors out of the box; configure `KeyboardSensor`

- [ ] **P8-11** — Full Kanban end-to-end test: create task via list → switch to Board → drag to In Progress → switch back to List → task still shows "In Progress" status in detail panel  
  **Test:** Status change persists across view mode switches and page refresh  
  **Comments:** —

**Phase 8 Notes:**
> _(Record any DnD collision detection or touch event issues here.)_

---

---

## Phase 9 — Frontend: Theme & Responsive Polish

> **Status:** `NOT STARTED` · **Progress:** 0 / 9 · **Ref:** `Requirements/04_UI_UX_Requirements.md §3, §11, §12`

**Goal:** Dark and light themes fully working across all components, with the system preference used as default. All breakpoints match the mockup.

---

- [ ] **P9-01** — Verify all components use CSS variables only (no hardcoded color values like `#07060E`)  
  **Test:** `grep -r '#07060E\|#FFFFFF\|rgb(0,0,0)' src/` returns no results in component files  
  **Comments:** Run this check before closing the phase

- [ ] **P9-02** — Light theme: verify all UI states in light mode (hover, active, disabled, error, success) look correct  
  **Test:** Switch to light mode → manually check: task items, priority chips, sidebar, navbar, Kanban cards, modals, toasts — all readable with sufficient contrast  
  **Comments:** Target WCAG 2.1 AA (4.5:1 contrast for text)

- [ ] **P9-03** — Apply `prefers-color-scheme` media query as the default when no `localStorage` preference is set  
  **Test:** Clear localStorage → set OS to dark mode → app loads in dark. Set OS to light → app loads in light  
  **Comments:** —

- [ ] **P9-04** — Animate theme transition: add `transition: background 0.2s, color 0.2s, border-color 0.2s` to elements that change color on theme switch  
  **Test:** Toggle theme → colors fade smoothly over ~200ms, not an instant flash  
  **Comments:** Do NOT transition `transform` or layout properties here (performance)

- [ ] **P9-05** — Verify responsive layout at 375px: no horizontal overflow, text readable, all tap targets ≥ 44px  
  **Test:** Open Chrome DevTools → iPhone SE (375×667) → scroll all views — no horizontal scrollbar, all buttons tappable  
  **Comments:** —

- [ ] **P9-06** — Verify responsive layout at 768px (tablet): sidebar is a drawer (not visible by default), main content is full width  
  **Test:** At 768px: sidebar not visible → tap hamburger → drawer slides in → tap overlay → closes  
  **Comments:** —

- [ ] **P9-07** — Verify responsive layout at 1024px (desktop breakpoint): sidebar appears persistently, bottom tab bar hidden, no drawer behavior  
  **Test:** Resize from 768px to 1024px → sidebar smoothly appears, bottom tab bar fades out  
  **Comments:** —

- [ ] **P9-08** — Verify detail panel responsive behavior: 300px panel on desktop, full-screen on mobile  
  **Test:** Open detail panel at 375px → takes full screen. At 1280px → 300px panel, main content pushed left  
  **Comments:** —

- [ ] **P9-09** — Verify animation performance: all transitions use `transform` and `opacity` only (not `width`, `height`, `left`)  
  **Test:** Open Chrome Performance tab → toggle sidebar, open detail panel → no layout reflows (no `Layout` events in flame chart)  
  **Comments:** The sidebar width change IS a layout event — acceptable for this use case

**Phase 9 Notes:**
> _(Record any contrast ratio failures or animation jank fixes here.)_

---

---

## Phase 10 — Enhanced: Projects, Labels & Search UI

> **Status:** `NOT STARTED` · **Progress:** 0 / 14 · **Ref:** `Requirements/02_Functional_Requirements.md §4, §5, §7`

**Goal:** Create/manage projects and labels from the UI, assign labels to tasks, filter by label, and implement global search.

---

- [ ] **P10-01** — Create `client/src/api/projects.ts` and `client/src/hooks/useProjects.ts` with TanStack Query  
  **Test:** Sidebar renders project list from the API. Create mutation updates the list without page refresh  
  **Comments:** —

- [ ] **P10-02** — "Add project" button at bottom of sidebar section opens an inline form (name + color picker)  
  **Test:** Type project name → pick a color → press Enter → project appears in sidebar  
  **Comments:** Color picker: 10 preset swatch options (not a full picker)

- [ ] **P10-03** — Right-click (or `…` context menu) on a project in sidebar: options are Rename, Change color, Delete  
  **Test:** All three actions work without page reload. Delete shows a confirmation before cascading  
  **Comments:** —

- [ ] **P10-04** — Create `client/src/pages/ProjectView.tsx`: renders tasks for a specific project filtered from `useTasks({ projectId })` in both list and board modes  
  **Test:** Navigate to Work project → only Work tasks appear in both List and Board view  
  **Comments:** —

- [ ] **P10-05** — Project color dot in sidebar animates on hover (subtle glow using `box-shadow`)  
  **Test:** Hover over project dot → glow pulses once  
  **Comments:** —

- [ ] **P10-06** — Create `client/src/api/labels.ts` and `client/src/hooks/useLabels.ts`  
  **Test:** Labels load from API and are available in the task create/edit forms  
  **Comments:** —

- [ ] **P10-07** — Add label multi-select to `AddTaskForm` and `TaskDetailPanel`: opens a dropdown, shows existing labels with color chips, allows creating a new label inline  
  **Test:** Assign 2 labels to a new task → both label chips appear on the task item  
  **Comments:** —

- [ ] **P10-08** — Label chips on `TaskItem` are clickable: clicking a label chip filters the current view to show only tasks with that label  
  **Test:** Click "backend" label chip on any task → view filters to show only tasks labeled "backend"  
  **Comments:** Pass `labelId` filter to `useTasks`

- [ ] **P10-09** — Add Labels section to sidebar (below Projects): shows all user labels with task counts; clicking a label opens the filtered view  
  **Test:** Labels section appears in sidebar. Click label → filtered view shows only labeled tasks  
  **Comments:** —

- [ ] **P10-10** — Create `client/src/components/ui/SearchOverlay.tsx`: full-screen overlay with a search input; opens on `Ctrl+K` or click search icon in navbar  
  **Test:** Press `Ctrl+K` → overlay opens with focus on input. Press `Escape` → overlay closes  
  **Comments:** —

- [ ] **P10-11** — Implement debounced search: `useQuery` fires when input length ≥ 2, debounced 300ms, calls `GET /api/tasks?q=<term>`  
  **Test:** Type "fix" → after 300ms, matching tasks appear. Clear input → results clear  
  **Comments:** Add `q` query param support to the backend `GET /tasks` controller (Phase 3 extension)

- [ ] **P10-12** — Search results show: task title (with match highlighted), project name, due date chip  
  **Test:** Search "login" → "Fix login bug" result shows project "Work" and due date "Jun 25 overdue"  
  **Comments:** —

- [ ] **P10-13** — Click search result → close overlay, open TaskDetailPanel for that task  
  **Test:** Click a search result → overlay closes → detail panel opens for that task  
  **Comments:** —

- [ ] **P10-14** — Keyboard shortcuts help modal (`Ctrl+/`): lists all shortcuts in a modal  
  **Test:** Press `Ctrl+/` → modal shows shortcuts table. Press `Escape` or `Ctrl+/` again → closes  
  **Comments:** Shortcuts to document: `Q`, `Ctrl+K`, `Ctrl+/`, `Escape`

**Phase 10 Notes:**
> _(Record any search backend extension decisions here.)_

---

---

## Phase 11 — Advanced: DnD Reorder, Subtasks & Recurring Tasks

> **Status:** `NOT STARTED` · **Progress:** 0 / 11 · **Ref:** `Requirements/02_Functional_Requirements.md §3 FR-TASK-06, FR-TASK-07, FR-DND-01`

**Goal:** Drag to reorder tasks in list view, add subtasks inside the detail panel, and set recurring task options.

---

- [ ] **P11-01** — Wrap task lists in `SortableContext` from `@dnd-kit/sortable` using task IDs  
  **Test:** Task items have a visible drag handle icon on hover  
  **Comments:** The drag handle is the `⠿` icon in the left margin; dragging the task body is too easy to trigger accidentally

- [ ] **P11-02** — Implement `onDragEnd` handler: call `reorderTasks(newOrderIds)` mutation with optimistic list reorder  
  **Test:** Drag task 3 above task 1 → order updates instantly → API called → refresh page → new order persists  
  **Comments:** —

- [ ] **P11-03** — Sidebar project drag-and-drop reorder: projects in sidebar can be dragged to change their order (`orderIndex` updated via `PATCH /projects/:id`)  
  **Test:** Drag "Work" below "Personal" in sidebar → order persists after refresh  
  **Comments:** —

- [ ] **P11-04** — Add subtask section to `TaskDetailPanel`: shows existing subtasks indented, "+ Add subtask" button at bottom  
  **Test:** Open a task detail panel → click "+ Add subtask" → type title → press Enter → subtask appears indented below  
  **Comments:** Max depth 2 (task → subtask only; subtask cannot have its own subtask)

- [ ] **P11-05** — Subtask items in detail panel have their own checkbox for completion  
  **Test:** Check subtask checkbox → subtask struck-through. Parent task is NOT auto-completed  
  **Comments:** Completing a parent does NOT auto-complete subtasks (per `FR-TASK-05`)

- [ ] **P11-06** — Subtask count shows on the parent `TaskItem` in list view (e.g., "3/5 done")  
  **Test:** Task with 3/5 subtasks done shows a "3/5" badge on the task item  
  **Comments:** —

- [ ] **P11-07** — Add "Recurring" field to `AddTaskForm` and `TaskDetailPanel`: dropdown with None / Daily / Weekly / Monthly / Yearly  
  **Test:** Set a task to Weekly → complete it → a new task appears with the same title and due date shifted by 7 days  
  **Comments:** Backend stub for this was noted in P3-07; flesh out the full implementation here

- [ ] **P11-08** — Update `PATCH /tasks/:id/complete` backend to create next recurrence when task is recurring  
  **Test:** Complete a daily recurring task due today → new task appears due tomorrow with same title, priority, and project  
  **Comments:** This is a backend change; update the controller from Phase 3

- [ ] **P11-09** — Animate task reorder: smooth `translateY` transition while dragging (using `@dnd-kit`'s animation preset)  
  **Test:** Drag a task — other tasks smoothly slide to make room. Release — task snaps to position  
  **Comments:** —

- [ ] **P11-10** — Task completion animation: checkbox "pops" (scale 1 → 1.3 → 1), title fades and strikes through  
  **Test:** Click checkbox → animation plays before task disappears from the list  
  **Comments:** —

- [ ] **P11-11** — Full advanced features test: create recurring task → drag to reorder → add subtasks → complete parent → new recurrence appears → DnD still works after  
  **Test:** No regressions in existing features after all three advanced feature sets are added  
  **Comments:** —

**Phase 11 Notes:**
> _(Record any DnD conflict with Kanban DnD, or subtask depth enforcement decisions here.)_

---

---

## Phase 12 — MCP Server

> **Status:** `NOT STARTED` · **Progress:** 0 / 12 · **Ref:** `LLD/02_MCP_Server.md`

**Goal:** An MCP server that exposes Todo App data and actions to Claude via 8 tools, 4 resources, and 2 prompts.

---

- [ ] **P12-01** — Install `@modelcontextprotocol/sdk` in `server/`; create `server/src/mcp/index.ts` with `StdioServerTransport` bootstrap  
  **Test:** `npm run mcp --prefix server` starts without error (even with no tools yet)  
  **Comments:** MCP server runs as a separate process from the Express API

- [ ] **P12-02** — Create `server/src/mcp/api-client.ts`: Axios instance that calls `http://localhost:3001/api` with a hardcoded service token (or session-based auth)  
  **Test:** `api-client.get('/tasks')` returns tasks (with a valid auth token set)  
  **Comments:** For training: use a long-lived token in `.env`. For production: proper OAuth flow

- [ ] **P12-03** — Implement `list_tasks` tool: params `{ view?: 'inbox'|'today'|'upcoming', projectId?: number, priority?: string }`; calls `GET /tasks` with filters; returns formatted task list  
  **Test:** Ask Claude: "What tasks do I have today?" → response lists today's tasks with titles, priorities, due dates  
  **Comments:** —

- [ ] **P12-04** — Implement `create_task` tool: params `{ title, description?, dueDate?, priority?, projectId? }`; calls `POST /tasks`  
  **Test:** Ask Claude: "Create a task: Fix the login bug, priority urgent, due today" → task appears in the app immediately  
  **Comments:** —

- [ ] **P12-05** — Implement `update_task` tool: params `{ id, title?, description?, dueDate?, priority?, projectId? }`; calls `PATCH /tasks/:id`  
  **Test:** Ask Claude: "Change the priority of task 4 to P2" → priority updated in the app  
  **Comments:** —

- [ ] **P12-06** — Implement `complete_task` tool: params `{ id, completed: boolean }`; calls `PATCH /tasks/:id/complete`  
  **Test:** Ask Claude: "Mark 'Buy groceries' as done" → task completed  
  **Comments:** —

- [ ] **P12-07** — Implement `delete_task` tool: params `{ id }`; calls `DELETE /tasks/:id`  
  **Test:** Ask Claude: "Delete the task about the dentist" → task removed from the app  
  **Comments:** —

- [ ] **P12-08** — Implement `list_projects` tool and `create_project` tool  
  **Test:** Ask Claude: "What projects do I have?" → lists projects. "Create a project called Fitness" → project appears in sidebar  
  **Comments:** —

- [ ] **P12-09** — Implement `get_due_today` resource: URI `todo://tasks/today`; returns today's task list as formatted text  
  **Test:** MCP resource call returns a readable list of today's tasks  
  **Comments:** See `LLD/02_MCP_Server.md §3` for the resource schema

- [ ] **P12-10** — Implement `weekly_overview` resource: URI `todo://tasks/week`; returns 7-day task overview  
  **Test:** Resource returns tasks grouped by day for the next 7 days  
  **Comments:** —

- [ ] **P12-11** — Implement `daily_briefing` prompt: returns a guided prompt asking Claude to summarize today's tasks and suggest a focus order  
  **Test:** Ask Claude to use the `daily_briefing` prompt → Claude produces a prioritized summary of today's work  
  **Comments:** —

- [ ] **P12-12** — Add MCP server config to Claude Desktop (`claude_desktop_config.json`) and run full test conversation  
  **Test:** Full natural-language test: "What should I focus on today?" → "Create a task: Review PR" → "Mark it done" → all reflected in the app  
  **Comments:** See `LLD/02_MCP_Server.md §6` for the config JSON

**Phase 12 Notes:**
> _(Record any auth approach decisions for the MCP service token here.)_

---

---

## Phase 13 — Testing & Production

> **Status:** `NOT STARTED` · **Progress:** 0 / 12 · **Ref:** `Requirements/03_Non_Functional_Requirements.md`, `Requirements/06_Implementation_Roadmap.md §3 Milestone 6`

**Goal:** Unit and integration tests for critical paths, production build verification, performance audit, and accessibility check.

---

- [ ] **P13-01** — Write auth controller integration tests (Jest + Supertest): register → login → token in response; invalid credentials → 401; duplicate email → 409  
  **Test:** `npm test --prefix server` passes with 100% of auth test cases green  
  **Comments:** Use a test database (separate `DATABASE_URL_TEST` env var)

- [ ] **P13-02** — Write task CRUD integration tests: create → read → update → delete; verify ownership enforcement (403 for wrong user)  
  **Test:** All test cases green. The cross-user 403 test specifically must pass  
  **Comments:** —

- [ ] **P13-03** — Write `AddTaskForm` component test (Vitest + Testing Library): renders, submits with valid input, shows error for empty title, fires cancel on Escape  
  **Test:** `npm test --prefix client` passes all `AddTaskForm.test.tsx` cases  
  **Comments:** —

- [ ] **P13-04** — Write `TaskItem` component test: renders completed task with struck-through title, calls `onComplete` when checkbox clicked, calls `onDelete` from context menu  
  **Test:** All `TaskItem.test.tsx` cases pass  
  **Comments:** —

- [ ] **P13-05** — Write `useTasks` optimistic update test: mock mutation → verify cache update before response → verify rollback on error  
  **Test:** Test file passes in CI  
  **Comments:** Use TanStack Query's `renderHook` + `QueryClient` wrapper

- [ ] **P13-06** — Run TypeScript type check on both client and server: `tsc --noEmit`  
  **Test:** Both `npm run typecheck --prefix client` and `npm run typecheck --prefix server` exit 0 with no errors  
  **Comments:** Fix all strict-mode TypeScript errors before closing this task

- [ ] **P13-07** — Run production build: `npm run build --prefix client` + `npm run build --prefix server`  
  **Test:** Both build commands complete without errors. `dist/` folder created in each  
  **Comments:** —

- [ ] **P13-08** — Verify production bundle size: client bundle < 500KB gzipped  
  **Test:** `npm run build --prefix client` output shows total JS < 500KB gzip. If over, use `rollup-plugin-visualizer` to find the largest chunks  
  **Comments:** —

- [ ] **P13-09** — Performance audit: measure First Contentful Paint on production build  
  **Test:** Lighthouse FCP score < 1.5s on a simulated 4G connection (Lighthouse in Chrome DevTools → Mobile)  
  **Comments:** Target from `Requirements/03_Non_Functional_Requirements.md §1`

- [ ] **P13-10** — Accessibility audit: run `axe` browser extension or Lighthouse accessibility scan  
  **Test:** Lighthouse Accessibility score ≥ 90. All interactive elements have accessible labels. Color contrast ≥ 4.5:1  
  **Comments:** Target: WCAG 2.1 AA per `Requirements/03_Non_Functional_Requirements.md §3`

- [ ] **P13-11** — Write `README.md` at project root: prerequisites, first-run setup, how to run dev/production, how to seed, MCP setup instructions, tech stack summary  
  **Test:** A new developer can clone and run the app following only the README (no prior context)  
  **Comments:** —

- [ ] **P13-12** — Final regression test: run through all user stories from `Requirements/02_Functional_Requirements.md §10` (US-01 through US-10) end-to-end  
  **Test:** All 10 user stories pass manually in the production build  
  **Comments:** —

**Phase 13 Notes:**
> _(Record any test failures, performance findings, or accessibility issues here.)_

---

---

## Appendix A — Dependency Map (Critical Path)

```
P0 (Setup)
 └─ P1 (Database)
     ├─ P2 (Auth API)
     │   ├─ P3 (Tasks API)
     │   │   └─ P4 (Projects/Labels API)
     │   └─ P5 (Auth UI)  ←── requires P2
     │       └─ P6 (Layout)  ←── requires P5
     │           ├─ P7 (Task Views)  ←── requires P3 + P6
     │           │   ├─ P8 (Kanban)  ←── requires P3 + P7
     │           │   ├─ P9 (Theme)   ←── requires P6 + P7
     │           │   └─ P10 (Projects/Labels UI) ←── requires P4 + P7
     │           └─ P11 (DnD/Subtasks) ←── requires P7 + P8
     └─ P12 (MCP) ←── requires P3 + P4 (independent of frontend)
P13 (Testing) ←── requires ALL phases
```

Backend phases (P0–P4) and frontend auth (P5) can be done first. P6–P11 are frontend-only and can be built in parallel with MCP (P12).

---

## Appendix B — Decision Log

> Record significant architectural decisions here as they are made.

| Date | Decision | Reason |
|---|---|---|
| 2026-06-27 | Added `TaskStatus` enum (BACKLOG/IN_PROGRESS/DONE) to Prisma schema | Required for Kanban board feature |
| 2026-06-27 | Kanban drag-and-drop uses a separate `PATCH /tasks/:id/status` endpoint | Keeps status updates decoupled from general task updates |
| 2026-06-27 | MCP server uses a service token, not user-level auth | Simplifies training implementation; note for production upgrade |

---

## Appendix C — Risk Register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Prisma migration conflict on `TaskStatus` field addition | Medium | Medium | Always run `prisma migrate dev`; seed data must set `status` on all existing tasks |
| JWT refresh token race condition (two tabs) | Low | Medium | Queue refresh calls — second call waits for first to complete before retrying |
| `@dnd-kit` Kanban + list DnD conflicts | Medium | Low | Use separate `DndContext` for Kanban and list views; never nest them |
| TypeScript strict-mode errors accumulate | High | Low | Run `tsc --noEmit` at the end of each phase; fix before moving on |
| Scope creep into Phase 3 features during Phase 1 | High | Medium | Refer to this plan; new ideas go in a backlog comment at the bottom |
| MCP auth token exposed in Claude Desktop config | Medium | High | Treat config file as sensitive; add it to `.gitignore` |
