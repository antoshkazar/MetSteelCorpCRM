import { apiClient } from '../../lib/apiClient';
import type { DashboardSummary, OrdersPipeline } from './types';

export const fetchDashboardSummary = async (): Promise<DashboardSummary> => {
  const { data } = await apiClient.get<DashboardSummary>('/dashboard/summary');
  return data;
};

export const fetchOrdersPipeline = async (): Promise<OrdersPipeline> => {
  const { data } = await apiClient.get<OrdersPipeline>(
    '/dashboard/orders-pipeline',
  );
  return data;
};


