import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { labelsApi } from '@/api/labels';

export function useLabels() {
  return useQuery({ queryKey: ['labels'], queryFn: labelsApi.list });
}

export function useCreateLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, color }: { name: string; color: string }) =>
      labelsApi.create(name, color),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['labels'] }),
  });
}

export function useDeleteLabel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => labelsApi.remove(id),
    onSuccess:  () => qc.invalidateQueries({ queryKey: ['labels'] }),
  });
}
