import { http, HttpResponse } from 'msw';

export const MOCK_USER = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  avatarUrl: null,
  createdAt: '2026-01-01T00:00:00.000Z',
};

export const MOCK_TOKEN   = 'eyJhbGciOiJIUzI1NiJ9.mock-access-token';
export const MOCK_TOKEN_2 = 'eyJhbGciOiJIUzI1NiJ9.mock-access-token-refreshed';

// ── Shared fixtures ───────────────────────────────────────────────────────────

export const MOCK_PROJECT = {
  id: 10,
  name: 'Work',
  color: '#6366F1',
  orderIndex: 0,
  userId: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  _count: { tasks: 2 },
};

export const MOCK_LABEL = {
  id: 20,
  name: 'backend',
  color: '#F97316',
  userId: 1,
};

export const MOCK_TASK = {
  id: 100,
  title: 'Test Task',
  description: null,
  completed: false,
  completedAt: null,
  priority: 'NONE',
  status: 'BACKLOG',
  dueDate: null,
  orderIndex: 0,
  parentId: null,
  recurring: null,
  userId: 1,
  projectId: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  project: null,
  labels: [],
  subtasks: [],
  _count: { subtasks: 0 },
};

// ── Auth ──────────────────────────────────────────────────────────────────────

export const authHandlers = [
  http.post('/api/auth/refresh', () =>
    HttpResponse.json({ data: { accessToken: MOCK_TOKEN } })
  ),

  http.get('/api/auth/me', () =>
    HttpResponse.json({ data: { user: MOCK_USER } })
  ),

  http.post('/api/auth/login', () =>
    HttpResponse.json({ data: { user: MOCK_USER, accessToken: MOCK_TOKEN } })
  ),

  http.post('/api/auth/register', () =>
    HttpResponse.json({ data: { user: MOCK_USER, accessToken: MOCK_TOKEN } }, { status: 201 })
  ),

  http.post('/api/auth/logout', () =>
    new HttpResponse(null, { status: 204 })
  ),
];

// ── Tasks ─────────────────────────────────────────────────────────────────────

export const taskHandlers = [
  http.get('/api/tasks', () =>
    HttpResponse.json({ data: [MOCK_TASK] })
  ),

  http.get('/api/tasks/:id', ({ params }) =>
    HttpResponse.json({ data: { ...MOCK_TASK, id: Number(params.id) } })
  ),

  http.post('/api/tasks', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { data: { ...MOCK_TASK, ...body, id: 101 } },
      { status: 201 }
    );
  }),

  http.patch('/api/tasks/reorder', () =>
    new HttpResponse(null, { status: 204 })
  ),

  http.patch('/api/tasks/:id/complete', async ({ request, params }) => {
    const body = await request.json() as { completed: boolean };
    return HttpResponse.json({
      data: {
        ...MOCK_TASK,
        id: Number(params.id),
        completed: body.completed,
        completedAt: body.completed ? '2026-06-28T12:00:00.000Z' : null,
        status: body.completed ? 'DONE' : 'BACKLOG',
      },
    });
  }),

  http.patch('/api/tasks/:id/status', async ({ request, params }) => {
    const body = await request.json() as { status: string };
    const done = body.status === 'DONE';
    return HttpResponse.json({
      data: {
        ...MOCK_TASK,
        id: Number(params.id),
        status: body.status,
        completed: done,
        completedAt: done ? '2026-06-28T12:00:00.000Z' : null,
      },
    });
  }),

  http.patch('/api/tasks/:id', async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ data: { ...MOCK_TASK, id: Number(params.id), ...body } });
  }),

  http.delete('/api/tasks/:id', () =>
    new HttpResponse(null, { status: 204 })
  ),
];

// ── Projects ──────────────────────────────────────────────────────────────────

export const projectHandlers = [
  http.get('/api/projects', () =>
    HttpResponse.json({ data: [MOCK_PROJECT] })
  ),

  http.get('/api/projects/:id', ({ params }) =>
    HttpResponse.json({ data: { ...MOCK_PROJECT, id: Number(params.id) } })
  ),

  http.post('/api/projects', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { data: { ...MOCK_PROJECT, ...body, id: 11 } },
      { status: 201 }
    );
  }),

  http.patch('/api/projects/:id', async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ data: { ...MOCK_PROJECT, id: Number(params.id), ...body } });
  }),

  http.delete('/api/projects/:id', () =>
    new HttpResponse(null, { status: 204 })
  ),
];

// ── Labels ────────────────────────────────────────────────────────────────────

export const labelHandlers = [
  http.get('/api/labels', () =>
    HttpResponse.json({ data: [MOCK_LABEL] })
  ),

  http.post('/api/labels', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json(
      { data: { ...MOCK_LABEL, ...body, id: 21 } },
      { status: 201 }
    );
  }),

  http.patch('/api/labels/:id', async ({ request, params }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ data: { ...MOCK_LABEL, id: Number(params.id), ...body } });
  }),

  http.delete('/api/labels/:id', () =>
    new HttpResponse(null, { status: 204 })
  ),
];

// ── Default export (all handlers) ─────────────────────────────────────────────

export const handlers = [
  ...authHandlers,
  ...taskHandlers,
  ...projectHandlers,
  ...labelHandlers,
];
