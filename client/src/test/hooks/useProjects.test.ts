/**
 * useProjects, useProject, useCreateProject, useUpdateProject,
 * useDeleteProject hook tests.
 */
import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { createWrapper } from '../utils';
import {
  useProjects,
  useProject,
  useCreateProject,
  useUpdateProject,
  useDeleteProject,
} from '@/hooks/useProjects';
import { useTasks } from '@/hooks/useTasks';
import { MOCK_PROJECT } from '../mocks/handlers';

// ── useProjects ───────────────────────────────────────────────────────────────

describe('useProjects', () => {
  it('fetches and returns project list', async () => {
    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data![0].name).toBe(MOCK_PROJECT.name);
  });

  it('includes _count.tasks', async () => {
    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data![0]._count?.tasks).toBe(2);
  });

  it('surfaces error on 500', async () => {
    server.use(
      http.get('/api/projects', () =>
        HttpResponse.json({ error: { code: 'INTERNAL_ERROR' } }, { status: 500 })
      )
    );
    const { result } = renderHook(() => useProjects(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

// ── useProject ────────────────────────────────────────────────────────────────

describe('useProject', () => {
  it('fetches a single project by id', async () => {
    const { result } = renderHook(() => useProject(10), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.id).toBe(10);
  });

  it('is disabled when id is undefined', () => {
    const { result } = renderHook(() => useProject(undefined), { wrapper: createWrapper() });
    expect(result.current.fetchStatus).toBe('idle');
  });
});

// ── useCreateProject ──────────────────────────────────────────────────────────

describe('useCreateProject', () => {
  it('POST /api/projects and returns new project', async () => {
    const { result } = renderHook(() => useCreateProject(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ name: 'Side Project', color: '#EC4899' });
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data?.name).toBe('Side Project');
    expect(result.current.data?.id).toBe(11);
  });

  it('invalidates projects list query on success — observer refetch test', async () => {
    const listCalled = vi.fn();
    server.use(
      http.get('/api/projects', () => {
        listCalled();
        return HttpResponse.json({ data: [MOCK_PROJECT] });
      })
    );

    // Render BOTH list observer AND mutation hook
    const { result } = renderHook(
      () => ({ projects: useProjects(), create: useCreateProject() }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.projects.isSuccess).toBe(true));
    const initial = listCalled.mock.calls.length;

    await act(async () => {
      await result.current.create.mutateAsync({ name: 'Work', color: '#6366F1' });
    });

    await waitFor(() => expect(listCalled.mock.calls.length).toBeGreaterThan(initial));
  });

  it('mutateAsync returns the project with id (used for navigation in Sidebar)', async () => {
    const { result } = renderHook(() => useCreateProject(), { wrapper: createWrapper() });

    let created: { id: number; name: string } | undefined;
    await act(async () => {
      created = await result.current.mutateAsync({ name: 'Nav Test', color: '#000000' });
    });

    expect(typeof created?.id).toBe('number');
  });

  it('rejects on 400 validation error', async () => {
    server.use(
      http.post('/api/projects', () =>
        HttpResponse.json(
          { error: { code: 'VALIDATION_ERROR', message: 'Name too short' } },
          { status: 400 }
        )
      )
    );

    const { result } = renderHook(() => useCreateProject(), { wrapper: createWrapper() });

    await expect(
      act(async () => {
        await result.current.mutateAsync({ name: 'X', color: '#6366F1' });
      })
    ).rejects.toBeTruthy();
  });

  it('rejects on 400 LIMIT_REACHED', async () => {
    server.use(
      http.post('/api/projects', () =>
        HttpResponse.json(
          { error: { code: 'LIMIT_REACHED', message: 'Max 50 projects' } },
          { status: 400 }
        )
      )
    );

    const { result } = renderHook(() => useCreateProject(), { wrapper: createWrapper() });

    await expect(
      act(async () => {
        await result.current.mutateAsync({ name: 'One More', color: '#6366F1' });
      })
    ).rejects.toBeTruthy();
  });
});

// ── useUpdateProject ──────────────────────────────────────────────────────────

describe('useUpdateProject', () => {
  it('PATCH /api/projects/:id and returns updated project', async () => {
    const { result } = renderHook(() => useUpdateProject(), { wrapper: createWrapper() });

    // Hook signature: mutationFn({ id, data }) — data is the patch body
    await act(async () => {
      await result.current.mutateAsync({ id: 10, data: { name: 'Updated Name' } });
    });

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data?.name).toBe('Updated Name');
  });

  it('invalidates projects list on success — observer refetch test', async () => {
    const listCalled = vi.fn();
    server.use(
      http.get('/api/projects', () => {
        listCalled();
        return HttpResponse.json({ data: [MOCK_PROJECT] });
      })
    );

    // Render BOTH observer AND mutation
    const { result } = renderHook(
      () => ({ projects: useProjects(), update: useUpdateProject() }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => expect(result.current.projects.isSuccess).toBe(true));
    const initial = listCalled.mock.calls.length;

    await act(async () => {
      await result.current.update.mutateAsync({ id: 10, data: { color: '#FF0000' } });
    });

    await waitFor(() => expect(listCalled.mock.calls.length).toBeGreaterThan(initial));
  });
});

// ── useDeleteProject ──────────────────────────────────────────────────────────

describe('useDeleteProject', () => {
  it('DELETE /api/projects/:id', async () => {
    const { result } = renderHook(() => useDeleteProject(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync(10);
    });

    expect(result.current.isSuccess).toBe(true);
  });

  it('invalidates tasks and projects queries on delete — observer refetch test', async () => {
    const projectsCalled = vi.fn();
    const tasksCalled    = vi.fn();
    server.use(
      http.get('/api/projects', () => { projectsCalled(); return HttpResponse.json({ data: [] }); }),
      http.get('/api/tasks',    () => { tasksCalled();    return HttpResponse.json({ data: [] }); }),
    );

    // Render active observers for BOTH lists AND the mutation
    const { result } = renderHook(
      () => ({ projects: useProjects(), tasks: useTasks(), del: useDeleteProject() }),
      { wrapper: createWrapper() }
    );

    await waitFor(() =>
      expect(result.current.projects.isSuccess).toBe(true) &&
      expect(result.current.tasks.isSuccess).toBe(true)
    );
    const initProjects = projectsCalled.mock.calls.length;
    const initTasks    = tasksCalled.mock.calls.length;

    await act(async () => {
      await result.current.del.mutateAsync(10);
    });

    // Both invalidations should trigger refetches
    await waitFor(() => {
      expect(projectsCalled.mock.calls.length).toBeGreaterThan(initProjects);
      expect(tasksCalled.mock.calls.length).toBeGreaterThan(initTasks);
    });
  });
});
