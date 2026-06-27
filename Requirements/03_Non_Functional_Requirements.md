# 03 — Non-Functional Requirements

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Performance

| ID | Requirement | Target |
|---|---|---|
| NFR-PERF-01 | Page initial load (First Contentful Paint) | < 1.5 seconds on fast 3G |
| NFR-PERF-02 | API response time (p95) | < 200ms for all list endpoints |
| NFR-PERF-03 | Task create / update API response | < 100ms |
| NFR-PERF-04 | Search results appear | < 300ms after user stops typing (debounced) |
| NFR-PERF-05 | UI interaction feedback (button click, checkbox) | < 100ms (optimistic update) |
| NFR-PERF-06 | Frontend bundle size (gzipped) | < 200KB initial JS |

---

## 2. Security

| ID | Requirement | Detail |
|---|---|---|
| NFR-SEC-01 | Password storage | Hashed with bcrypt, minimum 12 salt rounds. Plaintext never stored or logged. |
| NFR-SEC-02 | Authentication | JWT access token (15 min expiry) + httpOnly refresh token cookie (7 days). |
| NFR-SEC-03 | Authorization | Every API endpoint verifies the resource (task, project, label) belongs to the authenticated user. No cross-user data access. |
| NFR-SEC-04 | Input validation | All inputs validated with Zod schemas on both client and server. |
| NFR-SEC-05 | SQL injection prevention | All DB queries via Prisma ORM parameterized queries. No raw SQL with user input. |
| NFR-SEC-06 | XSS prevention | React's default JSX escaping. No use of `dangerouslySetInnerHTML` with user content. |
| NFR-SEC-07 | CORS policy | API accepts requests only from the configured frontend origin. |
| NFR-SEC-08 | HTTP security headers | Helmet.js enabled: `X-Content-Type-Options`, `X-Frame-Options`, `HSTS`, `CSP`. |
| NFR-SEC-09 | Rate limiting | Auth endpoints limited to 10 requests per minute per IP. |
| NFR-SEC-10 | Sensitive data in logs | No passwords, tokens, or PII logged. |

---

## 3. Accessibility

The app targets **WCAG 2.1 Level AA** compliance.

| ID | Requirement | Detail |
|---|---|---|
| NFR-A11Y-01 | Color contrast | Minimum 4.5:1 ratio for normal text; 3:1 for large text. |
| NFR-A11Y-02 | Keyboard navigation | All interactive elements reachable and operable via keyboard alone. |
| NFR-A11Y-03 | Focus indicators | Visible focus ring on all focusable elements (not removed via `outline: none`). |
| NFR-A11Y-04 | ARIA labels | All icon-only buttons have `aria-label`. Dynamic content updates use `aria-live`. |
| NFR-A11Y-05 | Screen reader support | Semantic HTML (`<button>`, `<input>`, `<nav>`, `<main>`) used throughout. |
| NFR-A11Y-06 | Dark mode | Supported via CSS `prefers-color-scheme` + manual toggle. |
| NFR-A11Y-07 | Reduced motion | Animations respect `prefers-reduced-motion` media query. |

---

## 4. Usability

| ID | Requirement | Detail |
|---|---|---|
| NFR-UX-01 | Task creation speed | A user can create a task in ≤ 2 interactions from any screen. |
| NFR-UX-02 | Error messages | Validation errors appear inline, adjacent to the relevant field, within 200ms. |
| NFR-UX-03 | Empty states | Every empty list shows a friendly illustration and a clear call to action. |
| NFR-UX-04 | Undo support | Completing or deleting a task shows a toast with an "Undo" action for 5 seconds. |
| NFR-UX-05 | Loading states | All async operations show a loading indicator if response takes > 200ms. |
| NFR-UX-06 | Responsive layout | Fully functional on screen widths from 375px (mobile) to 2560px (4K desktop). |

---

## 5. Reliability

| ID | Requirement | Detail |
|---|---|---|
| NFR-REL-01 | Data persistence | All task data is persisted in PostgreSQL; no data loss on browser close or refresh. |
| NFR-REL-02 | Optimistic UI recovery | If a server request fails after an optimistic update, the UI reverts and shows an error toast. |
| NFR-REL-03 | Graceful error handling | API errors return structured JSON `{ error: { code, message } }`, never raw stack traces. |
| NFR-REL-04 | Client-side error boundary | React Error Boundaries catch rendering errors and show a fallback UI instead of a blank page. |

---

## 6. Maintainability

| ID | Requirement | Detail |
|---|---|---|
| NFR-MAINT-01 | TypeScript | All source files use TypeScript; `strict` mode enabled. |
| NFR-MAINT-02 | Linting | ESLint + Prettier enforced via pre-commit hooks. |
| NFR-MAINT-03 | Test coverage | Minimum 70% line coverage on backend controllers; key UI flows covered with integration tests. |
| NFR-MAINT-04 | Environment config | All secrets and environment-specific values in `.env` files (never committed to git). |
| NFR-MAINT-05 | Database migrations | Schema changes managed via Prisma migrations; no manual schema edits. |

---

## 7. Scalability (Training Context)

These are design-level considerations for learning purposes; the training app does not need to handle production-scale load.

| Consideration | Approach |
|---|---|
| Database indexing | Index on `Task.userId`, `Task.projectId`, `Task.dueDate` for fast filtering |
| Pagination | Task list endpoints support `limit` and `cursor` pagination |
| Stateless API | JWT-based auth means the API server is horizontally scalable (no server-side sessions) |
| Connection pooling | Prisma's built-in connection pool handles concurrent requests efficiently |
