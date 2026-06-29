/**
 * useTasks, useTask, useCreateTask, useUpdateTask, useDeleteTask,
 * useCompleteTask, useUpdateTaskStatus, useReorderTasks hook tests.
 *
 * Uses Vitest + @testing-library/react + MSW (happy-dom env).
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { createWrapper } from '../utils';
import {
  useTasks,
  useTask,
  useCreateTask,
  useUpdateTask,
  useDeleteTask,
  useCompleteTask,
  useUpdateTaskStatus,
  useReorderTasks,
} from '@/hooks/useTasks';
import { MOCK_TASK } from '../mocks/handlers';

// ── useTasks ─────────────────────────────────────────────────────────────────

describe('useTasks', () => {
  it('fetches and returns task list', async () => {
    const { result } = renderHook(() => useTasks(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data![0].title).toBe(MOCK_TASK.title);
  });

  it('passes query params as URL search params', async () => {
    let capturedUrl = '';
    server.use(
      http.get('/api/tasks', ({ request }) => {
        capturedUrl = new URL(request.url).search;
        return HttpResponse.json({ data: [] });
      })
    );

    const { result } = renderHook(() => useTasks({ completed: false, today: true }), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(capturedUrl).toContain('completed=false');
    expect(capturedUrl).toContain('today=true');
  });

  it('is in loading state initially', () => {
    const { result } = renderHook(() => useTasks(), { wrapper: createWrapper() });
    expect(result.current.isLoading).toBe(true);
  });

  it('surfaces error when request fails', async () => {
    server.use(
      http.get('/api/tasks', () =>
        HttpResponse.json({ error: { code: 'INTERNAL_ERROR' } }, { status: 500 })
      )
    );

    const { result } = renderHook(() => useTasks(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

// ── useTask ───────────────────────────────────────────────────────────────────

describe('useTask', () => {
  it('fetches a single task by id', async () => {
    const { result } = renderHook(() => useTask(100), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe(100);
  });

  it('is disabled when id is undefined', () => {
    const { result } = renderHook(() => useTask(undefined), { wrapper: createWrapper() });
    expect(result.current.fetchStatus).toBe('idle');
  });
});

// ── useCreateTask ─────────────────────────────────────────────────────────────

describe('useCreateTask', () => {
  it('POST /api/tasks and returns new task', async () => {
    const { result } = renderHook(() => useCreateTask(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ title: 'New Task' });
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data?.title).toBe('New Task');
  });

  it('invalidates tasks query — observer refetch test', async () => {
    const listCalled = vi.fn();
    server.use(
      http.get('/api/tasks', () => {
        listCalled();
        return HttpResponse.json({ data: [MOCK_TASK] });
      })
    );

    // Render BOTH the list hook (observer) AND the mutation hook
    const { result } = renderHook(
      () => ({ tasks: useTasks(), create: useCreateTask() }),
      { wrapper: createWrapper() }
    );

    // Wait for initial fetch
    await waitFor(() => expect(result.current.tasks.isSuccess).toBe(true));
    const initialCallCount = listCalled.mock.calls.length;

    await act(async () => {
      await result.current.create.mutateAsync({ title: 'New Task' });
    });

    // After invalidation the active observer should trigger another fetch
    await waitFor(() => expect(listCalled.mock.calls.length).toBeGreaterThan(initialCallCount));
  });

  it('mutation rejects and isError=true on server error', async () => {
    server.use(
      http.post('/api/tasks', () =>
        HttpResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'Bad input' } }, { status: 400 })
      )
    );

    const { result } = renderHook(() => useCreateTask(), { wrapper: createWrapper() });

    // mutateAsync rejects; isError is set asynchronously so use waitFor
    try {
      await act(async () => {
        await result.current.mutateAsync({ title: '' });
      });
    } catch {
      // expected rejection
    }
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

// ── useUpdateTask ─────────────────────────────────────────────────────────────

describe('useUpdateTask', () => {
  it('PATCH /api/tasks/:id and returns updated task', async () => {
    const { result } = renderHook(() => useUpdateTask(), { wrapper: createWrapper() });

    // Hook signature: mutationFn({ id, input }) — input is the patch body
    await act(async () => {
      await result.current.mutateAsync({ id: 100, input: { title: 'Updated Title' } });
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data?.title).toBe('Updated Title');
  });
});

// ── useDeleteTask ─────────────────────────────────────────────────────────────

describe('useDeleteTask', () => {
  it('DELETE /api/tasks/:id', async () => {
    const { result } = renderHook(() => useDeleteTask(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync(100);
    });

    expect(result.current.isSuccess).toBe(true);
  });

  it('invalidates task list after delete — observer refetch test', async () => {
    const listCalled = vi.fn();
    server.use(
      http.get('/api/tasks', () => {
        listCalled();
        return HttpResponse.json({ data: [] });
      })
    );

    // Render BOTH observer (useTasks) and mutation (useDeleteTask)
    const { result } = renderHook(
      () => ({ tasks: useTasks(), del: useDeleteTask() }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.tasks.isSuccess).toBe(true));
    const initial = listCalled.mock.calls.length;

    await act(async () => {
      await result.current.del.mutateAsync(100);
    });

    await waitFor(() => expect(listCalled.mock.calls.length).toBeGreaterThan(initial));
  });
});

// ── useCompleteTask ───────────────────────────────────────────────────────────

describe('useCompleteTask', () => {
  it('PATCH /api/tasks/:id/complete with completed=true', async () => {
    const { result } = renderHook(() => useCompleteTask(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ id: 100, completed: true });
    });

    // waitFor guards against onSettled invalidateQueries triggering async re-renders
    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
      expect(result.current.data?.completed).toBe(true);
      expect(result.current.data?.status).toBe('DONE');
    });
  });

  it('PATCH /api/tasks/:id/complete with completed=false unmarks', async () => {
    const { result } = renderHook(() => useCompleteTask(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ id: 100, completed: false });
    });

    await waitFor(() => {
      expect(result.current.data?.completed).toBe(false);
      expect(result.current.data?.completedAt).toBeNull();
    });
  });
});

// ── useUpdateTaskStatus ───────────────────────────────────────────────────────

describe('useUpdateTaskStatus', () => {
  it('PATCH /api/tasks/:id/status with IN_PROGRESS', async () => {
    const { result } = renderHook(() => useUpdateTaskStatus(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ id: 100, status: 'IN_PROGRESS' });
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data?.status).toBe('IN_PROGRESS');
  });

  it('PATCH /api/tasks/:id/status to DONE sets completed=true', async () => {
    const { result } = renderHook(() => useUpdateTaskStatus(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ id: 100, status: 'DONE' });
    });

    expect(result.current.data?.completed).toBe(true);
  });
});

// ── useReorderTasks ───────────────────────────────────────────────────────────

describe('useReorderTasks', () => {
  it('PATCH /api/tasks/reorder with ordered ids', async () => {
    let capturedBody: unknown;
    server.use(
      http.patch('/api/tasks/reorder', async ({ request }) => {
        capturedBody = await request.json();
        return new HttpResponse(null, { status: 204 });
      })
    );

    const { result } = renderHook(() => useReorderTasks(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync([3, 1, 2]);
    });

    expect(result.current.isSuccess).toBe(true);
    expect((capturedBody as { ids: number[] }).ids).toEqual([3, 1, 2]);
  });
});
