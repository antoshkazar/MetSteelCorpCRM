import { useQuery } from '@tanstack/react-query';
import { fetchDashboardSummary, fetchOrdersPipeline } from './api';

const keys = {
  summary: ['dashboard', 'summary'] as const,
  ordersPipeline: ['dashboard', 'orders-pipeline'] as const,
};

export const useDashboardSummary = () =>
  useQuery({
    queryKey: keys.summary,
    queryFn: fetchDashboardSummary,
  });

export const useOrdersPipeline = () =>
  useQuery({
    queryKey: keys.ordersPipeline,
    queryFn: fetchOrdersPipeline,
  });


