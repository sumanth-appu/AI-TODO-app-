# 05 — Technical Requirements

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Technology Stack

### 1.1 Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.x | UI component framework |
| **Vite** | 6.x | Build tool & dev server |
| **TypeScript** | 5.x | Type safety across all source files |
| **React Router** | 7.x | Client-side routing |
| **Zustand** | 5.x | Global client state (user session, UI state) |
| **TanStack Query** | 5.x | Server state: caching, background sync, loading/error states |
| **Tailwind CSS** | 4.x | Utility-first styling |
| **shadcn/ui** | latest | Accessible, unstyled base components |
| **React Hook Form** | 7.x | Form state management |
| **Zod** | 3.x | Client-side validation schemas |
| **Axios** | 1.x | HTTP client for API calls |

### 1.2 Backend

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 22.x LTS | Runtime |
| **Express.js** | 5.x | HTTP server framework |
| **TypeScript** | 5.x | Type safety |
| **Prisma** | 6.x | ORM — type-safe DB queries and migrations |
| **PostgreSQL** | 16.x | Relational database |
| **jsonwebtoken** | 9.x | JWT signing and verification |
| **bcrypt** | 5.x | Password hashing |
| **Zod** | 3.x | Server-side request body validation |
| **Helmet** | 8.x | HTTP security headers |
| **cors** | 2.x | CORS policy middleware |
| **express-rate-limit** | 7.x | Rate limiting on auth endpoints |

### 1.3 Testing

| Technology | Scope | Purpose |
|---|---|---|
| **Vitest** | Frontend | Unit tests for hooks and utilities |
| **React Testing Library** | Frontend | Component integration tests |
| **Jest** | Backend | Unit + integration tests |
| **Supertest** | Backend | HTTP API endpoint tests |

### 1.4 Developer Tooling

| Tool | Purpose |
|---|---|
| **ESLint** | Linting — TypeScript, React rules |
| **Prettier** | Code formatting |
| **Husky** | Git pre-commit hooks (lint + type-check) |
| **dotenv** | Environment variable loading |

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT BROWSER                           │
│                                                                 │
│   React SPA (Vite)                                              │
│   ┌──────────┐  ┌──────────────┐  ┌─────────────────────────┐  │
│   │  Router  │  │    Zustand   │  │   TanStack Query Cache  │  │
│   │ (pages)  │  │ (auth/UI)    │  │   (tasks, projects)     │  │
│   └──────────┘  └──────────────┘  └──────────┬──────────────┘  │
│                                              │ Axios            │
└──────────────────────────────────────────────┼─────────────────┘
                                               │ HTTPS REST
                                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXPRESS.JS API SERVER                      │
│                                                                 │
│  Middleware: Helmet → CORS → Rate Limit → Auth JWT Verify       │
│                                                                 │
│  Routes:                                                        │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐ │
│  │  /auth      │  │  /tasks     │  │  /projects  /labels     │ │
│  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────────┘ │
│         └────────────────┼──────────────────── ┘               │
│                          │ Prisma Client                        │
└──────────────────────────┼──────────────────────────────────────┘
                           │ TCP
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                      POSTGRESQL DATABASE                        │
│                                                                 │
│   Tables: users, projects, tasks, labels, _task_labels (M:N)   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. Project Folder Structure

```
todo-app/
│
├── client/                          # React Frontend
│   ├── public/
│   │   └── favicon.ico
│   ├── src/
│   │   ├── api/                     # Axios functions per resource
│   │   │   ├── auth.ts
│   │   │   ├── tasks.ts
│   │   │   └── projects.ts
│   │   ├── components/              # Reusable UI components
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.tsx
│   │   │   │   └── Layout.tsx
│   │   │   ├── tasks/
│   │   │   │   ├── TaskItem.tsx
│   │   │   │   ├── TaskList.tsx
│   │   │   │   ├── AddTaskForm.tsx
│   │   │   │   └── TaskDetailPanel.tsx
│   │   │   └── ui/                  # shadcn/ui wrappers
│   │   │       ├── Button.tsx
│   │   │       ├── Input.tsx
│   │   │       ├── Badge.tsx
│   │   │       └── Toast.tsx
│   │   ├── hooks/                   # Custom React hooks
│   │   │   ├── useTasks.ts
│   │   │   ├── useProjects.ts
│   │   │   └── useAuth.ts
│   │   ├── pages/                   # Route-level components
│   │   │   ├── auth/
│   │   │   │   ├── Login.tsx
│   │   │   │   └── Register.tsx
│   │   │   ├── Inbox.tsx
│   │   │   ├── Today.tsx
│   │   │   ├── Upcoming.tsx
│   │   │   └── ProjectView.tsx
│   │   ├── store/                   # Zustand state
│   │   │   ├── authStore.ts
│   │   │   └── uiStore.ts
│   │   ├── types/                   # Shared TypeScript types
│   │   │   └── index.ts
│   │   ├── lib/                     # Utilities
│   │   │   ├── dateUtils.ts
│   │   │   └── queryClient.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.ts
│   ├── vite.config.ts
│   └── package.json
│
├── server/                          # Express Backend
│   ├── src/
│   │   ├── controllers/             # Business logic
│   │   │   ├── auth.controller.ts
│   │   │   ├── tasks.controller.ts
│   │   │   └── projects.controller.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts   # JWT verification
│   │   │   └── error.middleware.ts  # Global error handler
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   ├── tasks.routes.ts
│   │   │   └── projects.routes.ts
│   │   ├── prisma/
│   │   │   └── schema.prisma
│   │   ├── lib/
│   │   │   └── prisma.ts            # Prisma client singleton
│   │   └── index.ts                 # Express app entry point
│   ├── .env
│   ├── tsconfig.json
│   └── package.json
│
├── Requirements/                    # (this folder)
├── DESIGN_DOCUMENT.md
└── .gitignore
```

---

## 4. Database Schema (Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           Int       @id @default(autoincrement())
  email        String    @unique
  name         String
  passwordHash String
  avatarUrl    String?
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  projects     Project[]
  tasks        Task[]
  labels       Label[]
}

model Project {
  id        Int      @id @default(autoincrement())
  name      String
  color     String   @default("#6366F1")
  order     Int      @default(0)
  userId    Int
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks     Task[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Task {
  id          Int       @id @default(autoincrement())
  title       String
  description String?
  completed   Boolean   @default(false)
  completedAt DateTime?
  priority    Priority  @default(NONE)
  dueDate     DateTime?
  order       Int       @default(0)
  recurring   Recurring?
  userId      Int
  projectId   Int?
  parentId    Int?
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  project     Project?  @relation(fields: [projectId], references: [id], onDelete: SetNull)
  parent      Task?     @relation("Subtasks", fields: [parentId], references: [id])
  subtasks    Task[]    @relation("Subtasks")
  labels      Label[]
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  @@index([userId])
  @@index([projectId])
  @@index([dueDate])
  @@index([completed])
}

model Label {
  id     Int    @id @default(autoincrement())
  name   String
  color  String @default("#6366F1")
  userId Int
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks  Task[]

  @@unique([userId, name])
}

enum Priority {
  P1
  P2
  P3
  NONE
}

enum Recurring {
  DAILY
  WEEKLY
  MONTHLY
  YEARLY
}
```

---

## 5. API Specification

### 5.1 Base URL

Development: `http://localhost:3001/api`

### 5.2 Authentication Header

All protected routes require: `Authorization: Bearer <access_token>`

### 5.3 Standard Response Shape

**Success:**
```json
{ "data": { ... } }
```
**Error:**
```json
{ "error": { "code": "TASK_NOT_FOUND", "message": "Task not found" } }
```

### 5.4 Auth Endpoints

| Method | Path | Body | Response | Auth |
|---|---|---|---|---|
| POST | `/auth/register` | `{ name, email, password }` | `{ data: { user, accessToken } }` + refresh cookie | No |
| POST | `/auth/login` | `{ email, password }` | `{ data: { user, accessToken } }` + refresh cookie | No |
| POST | `/auth/refresh` | — (reads cookie) | `{ data: { accessToken } }` | No |
| POST | `/auth/logout` | — | `204 No Content` + clears cookie | Yes |
| GET | `/auth/me` | — | `{ data: { user } }` | Yes |

### 5.5 Task Endpoints

| Method | Path | Query Params | Body | Response |
|---|---|---|---|---|
| GET | `/tasks` | `projectId`, `today`, `upcoming`, `completed`, `labelId` | — | `{ data: Task[] }` |
| POST | `/tasks` | — | `{ title, description?, dueDate?, priority?, projectId?, parentId? }` | `{ data: Task }` |
| GET | `/tasks/:id` | — | — | `{ data: Task & { subtasks: Task[] } }` |
| PATCH | `/tasks/:id` | — | Partial task fields | `{ data: Task }` |
| DELETE | `/tasks/:id` | — | — | `204 No Content` |
| PATCH | `/tasks/:id/complete` | — | `{ completed: boolean }` | `{ data: Task }` |
| PATCH | `/tasks/reorder` | — | `{ ids: number[] }` | `204 No Content` |

### 5.6 Project Endpoints

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/projects` | — | `{ data: Project[] }` |
| POST | `/projects` | `{ name, color? }` | `{ data: Project }` |
| PATCH | `/projects/:id` | `{ name?, color? }` | `{ data: Project }` |
| DELETE | `/projects/:id` | — | `204 No Content` |

### 5.7 Label Endpoints

| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/labels` | — | `{ data: Label[] }` |
| POST | `/labels` | `{ name, color? }` | `{ data: Label }` |
| PATCH | `/labels/:id` | `{ name?, color? }` | `{ data: Label }` |
| DELETE | `/labels/:id` | — | `204 No Content` |

---

## 6. Environment Variables

### Client (`client/.env`)
```
VITE_API_BASE_URL=http://localhost:3001/api
```

### Server (`server/.env`)
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/todoapp
JWT_ACCESS_SECRET=<random-256-bit-secret>
JWT_REFRESH_SECRET=<random-256-bit-secret>
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

---

## 7. Key TypeScript Types (Shared)

```typescript
// types/index.ts

export type Priority = 'P1' | 'P2' | 'P3' | 'NONE';
export type Recurring = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface User {
  id: number;
  email: string;
  name: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Project {
  id: number;
  name: string;
  color: string;
  order: number;
  taskCount?: number;
  createdAt: string;
}

export interface Label {
  id: number;
  name: string;
  color: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  completedAt?: string;
  priority: Priority;
  dueDate?: string;
  order: number;
  recurring?: Recurring;
  projectId?: number;
  parentId?: number;
  project?: Project;
  subtasks?: Task[];
  labels?: Label[];
  createdAt: string;
  updatedAt: string;
}
```

---

## 8. Sources

- [Robin Wieruch — React Tech Stack 2025](https://www.robinwieruch.de/react-tech-stack/)
- [FullStack Blog — Scalable React + Node.js Best Practices 2025](https://www.fullstack.com/labs/resources/blog/best-practices-for-scalable-secure-react-node-js-apps-in-2025)
- [bnxt.ai — Web App Tech Stack Guide 2025](https://bnxt.ai/blog/best-tech-stack-for-web-application-development-in-2025)
- [Remult — Full-Stack React Tutorial](https://remult.dev/tutorials/react/)
- [Prisma Documentation](https://www.prisma.io/docs)
