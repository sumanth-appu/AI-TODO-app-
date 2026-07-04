import { axiosClient } from '@/lib/axiosClient';
import type { Label } from '@/types';

export const labelsApi = {
  list: () =>
    axiosClient.get<{ data: Label[] }>('/labels').then(r => r.data.data),

  create: (name: string, color: string) =>
    axiosClient.post<{ data: Label }>('/labels', { name, color }).then(r => r.data.data),

  update: (id: number, data: Partial<{ name: string; color: string }>) =>
    axiosClient.patch<{ data: Label }>(`/labels/${id}`, data).then(r => r.data.data),

  remove: (id: number) =>
    axiosClient.delete(`/labels/${id}`),
};
