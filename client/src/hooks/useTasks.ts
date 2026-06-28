import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/api/tasks';
import type { Task, CreateTaskInput, TaskFilters, TaskStatus } from '@/types';

export const taskKeys = {
  all:     ['tasks'] as const,
  list:    (f: TaskFilters) => ['tasks', 'list', f] as const,
  detail:  (id: number)     => ['tasks', 'detail', id] as const,
};

export function useTasks(filters: TaskFilters = {}) {
  return useQuery({
    queryKey: taskKeys.list(filters),
    queryFn:  () => tasksApi.list(filters),
  });
}

export function useTask(id: number) {
  return useQuery({
    queryKey: taskKeys.detail(id),
    queryFn:  () => tasksApi.getOne(id),
    enabled:  !!id,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => tasksApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: Partial<CreateTaskInput> }) =>
      tasksApi.update(id, input),
    onSuccess: (updated) => {
      qc.setQueryData<Task>(taskKeys.detail(updated.id), updated);
      qc.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => tasksApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

export function useCompleteTask(filters: TaskFilters = {}) {
  const qc  = useQueryClient();
  const key  = taskKeys.list(filters);

  return useMutation({
    mutationFn: ({ id, completed }: { id: number; completed: boolean }) =>
      tasksApi.complete(id, completed),

    onMutate: async ({ id, completed }) => {
      const detailKey = taskKeys.detail(id);
      await qc.cancelQueries({ queryKey: key });
      await qc.cancelQueries({ queryKey: detailKey });
      const prev       = qc.getQueryData<Task[]>(key);
      const prevDetail = qc.getQueryData<Task>(detailKey);
      qc.setQueryData<Task[]>(key, old =>
        (old ?? []).map(t => t.id === id ? { ...t, completed } : t),
      );
      qc.setQueryData<Task>(detailKey, old =>
        old ? { ...old, completed } : old,
      );
      return { prev, prevDetail };
    },
    onError: (_e, { id }, ctx) => {
      if (ctx?.prev)       qc.setQueryData(key, ctx.prev);
      if (ctx?.prevDetail) qc.setQueryData(taskKeys.detail(id), ctx.prevDetail);
    },
    onSettled: (_d, _e, { id }) => {
      qc.invalidateQueries({ queryKey: key });
      qc.invalidateQueries({ queryKey: taskKeys.detail(id) });
    },
  });
}

export function useUpdateTaskStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TaskStatus }) =>
      tasksApi.updateStatus(id, status),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: taskKeys.all });
      qc.setQueriesData<Task[]>({ queryKey: taskKeys.all }, old =>
        (old ?? []).map(t => t.id === id ? { ...t, status, completed: status === 'DONE' } : t),
      );
    },
    onSettled: () => qc.invalidateQueries({ queryKey: taskKeys.all }),
  });
}

export function useReorderTasks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: number[]) => tasksApi.reorder(ids),
    onSuccess:  () => qc.invalidateQueries({ queryKey: taskKeys.all }),
  });
}
