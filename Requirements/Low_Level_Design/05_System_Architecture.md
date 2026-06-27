# 05 — System Architecture (Low Level Design)

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026  
**Source:** DESIGN_DOCUMENT.md §5

---

## 1. Overview

The Todo App is a full-stack, single-page application. The frontend is a React SPA served by Vite's dev server (or a static file host in production). It communicates with an Express.js REST API over HTTPS. The API persists data in PostgreSQL via Prisma ORM. An optional MCP server wraps the REST API to expose AI-friendly tools to Claude.

---

## 2. Full System Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                          CLIENT (Browser)                             │
│                                                                       │
│  ┌──────────────────────────────────────────────────────────────┐    │
│  │                    React SPA  (Vite / port 5173)              │    │
│  │                                                               │    │
│  │  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐ │    │
│  │  │ React Router│  │   Zustand    │  │   TanStack Query    │ │    │
│  │  │  (routing)  │  │ (auth, UI)   │  │ (server state cache)│ │    │
│  │  └──────┬──────┘  └──────────────┘  └──────────┬──────────┘ │    │
│  │         │                                        │            │    │
│  │  ┌──────▼──────────────────────────────────────▼──────────┐ │    │
│  │  │              Axios HTTP Client                          │ │    │
│  │  │  • Attaches Bearer token to every request               │ │    │
│  │  │  • Intercepts 401 → auto-refresh → retry               │ │    │
│  │  └──────────────────────────────┬──────────────────────────┘ │    │
│  └─────────────────────────────────┼──────────────────────────── ┘    │
└────────────────────────────────────┼─────────────────────────────────┘
                                     │ HTTPS  (JSON REST)
                                     │ Authorization: Bearer <token>
                                     ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    Express.js API Server  (port 3001)                 │
│                                                                       │
│  Request pipeline (every request):                                    │
│  Helmet → CORS → JSON parser → Rate limiter → Auth middleware         │
│                        │                                              │
│          ┌─────────────┼─────────────────┐                           │
│          ▼             ▼                 ▼                            │
│   /api/auth      /api/tasks       /api/projects                      │
│   /api/labels    /api/users                                          │
│          │             │                 │                            │
│          └─────────────┼─────────────────┘                           │
│                        │ Controller layer (business logic)            │
│                        ▼                                              │
│              ┌─────────────────┐                                      │
│              │   Prisma Client │                                      │
│              └────────┬────────┘                                      │
└───────────────────────┼──────────────────────────────────────────────┘
                        │ TCP (Prisma connection pool)
                        ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    PostgreSQL 16  (port 5432)                         │
│                                                                       │
│   Tables: users · projects · tasks · labels · _task_labels           │
└──────────────────────────────────────────────────────────────────────┘

        (optional AI layer)
┌──────────────────────────────────────────────────────────────────────┐
│                    Todo MCP Server  (stdio)                           │
│                                                                       │
│   Tools: create_task · list_tasks · complete_task · search_tasks …   │
│          ↓  calls REST API via Axios  ↓                               │
│          same Express.js server above                                 │
└──────────────────────────────────────────────────────────────────────┘
          ↑ Claude Desktop / Claude Code reads MCP tools via stdio
```

---

## 3. Request Lifecycle (Happy Path)

Step-by-step for `GET /api/tasks?today=true`:

```
1.  React component mounts → TanStack Query calls useTasks({ today: true })
2.  useTasks calls api/tasks.ts → apiClient.get('/tasks', { params: { today: true } })
3.  Axios request interceptor reads accessToken from Zustand, sets Authorization header
4.  Browser sends:  GET http://localhost:3001/api/tasks?today=true
                    Authorization: Bearer eyJ...
5.  Helmet middleware sets security headers (X-Frame-Options, CSP, etc.)
6.  CORS middleware checks Origin header matches CLIENT_ORIGIN env var
7.  express.json() parses request body (none for GET)
8.  rateLimiter skips (only enforced on /auth routes)
9.  authenticate middleware: extracts token → jwt.verify() → sets req.userId
10. Router matches GET /tasks → tasks.controller.listTasks(req, res)
11. Controller builds Prisma query:
       prisma.task.findMany({ where: { userId: req.userId, dueDate: { lte: today }, completed: false } })
12. Prisma generates parameterized SQL → sends to PostgreSQL connection pool
13. PostgreSQL executes query, returns rows
14. Prisma maps rows → Task[] TypeScript objects
15. Controller sends: res.json({ data: tasks })
16. Axios response interceptor: no error → returns response.data
17. TanStack Query caches result with key ['tasks', { today: true }]
18. React re-renders with tasks data
```

---

## 4. Token Refresh Lifecycle (401 Recovery)

```
1.  Access token expires (15 min TTL)
2.  Next API call returns 401 { code: 'TOKEN_EXPIRED' }
3.  Axios response interceptor catches 401
4.  Sets _retry = true to prevent infinite loop
5.  Calls POST /api/auth/refresh (browser auto-sends httpOnly refresh cookie)
6.  Server verifies refresh token → issues new access token
7.  Interceptor stores new token in Zustand
8.  Interceptor retries original request with new token
9.  Original request succeeds transparently — user sees nothing
```

If refresh also fails (token expired or revoked):
```
10. Zustand.logout() clears user + token
11. window.location.href = '/auth/login'
```

---

## 5. Port & Process Map

| Process | Port | Start Command | Notes |
|---|---|---|---|
| React SPA (Vite) | 5173 | `npm run dev` in `client/` | HMR enabled in dev |
| Express API | 3001 | `npm run dev` in `server/` | ts-node-dev for hot reload |
| PostgreSQL | 5432 | `docker-compose up db` or system service | |
| MCP Server | stdio | `node dist/mcp/index.js` | No TCP port — uses stdin/stdout |

---

## 6. Environment Boundary

| Config | Client (`client/.env`) | Server (`server/.env`) |
|---|---|---|
| API URL | `VITE_API_BASE_URL=http://localhost:3001/api` | — |
| DB URL | — | `DATABASE_URL=postgresql://...` |
| JWT secrets | — | `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` |
| CORS origin | — | `CLIENT_ORIGIN=http://localhost:5173` |
| Port | — | `PORT=3001` |

Client-side `.env` values are embedded into the JS bundle at build time (Vite replaces `import.meta.env.VITE_*`). **Never put secrets in `client/.env`.**

---

## 7. Error Handling Architecture

### Server — Global Error Handler

```typescript
// server/src/middleware/error.middleware.ts
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  if (res.headersSent) return next(err);
  return res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' }
  });
});
```

All controllers use `try/catch` and call `next(err)` on failure. Error details (stack traces) are **never sent to the client** in production.

### Client — React Error Boundary

```tsx
// client/src/components/ErrorBoundary.tsx
class ErrorBoundary extends React.Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError)
      return <div>Something went wrong. <button onClick={() => window.location.reload()}>Reload</button></div>;
    return this.props.children;
  }
}
```

Wraps the entire `<App />` and each major route to prevent blank-screen crashes.

---

## 8. Scalability Notes (for learning)

| Concern | Current Approach | Production Upgrade Path |
|---|---|---|
| Stateless API | JWT (no session store) | Already horizontally scalable |
| DB connections | Prisma pool (default 5) | Increase pool size or add PgBouncer |
| Static assets | Served by Vite dev server | Move to CDN (Cloudflare, S3 + CloudFront) |
| API hosting | Single Node process | Add PM2 cluster or containerize with Docker |
| DB hosting | Local PostgreSQL | Managed (Supabase, Railway, Neon) |
