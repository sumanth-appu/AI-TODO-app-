import { useEffect, useState } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { authApi } from '@/api/auth';
import { useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Login } from '@/pages/auth/Login';
import { Register } from '@/pages/auth/Register';
import { Inbox } from '@/pages/Inbox';
import { Today } from '@/pages/Today';
import { Upcoming } from '@/pages/Upcoming';
import { Completed } from '@/pages/Completed';
import { ProjectView } from '@/pages/ProjectView';
import { ProjectsList } from '@/pages/ProjectsList';
import { LabelView } from '@/pages/LabelView';
import { ErrorPage } from '@/pages/ErrorPage';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/inbox" replace />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/',
    element: <ProtectedRoute><Layout /></ProtectedRoute>,
    errorElement: <ErrorPage />,
    children: [
      { path: 'inbox',        element: <Inbox /> },
      { path: 'today',        element: <Today /> },
      { path: 'upcoming',     element: <Upcoming /> },
      { path: 'completed',    element: <Completed /> },
      { path: 'board',        element: <Navigate to="/inbox" replace /> },
      { path: 'projects',     element: <ProjectsList /> },
      { path: 'projects/:id', element: <ProjectView /> },
      { path: 'labels/:id',   element: <LabelView /> },
      { path: '*',            element: <Navigate to="/inbox" replace /> },
    ],
  },
]);

export function App() {
  const { theme } = useUiStore();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Attempt silent session restore via httpOnly refresh cookie.
  // FIX-001: Sequential — me() must not fire before refresh() resolves because
  // the request interceptor attaches the token from the store, and the store
  // is empty until refresh() completes and setAuth is called.
  // FIX-005: [] not [setAuth] — Zustand actions are stable but the intent is
  // "run once on mount", not "run whenever setAuth changes reference".
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const accessToken = await authApi.refresh();
        if (!cancelled) {
          const user = await authApi.me();
          useAuthStore.getState().setAuth(user, accessToken);
        }
      } catch {
        // No active session — ProtectedRoute will redirect to /login
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div style={{ width: 32, height: 32, border: '3px solid var(--b0)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  return <RouterProvider router={router} />;
}
