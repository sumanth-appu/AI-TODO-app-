import { axiosClient } from '@/lib/axiosClient';
import type { Project } from '@/types';

export const projectsApi = {
  list: () =>
    axiosClient.get<{ data: Project[] }>('/projects').then(r => r.data.data),

  getOne: (id: number) =>
    axiosClient.get<{ data: Project }>(`/projects/${id}`).then(r => r.data.data),

  create: (name: string, color: string) =>
    axiosClient.post<{ data: Project }>('/projects', { name, color }).then(r => r.data.data),

  update: (id: number, data: Partial<{ name: string; color: string; orderIndex: number }>) =>
    axiosClient.patch<{ data: Project }>(`/projects/${id}`, data).then(r => r.data.data),

  remove: (id: number) =>
    axiosClient.delete(`/projects/${id}`),
};
