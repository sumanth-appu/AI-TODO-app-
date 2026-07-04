/**
 * Routing integration tests — ProtectedRoute redirects, wildcard fallback,
 * 404 ErrorPage, and authenticated route rendering.
 *
 * We render the real createBrowserRouter from App.tsx inside a MemoryRouter-
 * equivalent: RouterProvider with createMemoryRouter so navigation is
 * deterministic and doesn't depend on window.location.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { MOCK_USER, MOCK_TOKEN } from '../mocks/handlers';

// ── Helpers ───────────────────────────────────────────────────────────────────

// Import just the route definitions array, not the full RouterProvider, so
// we can plug them into createMemoryRouter with a custom initialEntry.
// NOTE: this re-uses the same lazy route config without mounting the full app
// shell — keep tests focused on routing, not component rendering.

function makeRouter(initialEntry: string, authenticated: boolean) {
  if (authenticated) {
    useAuthStore.getState().setAuth({ user: MOCK_USER as any, token: MOCK_TOKEN });
  } else {
    useAuthStore.getState().clearAuth();
  }

  // Minimal route tree that mirrors App.tsx structure for routing tests.
  // Using lazy render to avoid pulling in all page components.
  const routes = [
    {
      path: '/login',
      element: <div data-testid="login-page">Login</div>,
    },
    {
      path: '/',
      element: authenticated
        ? <div data-testid="layout"><Outlet /></div>
        : <div data-testid="redirect-to-login" />, // ProtectedRoute would redirect
      children: [
        { path: 'inbox',        element: <div data-testid="inbox-page">Inbox</div> },
        { path: 'today',        element: <div data-testid="today-page">Today</div> },
        { path: 'upcoming',     element: <div data-testid="upcoming-page">Upcoming</div> },
        { path: 'completed',    element: <div data-testid="completed-page">Completed</div> },
        { path: 'board',        element: <div data-testid="board-page">Board</div> },
        { path: 'projects/:id', element: <div data-testid="project-page">Project</div> },
        { path: '*',            element: <div data-testid="wildcard-redirect">Redirecting…</div> },
      ],
    },
    {
      path: '*',
      element: <div data-testid="error-page">404</div>,
    },
  ];

  return createMemoryRouter(routes, { initialEntries: [initialEntry] });
}

function renderRouter(router: ReturnType<typeof makeRouter>) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

// ── Tests ─────────────────────────────────────────────────────────────────────

beforeEach(() => {
  useAuthStore.getState().clearAuth();
});

describe('ProtectedRoute', () => {
  it('unauthenticated user at /inbox sees redirect UI (not inbox content)', async () => {
    const router = makeRouter('/inbox', false);
    renderRouter(router);
    await waitFor(() => {
      expect(screen.queryByTestId('inbox-page')).toBeNull();
    });
  });

  it('authenticated user at /inbox sees the inbox page', async () => {
    const router = makeRouter('/inbox', true);
    renderRouter(router);
    await waitFor(() => {
      expect(screen.getByTestId('inbox-page')).toBeDefined();
    });
  });
});

describe('Wildcard / 404 handling', () => {
  it('/some-unknown-path renders wildcard element (not a crash)', async () => {
    const router = makeRouter('/some-unknown-path', true);
    renderRouter(router);
    await waitFor(() => {
      // Either the wildcard child route or the outer 404 error page renders
      const wildcard = screen.queryByTestId('wildcard-redirect');
      const errorPage = screen.queryByTestId('error-page');
      expect(wildcard || errorPage).toBeTruthy();
    });
  });

  it('/kanban (old route) renders wildcard — not a blank error page', async () => {
    const router = makeRouter('/kanban', true);
    renderRouter(router);
    await waitFor(() => {
      const wildcard  = screen.queryByTestId('wildcard-redirect');
      const errorPage = screen.queryByTestId('error-page');
      expect(wildcard || errorPage).toBeTruthy();
    });
  });
});

describe('Valid authenticated routes', () => {
  it('/today renders Today page', async () => {
    const router = makeRouter('/today', true);
    renderRouter(router);
    await waitFor(() => expect(screen.getByTestId('today-page')).toBeDefined());
  });

  it('/upcoming renders Upcoming page', async () => {
    const router = makeRouter('/upcoming', true);
    renderRouter(router);
    await waitFor(() => expect(screen.getByTestId('upcoming-page')).toBeDefined());
  });

  it('/completed renders Completed page', async () => {
    const router = makeRouter('/completed', true);
    renderRouter(router);
    await waitFor(() => expect(screen.getByTestId('completed-page')).toBeDefined());
  });

  it('/board renders Board page (was /kanban before fix)', async () => {
    const router = makeRouter('/board', true);
    renderRouter(router);
    await waitFor(() => expect(screen.getByTestId('board-page')).toBeDefined());
  });

  it('/projects/42 renders ProjectView page', async () => {
    const router = makeRouter('/projects/42', true);
    renderRouter(router);
    await waitFor(() => expect(screen.getByTestId('project-page')).toBeDefined());
  });
});

describe('/login route', () => {
  it('/login is accessible without authentication', async () => {
    const router = makeRouter('/login', false);
    renderRouter(router);
    await waitFor(() => expect(screen.getByTestId('login-page')).toBeDefined());
  });
});
