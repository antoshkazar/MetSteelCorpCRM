import { apiClient } from '../../lib/apiClient';
import type { Billet, BilletFilters, BilletStatus } from './types';

export const fetchBillets = async (
  filters: BilletFilters,
): Promise<Billet[]> => {
  const params: Record<string, string> = {};
  if (filters.status && filters.status !== 'ALL') params.status = filters.status;
  if (filters.alloyTypeId) params.alloyTypeId = filters.alloyTypeId;
  if (filters.smeltingTaskId) params.smeltingTaskId = filters.smeltingTaskId;
  const { data } = await apiClient.get('/billets', { params });
  return data;
};

export const updateBilletStatus = async (
  id: string,
  status: BilletStatus,
): Promise<Billet> => {
  const { data } = await apiClient.patch(`/billets/${id}/status`, { status });
  return data;
};

export const deleteBillet = async (id: string): Promise<void> => {
  await apiClient.delete(`/billets/${id}`);
};

