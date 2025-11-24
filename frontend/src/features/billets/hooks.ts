import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchBillets, updateBilletStatus, deleteBillet } from './api';
import type { BilletFilters, BilletStatus } from './types';

const keys = {
  billets: (filters: BilletFilters) => ['billets', filters] as const,
};

export const useBillets = (filters: BilletFilters) => {
  return useQuery({
    queryKey: keys.billets(filters),
    queryFn: () => fetchBillets(filters),
  });
};

export const useUpdateBilletStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BilletStatus }) =>
      updateBilletStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billets'], exact: false });
    },
  });
};

export const useDeleteBillet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteBillet(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billets'], exact: false });
    },
  });
};

