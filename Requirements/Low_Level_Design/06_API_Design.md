# 06 — API Design (Low Level Design)

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026  
**Source:** DESIGN_DOCUMENT.md §7

---

## 1. API Conventions

| Convention | Rule |
|---|---|
| Base URL | `http://localhost:3001/api` (dev) |
| Protocol | HTTPS in production, HTTP in dev |
| Format | JSON — `Content-Type: application/json` on all requests and responses |
| Auth | `Authorization: Bearer <accessToken>` on all protected routes |
| Success envelope | `{ "data": <payload> }` |
| Error envelope | `{ "error": { "code": "STRING_CODE", "message": "Human readable" } }` |
| Timestamps | ISO 8601 strings — `"2026-06-27T10:30:00.000Z"` |
| IDs | Integers (auto-increment from PostgreSQL) |
| HTTP methods | `GET` read · `POST` create · `PATCH` partial update · `DELETE` remove |

---

## 2. Middleware Pipeline

Every request flows through this stack before reaching a controller:

```
Request
  │
  ├─ 1. helmet()            — security headers
  ├─ 2. cors(options)       — allow CLIENT_ORIGIN only
  ├─ 3. express.json()      — parse JSON body (limit: 10kb)
  ├─ 4. cookieParser()      — parse cookies (for refresh token)
  ├─ 5. authLimiter         — rate limit /api/auth/* only
  ├─ 6. authenticate()      — verify Bearer token, set req.userId  (protected routes)
  └─ 7. controller(req,res) — business logic
```

---

## 3. Auth Endpoints

### POST `/auth/register`

**Auth:** None  
**Rate limit:** 10 req/min per IP

**Request body:**
```json
{ "name": "Jane Smith", "email": "jane@example.com", "password": "secret123" }
```

**Success `201`:**
```json
{
  "data": {
    "user": { "id": 1, "name": "Jane Smith", "email": "jane@example.com" },
    "accessToken": "eyJ..."
  }
}
```
Sets `Set-Cookie: refreshToken=...; HttpOnly; SameSite=Strict; Path=/api/auth`

**Errors:**

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing / invalid fields |
| 409 | `EMAIL_TAKEN` | Email already registered |

---

### POST `/auth/login`

**Auth:** None  
**Rate limit:** 10 req/min per IP

**Request body:**
```json
{ "email": "jane@example.com", "password": "secret123" }
```

**Success `200`:**
```json
{
  "data": {
    "user": { "id": 1, "name": "Jane Smith", "email": "jane@example.com" },
    "accessToken": "eyJ..."
  }
}
```

**Errors:**

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing fields |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password |

---

### POST `/auth/refresh`

**Auth:** Reads `refreshToken` httpOnly cookie  
**Rate limit:** None

**Request body:** None

**Success `200`:**
```json
{ "data": { "accessToken": "eyJ..." } }
```

**Errors:**

| Status | Code | Condition |
|---|---|---|
| 401 | `TOKEN_EXPIRED` | Cookie missing or refresh token expired |

---

### POST `/auth/logout`

**Auth:** Required  
**Success `204`:** No content. Clears refresh cookie.

---

### GET `/auth/me`

**Auth:** Required

**Success `200`:**
```json
{
  "data": {
    "user": { "id": 1, "name": "Jane Smith", "email": "jane@example.com", "avatarUrl": null, "createdAt": "2026-06-27T..." }
  }
}
```

---

## 4. Task Endpoints

### GET `/tasks`

**Auth:** Required  
**Query params:**

| Param | Type | Description |
|---|---|---|
| `today` | boolean | Tasks due today + overdue |
| `upcoming` | boolean | Tasks due in next 7 days |
| `completed` | boolean | Only completed tasks |
| `projectId` | number | Tasks in a specific project |
| `labelId` | number | Tasks with a specific label |
| `priority` | `P1\|P2\|P3\|NONE` | Filter by priority |
| `limit` | number | Max results (default 50) |
| `cursor` | number | Last task ID seen (pagination) |

**Success `200`:**
```json
{
  "data": [
    {
      "id": 1,
      "title": "Fix login bug",
      "description": "The token refresh flow crashes on mobile",
      "completed": false,
      "completedAt": null,
      "priority": "P1",
      "dueDate": "2026-06-25",
      "orderIndex": 0,
      "recurring": null,
      "projectId": 2,
      "parentId": null,
      "project": { "id": 2, "name": "Work", "color": "#6366F1" },
      "labels": [{ "id": 1, "name": "backend", "color": "#EF4444" }],
      "subtasks": [],
      "createdAt": "2026-06-20T09:00:00.000Z",
      "updatedAt": "2026-06-25T14:22:00.000Z"
    }
  ]
}
```

---

### POST `/tasks`

**Auth:** Required

**Request body:**
```json
{
  "title": "Write unit tests",
  "description": "Cover auth controller and task controller",
  "dueDate": "2026-06-27",
  "priority": "P2",
  "projectId": 2,
  "parentId": null
}
```
Only `title` is required.

**Success `201`:** Returns created task object (same shape as GET item).

**Errors:**

| Status | Code | Condition |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing title or invalid fields |
| 404 | `PROJECT_NOT_FOUND` | projectId doesn't belong to user |

---

### GET `/tasks/:id`

**Auth:** Required

**Success `200`:** Returns single task with subtasks array populated.

**Errors:**

| Status | Code | Condition |
|---|---|---|
| 403 | `FORBIDDEN` | Task belongs to another user |
| 404 | `TASK_NOT_FOUND` | Task ID doesn't exist |

---

### PATCH `/tasks/:id`

**Auth:** Required

**Request body:** Any subset of task fields:
```json
{
  "title": "Write unit tests (updated)",
  "dueDate": "2026-06-28",
  "priority": "P1",
  "projectId": 3
}
```

**Success `200`:** Returns updated task object.

---

### DELETE `/tasks/:id`

**Auth:** Required

**Success `204`:** No content.

Note: Deleting a parent task cascades to delete all its subtasks (enforced at DB level).

---

### PATCH `/tasks/:id/complete`

**Auth:** Required

**Request body:**
```json
{ "completed": true }
```

**Success `200`:** Returns updated task. If task has `recurring` set and `completed` is `true`, creates the next recurrence automatically.

---

### PATCH `/tasks/reorder`

**Auth:** Required

**Request body:**
```json
{ "ids": [5, 2, 8, 1, 3] }
```
Array of task IDs in the new desired order. Server sets `orderIndex` to the array position for each task.

**Success `204`:** No content.

---

## 5. Project Endpoints

### GET `/projects`

**Auth:** Required

**Success `200`:**
```json
{
  "data": [
    { "id": 1, "name": "Work", "color": "#6366F1", "orderIndex": 0, "taskCount": 5 },
    { "id": 2, "name": "Personal", "color": "#10B981", "orderIndex": 1, "taskCount": 2 }
  ]
}
```

---

### POST `/projects`

**Request body:**
```json
{ "name": "Side Projects", "color": "#F59E0B" }
```

**Success `201`:** Returns created project object.

---

### PATCH `/projects/:id`

**Request body:** Any subset of `name`, `color`, `orderIndex`.

**Success `200`:** Returns updated project.

---

### DELETE `/projects/:id`

**Success `204`:** Deletes project and all its tasks (cascade).

---

## 6. Label Endpoints

### GET `/labels`

**Success `200`:**
```json
{
  "data": [
    { "id": 1, "name": "backend", "color": "#EF4444" },
    { "id": 2, "name": "testing", "color": "#3B82F6" }
  ]
}
```

### POST `/labels`

**Request body:** `{ "name": "backend", "color": "#EF4444" }`  
**Success `201`:** Returns created label.

### PATCH `/labels/:id`

**Request body:** Any subset of `name`, `color`.  
**Success `200`:** Returns updated label.

### DELETE `/labels/:id`

**Success `204`:** Removes label from all tasks, then deletes it.

---

## 7. Standard Error Codes

| Code | HTTP Status | Meaning |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Request body failed Zod schema |
| `UNAUTHORIZED` | 401 | No or invalid access token |
| `TOKEN_EXPIRED` | 401 | Access token expired (client should refresh) |
| `FORBIDDEN` | 403 | Resource exists but belongs to another user |
| `NOT_FOUND` | 404 | Resource not found |
| `TASK_NOT_FOUND` | 404 | Specific task not found |
| `PROJECT_NOT_FOUND` | 404 | Specific project not found |
| `EMAIL_TAKEN` | 409 | Email already registered |
| `INVALID_CREDENTIALS` | 401 | Wrong email or password |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## 8. Express App Bootstrap

```typescript
// server/src/index.ts
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes    from './routes/auth.routes.js';
import taskRoutes    from './routes/tasks.routes.js';
import projectRoutes from './routes/projects.routes.js';
import labelRoutes   from './routes/labels.routes.js';
import { errorMiddleware } from './middleware/error.middleware.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth',     authRoutes);
app.use('/api/tasks',    taskRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/labels',   labelRoutes);

app.use(errorMiddleware);

app.listen(Number(process.env.PORT ?? 3001), () => {
  console.log(`API running on port ${process.env.PORT ?? 3001}`);
});
```

---

## 9. Route Files

```typescript
// server/src/routes/tasks.routes.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import * as tasks from '../controllers/tasks.controller.js';

const router = Router();
router.use(authenticate);           // All task routes require auth

router.get('/',              tasks.list);
router.post('/',             tasks.create);
router.get('/:id',           tasks.getOne);
router.patch('/reorder',     tasks.reorder);   // must be before /:id
router.patch('/:id',         tasks.update);
router.delete('/:id',        tasks.remove);
router.patch('/:id/complete', tasks.complete);

export default router;
```

---

## 10. Controller Pattern

```typescript
// server/src/controllers/tasks.controller.ts  (abbreviated)
import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { prisma } from '../lib/prisma.js';
import { createTaskSchema } from '../schemas/task.schema.js';

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const body = createTaskSchema.safeParse(req.body);
    if (!body.success)
      return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });

    const task = await prisma.task.create({
      data: { ...body.data, userId: req.userId },
      include: { project: true, labels: true, subtasks: true },
    });

    return res.status(201).json({ data: task });
  } catch (err) {
    next(err);
  }
}
```
