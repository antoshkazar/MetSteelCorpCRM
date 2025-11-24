import { apiClient } from '../../lib/apiClient';
import type {
  AlloyType,
  Furnace,
  FurnaceType,
  SmeltingFilters,
  SmeltingTask,
  CreateFurnacePayload,
  CreateSmeltingTaskPayload,
  CompleteTaskPayload,
  SuggestSmeltingSlotPayload,
  SuggestSmeltingSlotResponse,
} from './types';
export const fetchFurnaces = async (): Promise<Furnace[]> => {
  const { data } = await apiClient.get('/furnaces');
  return data;
};

export const createFurnace = async (
  payload: CreateFurnacePayload,
): Promise<Furnace> => {
  const { data } = await apiClient.post('/furnaces', payload);
  return data;
};

export const updateFurnace = async (
  id: string,
  payload: Partial<CreateFurnacePayload>,
): Promise<Furnace> => {
  const { data } = await apiClient.patch(`/furnaces/${id}`, payload);
  return data;
};

export const fetchFurnaceTypes = async (): Promise<FurnaceType[]> => {
  const { data } = await apiClient.get('/reference/furnace-types');
  return data;
};

export const fetchAlloyTypes = async (): Promise<AlloyType[]> => {
  const { data } = await apiClient.get('/reference/alloy-types');
  return data;
};

export const fetchSmeltingTasks = async (
  filters: SmeltingFilters,
): Promise<SmeltingTask[]> => {
  const params: Record<string, string> = {};
  if (filters.furnaceId) params.furnaceId = filters.furnaceId;
  if (filters.alloyTypeId) params.alloyTypeId = filters.alloyTypeId;
  if (filters.status && filters.status !== 'ALL') params.status = filters.status;
  if (filters.dateFrom) params.dateFrom = filters.dateFrom;
  if (filters.dateTo) params.dateTo = filters.dateTo;
  const { data } = await apiClient.get('/smelting-tasks', { params });
  return data;
};

export const createSmeltingTask = async (
  payload: CreateSmeltingTaskPayload,
): Promise<SmeltingTask> => {
  const { data } = await apiClient.post('/smelting-tasks', payload);
  return data;
};

export const updateSmeltingTask = async (
  id: string,
  payload: Partial<CreateSmeltingTaskPayload>,
): Promise<SmeltingTask> => {
  const { data } = await apiClient.patch(`/smelting-tasks/${id}`, payload);
  return data;
};

export interface UserSummary {
  id: string;
  fullName: string;
}

export const fetchUsers = async (): Promise<UserSummary[]> => {
  const { data } = await apiClient.get('/users/assignable/list');
  return data;
};

export const startSmeltingTask = async (id: string): Promise<SmeltingTask> => {
  const { data } = await apiClient.post(`/smelting-tasks/${id}/start`);
  return data;
};

export const completeSmeltingTask = async (
  id: string,
  payload: CompleteTaskPayload,
): Promise<SmeltingTask> => {
  const { data } = await apiClient.post(`/smelting-tasks/${id}/complete`, payload);
  return data;
};

export const cancelSmeltingTask = async (id: string): Promise<SmeltingTask> => {
  const { data } = await apiClient.post(`/smelting-tasks/${id}/cancel`);
  return data;
};

export const suggestSmeltingSlot = async (
  payload: SuggestSmeltingSlotPayload,
): Promise<SuggestSmeltingSlotResponse> => {
  const { data } = await apiClient.post(
    '/smelting-tasks/schedule/suggest',
    payload,
  );
  return data;
};

