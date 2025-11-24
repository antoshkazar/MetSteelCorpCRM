import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchBillets, updateBilletStatus, deleteBillet } from './api';
import type { Billet, BilletFilters, BilletStatus } from './types';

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
    onMutate: async ({ id, status }) => {
      // Отменяем исходящие запросы, чтобы они не перезаписали оптимистичное обновление
      await queryClient.cancelQueries({ queryKey: ['billets'] });

      // Сохраняем предыдущее значение для отката
      const previousQueries = queryClient.getQueriesData({ queryKey: ['billets'] });

      // Оптимистично обновляем все кэшированные запросы
      queryClient.setQueriesData<Billet[]>(
        { queryKey: ['billets'] },
        (old) => {
          if (!old) return old;
          return old.map((billet) =>
            billet.id === id ? { ...billet, status } : billet,
          );
        },
      );

      return { previousQueries };
    },
    onError: (_err, _variables, context) => {
      // Откатываем изменения в случае ошибки
      if (context?.previousQueries) {
        context.previousQueries.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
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
