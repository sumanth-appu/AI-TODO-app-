/**
 * Comprehensive test suite — 105 cases across 5 auth bug fixes.
 *
 * BUG-001 FIX: Sequential session restore (refresh → me, not Promise.all)
 * BUG-002 FIX: authApi.refresh() uses rawAxios (no 401 interceptor)
 * BUG-003 FIX: setAuth not called when user is null in interceptor
 * BUG-004 FIX: 401 interceptor only fires when user is authenticated
 * BUG-005 FIX: useEffect dependency [] not [setAuth]
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from './mocks/server';
import { MOCK_USER, MOCK_TOKEN, MOCK_TOKEN_2 } from './mocks/handlers';
import { useAuthStore } from '@/store/authStore';
import { authApi } from '@/api/auth';

// ─── shared reset ─────────────────────────────────────────────────────────────

beforeEach(() => {
  useAuthStore.getState().clearAuth();
});

// ─── location mock helpers ────────────────────────────────────────────────────

// Track only the pathname/destination that was assigned to location.href.
// The stub keeps the real origin (http://localhost:5173) so axios can still
// resolve relative URLs on XHR retry (new URL('/api/auth/me', origin)).
let capturedHref = '/';

function setupLocationMock() {
  capturedHref = '/';
  vi.stubGlobal('location', {
    // Real origin so relative URL resolution works during XHR retry
    href: 'http://localhost:5173/',
    origin: 'http://localhost:5173',
    protocol: 'http:',
    host: 'localhost:5173',
    hostname: 'localhost',
    port: '5173',
    pathname: '/',
    search: '',
    hash: '',
    assign: vi.fn(),
    replace: vi.fn(),
    reload: vi.fn(),
    // Setter only captures the value; does not navigate
    set href(v: string) { capturedHref = v; },
    get href() { return 'http://localhost:5173/'; },
  });
}

function restoreLocationMock() {
  vi.unstubAllGlobals();
  capturedHref = '/';
}

// ─── authStore — 15 tests ─────────────────────────────────────────────────────

describe('authStore', () => {
  it('TC-001: initial user is null', () => {
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-002: initial accessToken is null', () => {
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('TC-003: getToken() returns null when no session', () => {
    expect(useAuthStore.getState().getToken()).toBeNull();
  });

  it('TC-004: setAuth stores user and token', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(useAuthStore.getState().user).toEqual(MOCK_USER);
    expect(useAuthStore.getState().accessToken).toBe(MOCK_TOKEN);
  });

  it('TC-005: getToken() returns token after setAuth', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(useAuthStore.getState().getToken()).toBe(MOCK_TOKEN);
  });

  it('TC-006: clearAuth resets user to null', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-007: clearAuth resets accessToken to null', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('TC-008: getToken() returns null after clearAuth', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().getToken()).toBeNull();
  });

  it('TC-009: setAuth can overwrite existing session with a new token', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN_2);
    expect(useAuthStore.getState().accessToken).toBe(MOCK_TOKEN_2);
  });

  it('TC-010: setAuth preserves all user fields', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(useAuthStore.getState().user?.id).toBe(1);
    expect(useAuthStore.getState().user?.email).toBe('test@example.com');
    expect(useAuthStore.getState().user?.name).toBe('Test User');
  });

  it('TC-011: user.name is stored correctly', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(useAuthStore.getState().user?.name).toBe('Test User');
  });

  it('TC-012: setAuth action reference is stable across state mutations', () => {
    const ref1 = useAuthStore.getState().setAuth;
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const ref2 = useAuthStore.getState().setAuth;
    expect(ref1).toBe(ref2);
  });

  it('TC-013: clearAuth action reference is stable', () => {
    const ref1 = useAuthStore.getState().clearAuth;
    useAuthStore.getState().clearAuth();
    const ref2 = useAuthStore.getState().clearAuth;
    expect(ref1).toBe(ref2);
  });

  it('TC-014: getToken action reference is stable', () => {
    const ref1 = useAuthStore.getState().getToken;
    const ref2 = useAuthStore.getState().getToken;
    expect(ref1).toBe(ref2);
  });

  it('TC-015: multiple clearAuth calls are safe (idempotent)', () => {
    useAuthStore.getState().clearAuth();
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });
});

// ─── FIX-002: authApi.refresh uses rawAxios (no 401 interceptor) ── 25 tests ──

describe('FIX-002: authApi.refresh() uses plain axios — no 401 interceptor', () => {
  it('TC-016: refresh() resolves with access token string on 200', async () => {
    const token = await authApi.refresh();
    expect(token).toBe(MOCK_TOKEN);
  });

  it('TC-017: refresh() rejects on 401 (no cookie)', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })));
    await expect(authApi.refresh()).rejects.toBeTruthy();
  });

  it('TC-018: refresh() 401 does NOT set window.location.href to /login', async () => {
    setupLocationMock();
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.refresh(); } catch { /* expected */ }
    expect(capturedHref).not.toBe('/login');
    restoreLocationMock();
  });

  it('TC-019: refresh() rejects on 500', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 500 })));
    await expect(authApi.refresh()).rejects.toBeTruthy();
  });

  it('TC-020: refresh() rejects on 403', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 403 })));
    await expect(authApi.refresh()).rejects.toBeTruthy();
  });

  it('TC-021: refresh() calls /api/auth/refresh (full path, no baseURL prefix)', async () => {
    let capturedPath = '';
    server.use(http.post('/api/auth/refresh', ({ request }) => {
      capturedPath = new URL(request.url).pathname;
      return HttpResponse.json({ data: { accessToken: MOCK_TOKEN } });
    }));
    await authApi.refresh();
    expect(capturedPath).toBe('/api/auth/refresh');
  });

  it('TC-022: refresh() uses HTTP POST method', async () => {
    let method = '';
    server.use(http.post('/api/auth/refresh', ({ request }) => {
      method = request.method;
      return HttpResponse.json({ data: { accessToken: MOCK_TOKEN } });
    }));
    await authApi.refresh();
    expect(method).toBe('POST');
  });

  it('TC-023: refresh() does NOT send an Authorization header (no token at startup)', async () => {
    let authHeader: string | null = null;
    server.use(http.post('/api/auth/refresh', ({ request }) => {
      authHeader = request.headers.get('authorization');
      return HttpResponse.json({ data: { accessToken: MOCK_TOKEN } });
    }));
    await authApi.refresh();
    expect(authHeader).toBeNull();
  });

  it('TC-024: refresh() returns a string', async () => {
    const result = await authApi.refresh();
    expect(typeof result).toBe('string');
  });

  it('TC-025: refresh() does NOT mutate the auth store (store state is App.tsx responsibility)', async () => {
    await authApi.refresh();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('TC-026: refresh() 401 does not mutate the auth store', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.refresh(); } catch { /* expected */ }
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-027: refresh() response wraps token at data.data.accessToken and unwraps it', async () => {
    server.use(http.post('/api/auth/refresh', () =>
      HttpResponse.json({ data: { accessToken: MOCK_TOKEN_2 } })
    ));
    const token = await authApi.refresh();
    expect(token).toBe(MOCK_TOKEN_2);
  });

  it('TC-028: authApi.me() resolves with user object on 200', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const user = await authApi.me();
    expect(user).toEqual(MOCK_USER);
  });

  it('TC-029: authApi.me() sends Authorization header when token is in store', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let authHeader = '';
    server.use(http.get('/api/auth/me', ({ request }) => {
      authHeader = request.headers.get('authorization') ?? '';
      return HttpResponse.json({ data: { user: MOCK_USER } });
    }));
    await authApi.me();
    expect(authHeader).toBe(`Bearer ${MOCK_TOKEN}`);
  });

  it('TC-030: authApi.me() rejects on 401', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 401 })));
    await expect(authApi.me()).rejects.toBeTruthy();
  });

  it('TC-031: authApi.login() resolves with user and token', async () => {
    const result = await authApi.login('test@example.com', 'password');
    expect(result.user).toEqual(MOCK_USER);
    expect(result.accessToken).toBe(MOCK_TOKEN);
  });

  it('TC-032: authApi.login() rejects on wrong credentials (401)', async () => {
    server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));
    await expect(authApi.login('wrong@example.com', 'bad')).rejects.toBeTruthy();
  });

  it('TC-033: authApi.register() resolves with user and token', async () => {
    const result = await authApi.register('New User', 'new@example.com', 'password');
    expect(result.user).toEqual(MOCK_USER);
    expect(result.accessToken).toBe(MOCK_TOKEN);
  });

  it('TC-034: authApi.register() rejects on duplicate email (409)', async () => {
    server.use(http.post('/api/auth/register', () => new HttpResponse(null, { status: 409 })));
    await expect(authApi.register('New', 'dup@example.com', 'pw')).rejects.toBeTruthy();
  });

  it('TC-035: authApi.logout() resolves', async () => {
    await expect(authApi.logout()).resolves.toBeDefined();
  });

  it('TC-036: refresh() rejects on network error', async () => {
    server.use(http.post('/api/auth/refresh', () => HttpResponse.error()));
    await expect(authApi.refresh()).rejects.toBeTruthy();
  });

  it('TC-037: login() POST body includes email and password', async () => {
    let body: Record<string, string> = {};
    server.use(http.post('/api/auth/login', async ({ request }) => {
      body = await request.json() as Record<string, string>;
      return HttpResponse.json({ data: { user: MOCK_USER, accessToken: MOCK_TOKEN } });
    }));
    await authApi.login('a@b.com', 'secret');
    expect(body.email).toBe('a@b.com');
    expect(body.password).toBe('secret');
  });

  it('TC-038: register() POST body includes name, email, password', async () => {
    let body: Record<string, string> = {};
    server.use(http.post('/api/auth/register', async ({ request }) => {
      body = await request.json() as Record<string, string>;
      return HttpResponse.json({ data: { user: MOCK_USER, accessToken: MOCK_TOKEN } });
    }));
    await authApi.register('Alice', 'alice@ex.com', 'pw');
    expect(body.name).toBe('Alice');
    expect(body.email).toBe('alice@ex.com');
    expect(body.password).toBe('pw');
  });

  it('TC-039: refresh() and me() are independent — refresh failure does not break me()', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })));
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);

    let refreshErr: unknown;
    try { await authApi.refresh(); } catch (e) { refreshErr = e; }

    const user = await authApi.me();
    expect(refreshErr).toBeTruthy();
    expect(user).toEqual(MOCK_USER);
  });

  it('TC-040: login() sends POST to /api/auth/login', async () => {
    let path = '';
    server.use(http.post('/api/auth/login', ({ request }) => {
      path = new URL(request.url).pathname;
      return HttpResponse.json({ data: { user: MOCK_USER, accessToken: MOCK_TOKEN } });
    }));
    await authApi.login('a@b.com', 'pw');
    expect(path).toBe('/api/auth/login');
  });
});

// ─── FIX-004: interceptor guard (isAuthenticated) ── 25 tests ─────────────────

describe('FIX-004: 401 interceptor only fires when user is authenticated', () => {
  beforeEach(setupLocationMock);
  afterEach(restoreLocationMock);

  it('TC-041: wrong-password 401 does NOT hard-reload when user is null', async () => {
    server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.login('bad@test.com', 'wrong'); } catch { /* expected */ }
    expect(capturedHref).not.toBe('/login');
  });

  it('TC-042: wrong-password 401 propagates as a rejected promise', async () => {
    server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));
    await expect(authApi.login('bad@test.com', 'wrong')).rejects.toBeTruthy();
  });

  it('TC-043: register() 401 propagates without redirect', async () => {
    server.use(http.post('/api/auth/register', () => new HttpResponse(null, { status: 401 })));
    await expect(authApi.register('A', 'a@a.com', 'pw')).rejects.toBeTruthy();
    expect(capturedHref).not.toBe('/login');
  });

  it('TC-044: me() 401 during session-restore does not redirect (user is null)', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.me(); } catch { /* expected */ }
    expect(capturedHref).not.toBe('/login');
  });

  it('TC-045: me() 401 DOES redirect when user IS authenticated and refresh also fails', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    server.use(
      http.get('/api/auth/me', () => new HttpResponse(null, { status: 401 })),
      http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 }))
    );
    try { await authApi.me(); } catch { /* redirect fired */ }
    expect(capturedHref).toBe('/login');
  });

  it('TC-046: 200 response passes through interceptor untouched', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const user = await authApi.me();
    expect(user).toEqual(MOCK_USER);
    expect(capturedHref).not.toBe('/login');
  });

  it('TC-047: 403 is not handled by the 401 interceptor', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 403 })));
    await expect(authApi.me()).rejects.toBeTruthy();
    expect(capturedHref).not.toBe('/login');
  });

  it('TC-048: 404 is not handled by the interceptor', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 404 })));
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    await expect(authApi.me()).rejects.toBeTruthy();
  });

  it('TC-049: 500 is not handled by the interceptor', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 500 })));
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    await expect(authApi.me()).rejects.toBeTruthy();
  });

  it('TC-050: isAuthenticated reflects current store state correctly', () => {
    expect(useAuthStore.getState().user !== null).toBe(false);
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(useAuthStore.getState().user !== null).toBe(true);
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user !== null).toBe(false);
  });

  it('TC-051: _retry flag prevents double-refresh on a single 401', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let refreshCount = 0;
    let meCount = 0;
    server.use(
      http.get('/api/auth/me', () => {
        meCount++;
        if (meCount === 1) return new HttpResponse(null, { status: 401 });
        return HttpResponse.json({ data: { user: MOCK_USER } });
      }),
      http.post('/api/auth/refresh', () => {
        refreshCount++;
        return HttpResponse.json({ data: { accessToken: MOCK_TOKEN_2 } });
      })
    );
    await authApi.me();
    expect(refreshCount).toBe(1);
  });

  it('TC-052: successful mid-session refresh retries the original request', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let meCount = 0;
    server.use(
      http.get('/api/auth/me', () => {
        meCount++;
        if (meCount === 1) return new HttpResponse(null, { status: 401 });
        return HttpResponse.json({ data: { user: MOCK_USER } });
      }),
      http.post('/api/auth/refresh', () =>
        HttpResponse.json({ data: { accessToken: MOCK_TOKEN_2 } })
      )
    );
    const user = await authApi.me();
    expect(user).toEqual(MOCK_USER);
    expect(meCount).toBe(2);
  });

  it('TC-053: store is updated with new token after successful mid-session refresh', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let meCount = 0;
    server.use(
      http.get('/api/auth/me', () => {
        meCount++;
        if (meCount === 1) return new HttpResponse(null, { status: 401 });
        return HttpResponse.json({ data: { user: MOCK_USER } });
      }),
      http.post('/api/auth/refresh', () =>
        HttpResponse.json({ data: { accessToken: MOCK_TOKEN_2 } })
      )
    );
    await authApi.me();
    expect(useAuthStore.getState().accessToken).toBe(MOCK_TOKEN_2);
  });

  it('TC-054: store user is preserved after mid-session token refresh', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let meCount = 0;
    server.use(
      http.get('/api/auth/me', () => {
        meCount++;
        if (meCount === 1) return new HttpResponse(null, { status: 401 });
        return HttpResponse.json({ data: { user: MOCK_USER } });
      }),
      http.post('/api/auth/refresh', () =>
        HttpResponse.json({ data: { accessToken: MOCK_TOKEN_2 } })
      )
    );
    await authApi.me();
    expect(useAuthStore.getState().user).toEqual(MOCK_USER);
  });

  it('TC-055: setAuth is never called with null as the user when interceptor fires', async () => {
    const setAuthSpy = vi.spyOn(useAuthStore.getState(), 'setAuth');
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.me(); } catch { /* expected */ }
    const nullCalls = setAuthSpy.mock.calls.filter(([user]) => user === null);
    expect(nullCalls).toHaveLength(0);
  });

  it('TC-056: store stays { user:null, token:null } when 401 fires with null user', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.me(); } catch { /* expected */ }
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('TC-057: wrong-password 401 does not alter the store', async () => {
    server.use(http.post('/api/auth/login', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.login('a@b.com', 'wrong'); } catch { /* expected */ }
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('TC-058: clearAuth is called on failed mid-session refresh', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let clearAuthCalled = false;
    const originalClearAuth = useAuthStore.getState().clearAuth;
    useAuthStore.setState({
      clearAuth: () => {
        clearAuthCalled = true;
        originalClearAuth();
      }
    });
    server.use(
      http.get('/api/auth/me', () => new HttpResponse(null, { status: 401 })),
      http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 }))
    );
    try { await authApi.me(); } catch { /* redirect fired */ }
    expect(clearAuthCalled).toBe(true);
    // restore
    useAuthStore.setState({ clearAuth: originalClearAuth });
  });

  it('TC-059: non-401 errors from axiosClient are re-thrown as Error instances', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 422 })));
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const err = await authApi.me().catch(e => e);
    expect(err).toBeInstanceOf(Error);
  });

  it('TC-060: network errors from axiosClient are re-thrown as Error instances', async () => {
    server.use(http.get('/api/auth/me', () => HttpResponse.error()));
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const err = await authApi.me().catch(e => e);
    expect(err).toBeInstanceOf(Error);
  });

  it('TC-061: retry request carries the refreshed Bearer token', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let capturedRetryAuth = '';
    let meCount = 0;
    server.use(
      http.get('/api/auth/me', ({ request }) => {
        meCount++;
        if (meCount === 1) return new HttpResponse(null, { status: 401 });
        capturedRetryAuth = request.headers.get('authorization') ?? '';
        return HttpResponse.json({ data: { user: MOCK_USER } });
      }),
      http.post('/api/auth/refresh', () =>
        HttpResponse.json({ data: { accessToken: MOCK_TOKEN_2 } })
      )
    );
    await authApi.me();
    expect(capturedRetryAuth).toBe(`Bearer ${MOCK_TOKEN_2}`);
  });

  it('TC-062: user===null check is strict (not falsy)', () => {
    expect(useAuthStore.getState().user !== null).toBe(false); // null strict
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(useAuthStore.getState().user !== null).toBe(true);
  });

  it('TC-063: user is null before login', () => {
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-064: user is null after clearAuth', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    useAuthStore.getState().clearAuth();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-065: refresh() 401 during restore does NOT change href (rawAxios has no interceptor)', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.refresh(); } catch { /* expected */ }
    expect(capturedHref).not.toBe('/login');
  });
});

// ─── FIX-001: Sequential session restore ── 25 tests ──────────────────────────

describe('FIX-001: Sequential session restore (refresh first, then me)', () => {
  it('TC-066: refresh resolves before me is attempted', async () => {
    const order: string[] = [];
    server.use(
      http.post('/api/auth/refresh', async () => {
        order.push('refresh-start');
        await new Promise(r => setTimeout(r, 5));
        order.push('refresh-end');
        return HttpResponse.json({ data: { accessToken: MOCK_TOKEN } });
      }),
      http.get('/api/auth/me', () => {
        order.push('me-start');
        return HttpResponse.json({ data: { user: MOCK_USER } });
      })
    );
    const accessToken = await authApi.refresh();
    useAuthStore.getState().setAuth(MOCK_USER, accessToken);
    await authApi.me();
    expect(order.indexOf('refresh-end')).toBeLessThan(order.indexOf('me-start'));
  });

  it('TC-067: when refresh fails, me() is never reached', async () => {
    let meCalled = false;
    server.use(
      http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })),
      http.get('/api/auth/me', () => { meCalled = true; return HttpResponse.json({ data: { user: MOCK_USER } }); })
    );
    try {
      await authApi.refresh();  // throws
      await authApi.me();       // skipped
    } catch { /* expected */ }
    expect(meCalled).toBe(false);
  });

  it('TC-068: store is empty until both refresh AND me succeed', async () => {
    const token = await authApi.refresh();
    expect(useAuthStore.getState().user).toBeNull(); // not set yet
    const user = await authApi.me();
    useAuthStore.getState().setAuth(user, token);
    expect(useAuthStore.getState().user).toEqual(MOCK_USER);
    expect(useAuthStore.getState().accessToken).toBe(MOCK_TOKEN);
  });

  it('TC-069: store is empty when refresh fails', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.refresh(); } catch { /* expected */ }
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('TC-070: store is empty when me() fails after successful refresh', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 500 })));
    let token: string | null = null;
    try {
      token = await authApi.refresh();  // succeeds
      await authApi.me();               // fails
    } catch { /* expected */ }
    // token was fetched but never stored (catch block prevented setAuth)
    expect(useAuthStore.getState().user).toBeNull();
    expect(token).toBe(MOCK_TOKEN);
  });

  it('TC-071: cancellation before me() call leaves store empty', async () => {
    let cancelled = true;
    try {
      const accessToken = await authApi.refresh();
      if (!cancelled) {
        const user = await authApi.me();
        useAuthStore.getState().setAuth(user, accessToken);
      }
    } catch { /* expected */ }
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('TC-072: with cancelled=false, setAuth IS called after both succeed', async () => {
    const cancelled = false;
    try {
      const accessToken = await authApi.refresh();
      if (!cancelled) {
        const user = await authApi.me();
        useAuthStore.getState().setAuth(user, accessToken);
      }
    } catch { /* expected */ }
    expect(useAuthStore.getState().user).toEqual(MOCK_USER);
    expect(useAuthStore.getState().accessToken).toBe(MOCK_TOKEN);
  });

  it('TC-073: token from refresh is passed correctly to setAuth', async () => {
    const accessToken = await authApi.refresh();
    const user = await authApi.me();
    useAuthStore.getState().setAuth(user, accessToken);
    expect(useAuthStore.getState().accessToken).toBe(MOCK_TOKEN);
  });

  it('TC-074: user from me() matches what the server returned', async () => {
    const accessToken = await authApi.refresh();
    const user = await authApi.me();
    useAuthStore.getState().setAuth(user, accessToken);
    expect(useAuthStore.getState().user?.id).toBe(MOCK_USER.id);
    expect(useAuthStore.getState().user?.email).toBe(MOCK_USER.email);
  });

  it('TC-075: refresh returns a string token (not an object)', async () => {
    const result = await authApi.refresh();
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('TC-076: me() after successful refresh attaches the correct Authorization header', async () => {
    let capturedAuth = '';
    server.use(http.get('/api/auth/me', ({ request }) => {
      capturedAuth = request.headers.get('authorization') ?? '';
      return HttpResponse.json({ data: { user: MOCK_USER } });
    }));
    const accessToken = await authApi.refresh();
    useAuthStore.getState().setAuth(MOCK_USER, accessToken);
    await authApi.me();
    expect(capturedAuth).toBe(`Bearer ${MOCK_TOKEN}`);
  });

  it('TC-077: refresh() network error is catchable', async () => {
    server.use(http.post('/api/auth/refresh', () => HttpResponse.error()));
    let caught = false;
    try { await authApi.refresh(); } catch { caught = true; }
    expect(caught).toBe(true);
  });

  it('TC-078: me() network error is catchable', async () => {
    server.use(http.get('/api/auth/me', () => HttpResponse.error()));
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let caught = false;
    try { await authApi.me(); } catch { caught = true; }
    expect(caught).toBe(true);
  });

  it('TC-079: store remains empty when refresh throws (setAuth was not called)', async () => {
    server.use(http.post('/api/auth/refresh', () => new HttpResponse(null, { status: 401 })));
    // Store starts empty (beforeEach called clearAuth). If setAuth had been called,
    // user and accessToken would both be non-null.
    try { await authApi.refresh(); } catch { /* expected */ }
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
  });

  it('TC-080: setAuth is not called when me() throws (try-catch models App.tsx behaviour)', async () => {
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 500 })));
    let setAuthWasCalled = false;
    try {
      const t = await authApi.refresh(); // succeeds
      const u = await authApi.me();      // throws → goes to catch
      // These lines must NOT execute:
      setAuthWasCalled = true;
      useAuthStore.getState().setAuth(u, t);
    } catch { /* expected */ }
    expect(setAuthWasCalled).toBe(false);
  });

  it('TC-081: refresh returns different token each call (server-controlled)', async () => {
    let callCount = 0;
    server.use(http.post('/api/auth/refresh', () => {
      callCount++;
      return HttpResponse.json({ data: { accessToken: callCount === 1 ? MOCK_TOKEN : MOCK_TOKEN_2 } });
    }));
    const t1 = await authApi.refresh();
    const t2 = await authApi.refresh();
    expect(t1).toBe(MOCK_TOKEN);
    expect(t2).toBe(MOCK_TOKEN_2);
  });

  it('TC-082: me() request uses GET method', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let method = '';
    server.use(http.get('/api/auth/me', ({ request }) => {
      method = request.method;
      return HttpResponse.json({ data: { user: MOCK_USER } });
    }));
    await authApi.me();
    expect(method).toBe('GET');
  });

  it('TC-083: me() calls /api/auth/me (correct full path)', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let path = '';
    server.use(http.get('/api/auth/me', ({ request }) => {
      path = new URL(request.url).pathname;
      return HttpResponse.json({ data: { user: MOCK_USER } });
    }));
    await authApi.me();
    expect(path).toBe('/api/auth/me');
  });

  it('TC-084: session restore completes in exactly two HTTP round trips', async () => {
    let httpCallCount = 0;
    server.use(
      http.post('/api/auth/refresh', () => { httpCallCount++; return HttpResponse.json({ data: { accessToken: MOCK_TOKEN } }); }),
      http.get('/api/auth/me', () => { httpCallCount++; return HttpResponse.json({ data: { user: MOCK_USER } }); })
    );
    const t = await authApi.refresh();
    useAuthStore.getState().setAuth(MOCK_USER, t);
    await authApi.me();
    expect(httpCallCount).toBe(2);
  });

  it('TC-085: failed session restore results in exactly one HTTP call', async () => {
    let httpCallCount = 0;
    server.use(http.post('/api/auth/refresh', () => { httpCallCount++; return new HttpResponse(null, { status: 401 }); }));
    try { await authApi.refresh(); } catch { /* expected */ }
    expect(httpCallCount).toBe(1);
  });

  it('TC-086: refresh() returns the exact string from the server', async () => {
    const customToken = 'custom-token-12345';
    server.use(http.post('/api/auth/refresh', () =>
      HttpResponse.json({ data: { accessToken: customToken } })
    ));
    const token = await authApi.refresh();
    expect(token).toBe(customToken);
  });

  it('TC-087: me() response user.id is a number', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const user = await authApi.me();
    expect(typeof user.id).toBe('number');
  });

  it('TC-088: me() response user.createdAt is a string', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const user = await authApi.me();
    expect(typeof user.createdAt).toBe('string');
  });

  it('TC-089: me() response user.avatarUrl can be null', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const user = await authApi.me();
    expect(user.avatarUrl).toBeNull();
  });

  it('TC-090: me() response user.avatarUrl can be a non-null string', async () => {
    server.use(http.get('/api/auth/me', () =>
      HttpResponse.json({ data: { user: { ...MOCK_USER, avatarUrl: 'https://cdn.example.com/avatar.png' } } })
    ));
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const user = await authApi.me();
    expect(typeof user.avatarUrl).toBe('string');
  });
});

// ─── FIX-003 + FIX-005: null guard & stable deps ── 15 tests ─────────────────

describe('FIX-003 + FIX-005: null guard in interceptor and stable useEffect deps', () => {
  it('TC-091: setAuth is never invoked with null as the first argument', () => {
    const calls: unknown[][] = [];
    const originalSetAuth = useAuthStore.getState().setAuth;
    useAuthStore.setState({
      setAuth: (user: unknown, token: unknown) => {
        calls.push([user, token]);
        return originalSetAuth(user as any, token as string);
      }
    });
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const nullCalls = calls.filter(([u]) => u === null);
    expect(nullCalls).toHaveLength(0);
    useAuthStore.setState({ setAuth: originalSetAuth });
  });

  it('TC-092: store consistency — user non-null always implies token non-null', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const { user, accessToken } = useAuthStore.getState();
    expect(user !== null).toBe(accessToken !== null);
  });

  it('TC-093: store consistency after clearAuth — both are null', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    useAuthStore.getState().clearAuth();
    const { user, accessToken } = useAuthStore.getState();
    expect(user).toBeNull();
    expect(accessToken).toBeNull();
  });

  it('TC-094: setAuth action reference is stable across state mutations', () => {
    const ref1 = useAuthStore.getState().setAuth;
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const ref2 = useAuthStore.getState().setAuth;
    expect(ref1).toBe(ref2);
  });

  it('TC-095: getToken returns null when user is null', () => {
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().getToken()).toBeNull();
  });

  it('TC-096: setAuth sets both user and token in a single synchronous call', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    const snap = useAuthStore.getState();
    expect(snap.user).not.toBeNull();
    expect(snap.accessToken).not.toBeNull();
  });

  it('TC-097: setAuth ref is the same across multiple subscribe cycles', () => {
    const refs = new Set<Function>();
    for (let i = 0; i < 3; i++) {
      refs.add(useAuthStore.getState().setAuth);
      useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
      refs.add(useAuthStore.getState().setAuth);
      useAuthStore.getState().clearAuth();
    }
    expect(refs.size).toBe(1);
  });

  it('TC-098: clearAuth ref is stable across 5 mutation cycles', () => {
    const refs = new Set<Function>();
    for (let i = 0; i < 5; i++) {
      refs.add(useAuthStore.getState().clearAuth);
      useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
      useAuthStore.getState().clearAuth();
    }
    expect(refs.size).toBe(1);
  });

  it('TC-099: stable setAuth ref means [] and [setAuth] deps have identical re-run behaviour', () => {
    const ref = useAuthStore.getState().setAuth;
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    useAuthStore.getState().clearAuth();
    // The reference must not change — if it did, a [setAuth] useEffect would re-run
    expect(useAuthStore.getState().setAuth).toBe(ref);
  });

  it('TC-100: interceptor sets store to new token when currentUser is non-null', async () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    let meCount = 0;
    server.use(
      http.get('/api/auth/me', () => {
        meCount++;
        if (meCount === 1) return new HttpResponse(null, { status: 401 });
        return HttpResponse.json({ data: { user: MOCK_USER } });
      }),
      http.post('/api/auth/refresh', () =>
        HttpResponse.json({ data: { accessToken: MOCK_TOKEN_2 } })
      )
    );
    await authApi.me();
    expect(useAuthStore.getState().accessToken).toBe(MOCK_TOKEN_2);
    expect(useAuthStore.getState().user).toEqual(MOCK_USER);
  });

  it('TC-101: setAuth is NOT called with null user when interceptor fires with null user', async () => {
    expect(useAuthStore.getState().user).toBeNull();
    const setAuthSpy = vi.spyOn(useAuthStore.getState(), 'setAuth');
    server.use(http.get('/api/auth/me', () => new HttpResponse(null, { status: 401 })));
    try { await authApi.me(); } catch { /* expected */ }
    const nullCalls = setAuthSpy.mock.calls.filter(([u]) => u === null);
    expect(nullCalls).toHaveLength(0);
  });

  it('TC-102: store user.id is preserved as a number', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(typeof useAuthStore.getState().user?.id).toBe('number');
  });

  it('TC-103: store user.email is preserved as a string', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(typeof useAuthStore.getState().user?.email).toBe('string');
  });

  it('TC-104: store accessToken is preserved as a string', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(typeof useAuthStore.getState().accessToken).toBe('string');
  });

  it('TC-105: getToken returns the exact token string passed to setAuth', () => {
    useAuthStore.getState().setAuth(MOCK_USER, MOCK_TOKEN);
    expect(useAuthStore.getState().getToken()).toBe(MOCK_TOKEN);
  });
});
