# 04 — Authentication Design (Low Level Design)

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Overview

The app uses **JWT (JSON Web Token)** authentication with a two-token strategy:

| Token | Storage | Expiry | Purpose |
|---|---|---|---|
| **Access Token** | JS memory (Zustand store) | 15 minutes | Authorizes API requests via `Authorization` header |
| **Refresh Token** | httpOnly cookie | 7 days | Silently renews the access token without re-login |

This approach avoids storing the access token in `localStorage` (XSS risk) while keeping the refresh token safe from JavaScript access (httpOnly).

---

## 2. Registration Flow

```
CLIENT                              SERVER                         DATABASE
  │                                    │                               │
  │── POST /api/auth/register ────────▶│                               │
  │   { name, email, password }        │                               │
  │                                    │── Validate inputs (Zod) ─────▶│
  │                                    │                               │
  │                                    │── Check email exists ────────▶│
  │                                    │◄─ email not found ────────────│
  │                                    │                               │
  │                                    │── bcrypt.hash(password, 12)   │
  │                                    │                               │
  │                                    │── INSERT users row ──────────▶│
  │                                    │◄─ { id: 1, email, name } ─────│
  │                                    │                               │
  │                                    │── sign accessToken  (15m)     │
  │                                    │── sign refreshToken (7d)      │
  │                                    │                               │
  │◄── 201 { user, accessToken } ─────│
  │    Set-Cookie: refreshToken=...    │  (httpOnly, Secure, SameSite=Strict)
  │                                    │
  │── Store accessToken in Zustand     │
  │── Redirect to /inbox               │
```

**Validation Rules (Zod schema):**
```typescript
const registerSchema = z.object({
  name:     z.string().min(1).max(100),
  email:    z.string().email().toLowerCase(),
  password: z.string().min(8).max(128),
});
```

**Error Responses:**
| Case | HTTP Status | Error Code |
|---|---|---|
| Validation fails | 400 | `VALIDATION_ERROR` |
| Email already exists | 409 | `EMAIL_TAKEN` |
| Server error | 500 | `INTERNAL_ERROR` |

---

## 3. Login Flow

```
CLIENT                              SERVER                         DATABASE
  │                                    │                               │
  │── POST /api/auth/login ───────────▶│                               │
  │   { email, password }              │                               │
  │                                    │── Validate inputs (Zod) ──────│
  │                                    │                               │
  │                                    │── SELECT user WHERE email ───▶│
  │                                    │◄─ user row (or null) ─────────│
  │                                    │                               │
  │                                    │  if user not found:
  │                                    │── artificial delay (200ms)    │
  │◄── 401 { INVALID_CREDENTIALS } ───│  (prevents email enumeration) │
  │                                    │                               │
  │                                    │── bcrypt.compare(pw, hash)    │
  │                                    │                               │
  │                                    │  if mismatch:
  │◄── 401 { INVALID_CREDENTIALS } ───│                               │
  │                                    │                               │
  │                                    │── sign accessToken  (15m)     │
  │                                    │── sign refreshToken (7d)      │
  │                                    │                               │
  │◄── 200 { user, accessToken } ─────│
  │    Set-Cookie: refreshToken=...    │
  │                                    │
  │── Store accessToken in Zustand     │
  │── Redirect to /inbox               │
```

---

## 4. Token Refresh Flow

```
CLIENT                              SERVER
  │                                    │
  │  [Access token expires — 401]      │
  │                                    │
  │── POST /api/auth/refresh ─────────▶│
  │   Cookie: refreshToken=...         │
  │                                    │── Read cookie
  │                                    │── jwt.verify(refreshToken, REFRESH_SECRET)
  │                                    │
  │                                    │  if invalid / expired:
  │◄── 401 { TOKEN_EXPIRED } ─────────│── Clear cookie
  │── Redirect to /login               │
  │                                    │
  │                                    │  if valid:
  │                                    │── sign new accessToken (15m)
  │◄── 200 { accessToken } ───────────│
  │                                    │
  │── Store new accessToken            │
  │── Retry the original request       │
```

---

## 5. Request Authorization Flow

```
CLIENT                              SERVER (every protected route)
  │                                    │
  │── GET /api/tasks ─────────────────▶│
  │   Authorization: Bearer <token>    │
  │                                    │── authMiddleware:
  │                                    │     extract Bearer token
  │                                    │     jwt.verify(token, ACCESS_SECRET)
  │                                    │
  │                                    │  if missing / invalid:
  │◄── 401 { UNAUTHORIZED } ──────────│
  │                                    │
  │                                    │  if valid:
  │                                    │     req.userId = payload.sub
  │                                    │     next()
  │                                    │
  │                                    │── controller:
  │                                    │     prisma.task.findMany({ where: { userId: req.userId } })
  │◄── 200 { data: [...] } ───────────│
```

---

## 6. Logout Flow

```
CLIENT                              SERVER
  │                                    │
  │── POST /api/auth/logout ──────────▶│
  │   Authorization: Bearer <token>    │
  │                                    │── Clear refreshToken cookie
  │◄── 204 No Content ────────────────│
  │                                    │
  │── Clear accessToken from Zustand   │
  │── Redirect to /login               │
```

---

## 7. Implementation Details

### 7.1 Password Hashing (`bcrypt`)

```typescript
import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
```

**Why 12 rounds?** At 12 rounds, bcrypt takes ~250ms per hash on a modern server — fast enough for UX, slow enough to make brute-force attacks infeasible (10,000 guesses/second → 250 seconds per hash).

---

### 7.2 JWT Signing & Verification

```typescript
import jwt from "jsonwebtoken";

const ACCESS_SECRET  = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;

export function signAccessToken(userId: number): string {
  return jwt.sign({ sub: userId }, ACCESS_SECRET, { expiresIn: "15m" });
}

export function signRefreshToken(userId: number): string {
  return jwt.sign({ sub: userId }, REFRESH_SECRET, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string): { sub: number } {
  return jwt.verify(token, ACCESS_SECRET) as { sub: number };
}

export function verifyRefreshToken(token: string): { sub: number } {
  return jwt.verify(token, REFRESH_SECRET) as { sub: number };
}
```

---

### 7.3 Auth Middleware

```typescript
// server/src/middleware/auth.middleware.ts
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../lib/jwt.js";

export interface AuthRequest extends Request {
  userId: number;
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "No token provided" } });
  }

  const token = header.slice(7);

  try {
    const payload = verifyAccessToken(token);
    req.userId = Number(payload.sub);
    next();
  } catch {
    return res.status(401).json({ error: { code: "TOKEN_EXPIRED", message: "Access token expired" } });
  }
}
```

---

### 7.4 Refresh Cookie Settings

```typescript
const COOKIE_OPTIONS = {
  httpOnly: true,           // JS cannot read this cookie
  secure: process.env.NODE_ENV === "production",  // HTTPS only in prod
  sameSite: "strict" as const,  // No cross-site requests
  maxAge: 7 * 24 * 60 * 60 * 1000,  // 7 days in ms
  path: "/api/auth",        // Cookie only sent to /api/auth/* routes
};

res.cookie("refreshToken", token, COOKIE_OPTIONS);
```

---

### 7.5 Axios Interceptor (Client)

```typescript
// client/src/lib/axiosClient.ts
import axios from "axios";
import { useAuthStore } from "../store/authStore";

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL, withCredentials: true });

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    if (error.response?.status === 401 && !original._retry && !isRefreshing) {
      original._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post("/auth/refresh");
        useAuthStore.getState().setAccessToken(data.data.accessToken);
        isRefreshing = false;
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(original);
      } catch {
        isRefreshing = false;
        useAuthStore.getState().logout();
        window.location.href = "/auth/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

---

### 7.6 Zustand Auth Store (Client)

```typescript
// client/src/store/authStore.ts
import { create } from "zustand";

interface User {
  id: number;
  name: string;
  email: string;
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setAuth: (user: User, token: string) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  setAuth: (user, accessToken) => set({ user, accessToken }),
  setAccessToken: (accessToken) => set({ accessToken }),
  logout: () => set({ user: null, accessToken: null }),
}));
```

---

### 7.7 Auth Controller

```typescript
// server/src/controllers/auth.controller.ts
import { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { hashPassword, verifyPassword } from "../lib/bcrypt.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt.js";
import { COOKIE_OPTIONS } from "../lib/cookies.js";
import { registerSchema, loginSchema } from "../schemas/auth.schema.js";

export async function register(req: Request, res: Response) {
  const body = registerSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: body.error.flatten() } });

  const { name, email, password } = body.data;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return res.status(409).json({ error: { code: "EMAIL_TAKEN", message: "Email already registered" } });

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({ data: { name, email, passwordHash } });

  const accessToken  = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id);

  res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);
  return res.status(201).json({ data: { user: { id: user.id, name: user.name, email: user.email }, accessToken } });
}

export async function login(req: Request, res: Response) {
  const body = loginSchema.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: body.error.flatten() } });

  const { email, password } = body.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Constant-time check to prevent email enumeration
  const hash = user?.passwordHash ?? "$2b$12$invalidhashfortimingattack00000000000000000000000000000";
  const valid = await verifyPassword(password, hash);

  if (!user || !valid) return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } });

  const accessToken  = signAccessToken(user.id);
  const refreshToken = signRefreshToken(user.id);

  res.cookie("refreshToken", refreshToken, COOKIE_OPTIONS);
  return res.json({ data: { user: { id: user.id, name: user.name, email: user.email }, accessToken } });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refreshToken;
  if (!token) return res.status(401).json({ error: { code: "TOKEN_EXPIRED", message: "No refresh token" } });

  try {
    const payload     = verifyRefreshToken(token);
    const accessToken = signAccessToken(Number(payload.sub));
    return res.json({ data: { accessToken } });
  } catch {
    res.clearCookie("refreshToken", { path: "/api/auth" });
    return res.status(401).json({ error: { code: "TOKEN_EXPIRED", message: "Refresh token expired" } });
  }
}

export async function logout(_req: Request, res: Response) {
  res.clearCookie("refreshToken", { path: "/api/auth" });
  return res.status(204).send();
}

export async function getMe(req: any, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, email: true, avatarUrl: true, createdAt: true },
  });
  if (!user) return res.status(404).json({ error: { code: "NOT_FOUND", message: "User not found" } });
  return res.json({ data: { user } });
}
```

---

## 8. Auth Routes

```typescript
// server/src/routes/auth.routes.ts
import { Router } from "express";
import * as auth from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import rateLimit from "express-rate-limit";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 60 * 1000,   // 1 minute window
  max: 10,               // 10 requests per minute per IP
  message: { error: { code: "RATE_LIMITED", message: "Too many attempts. Try again in 1 minute." } },
});

router.post("/register", authLimiter, auth.register);
router.post("/login",    authLimiter, auth.login);
router.post("/refresh",              auth.refresh);
router.post("/logout",  authenticate, auth.logout);
router.get("/me",       authenticate, auth.getMe);

export default router;
```

---

## 9. Security Checklist

| # | Control | Implementation |
|---|---|---|
| 1 | Passwords hashed | bcrypt, 12 rounds |
| 2 | Access token in memory | Zustand store (not localStorage) |
| 3 | Refresh token in httpOnly cookie | JS cannot read it |
| 4 | Short access token expiry | 15 minutes |
| 5 | Constant-time password compare | bcrypt.compare always runs, even for missing users |
| 6 | Generic auth error message | "Invalid email or password" — never reveals which is wrong |
| 7 | Rate limiting on auth routes | 10 req/min per IP |
| 8 | HTTPS only for refresh cookie | `secure: true` in production |
| 9 | SameSite=Strict on cookie | Prevents CSRF attacks |
| 10 | Cookie path restricted | `/api/auth` only — not sent on every request |
| 11 | Input validation | Zod schema on both client and server |
| 12 | No sensitive data in JWT payload | Only `{ sub: userId, iat, exp }` |
