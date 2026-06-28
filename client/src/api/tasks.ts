import { axiosClient } from '@/lib/axiosClient';
import type { Task, CreateTaskInput, TaskFilters, TaskStatus } from '@/types';

function toParams(f: TaskFilters): Record<string, string> {
  const p: Record<string, string> = {};
  if (f.today)     p['today']     = 'true';
  if (f.upcoming)  p['upcoming']  = 'true';
  if (f.completed !== undefined) p['completed'] = String(f.completed);
  if (f.projectId) p['projectId'] = String(f.projectId);
  if (f.labelId)   p['labelId']   = String(f.labelId);
  if (f.priority)  p['priority']  = f.priority;
  if (f.q)         p['q']         = f.q;
  return p;
}

export const tasksApi = {
  list: (filters: TaskFilters = {}) =>
    axiosClient.get<{ data: Task[] }>('/tasks', { params: toParams(filters) })
      .then(r => r.data.data),

  getOne: (id: number) =>
    axiosClient.get<{ data: Task }>(`/tasks/${id}`)
      .then(r => r.data.data),

  create: (input: CreateTaskInput) =>
    axiosClient.post<{ data: Task }>('/tasks', input)
      .then(r => r.data.data),

  update: (id: number, input: Partial<CreateTaskInput>) =>
    axiosClient.patch<{ data: Task }>(`/tasks/${id}`, input)
      .then(r => r.data.data),

  remove: (id: number) =>
    axiosClient.delete(`/tasks/${id}`),

  complete: (id: number, completed: boolean) =>
    axiosClient.patch<{ data: Task }>(`/tasks/${id}/complete`, { completed })
      .then(r => r.data.data),

  updateStatus: (id: number, status: TaskStatus) =>
    axiosClient.patch<{ data: Task }>(`/tasks/${id}/status`, { status })
      .then(r => r.data.data),

  reorder: (ids: number[]) =>
    axiosClient.patch('/tasks/reorder', { ids }),
};
