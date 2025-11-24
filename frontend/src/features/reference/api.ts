import { apiClient } from '../../lib/apiClient';
import type {
  AlloyType,
  CreateAlloyPayload,
  UpdateAlloyPayload,
  FurnaceType,
  CreateFurnaceTypePayload,
  UpdateFurnaceTypePayload,
  MachineType,
  CreateMachineTypePayload,
  UpdateMachineTypePayload,
  StatusRef,
  StatusScope,
  CreateStatusPayload,
  UpdateStatusPayload,
} from './types';

/* Alloy types */
export const fetchAlloyTypes = async (): Promise<AlloyType[]> => {
  const { data } = await apiClient.get('/reference/alloy-types');
  return data;
};

export const createAlloyType = async (payload: CreateAlloyPayload) => {
  const { data } = await apiClient.post('/reference/alloy-types', payload);
  return data;
};

export const updateAlloyType = async (
  id: string,
  payload: UpdateAlloyPayload,
) => {
  const { data } = await apiClient.patch(`/reference/alloy-types/${id}`, payload);
  return data;
};

export const deleteAlloyType = async (id: string) => {
  const { data } = await apiClient.delete(`/reference/alloy-types/${id}`);
  return data;
};

/* Furnace types */
export const fetchFurnaceTypes = async (): Promise<FurnaceType[]> => {
  const { data } = await apiClient.get('/reference/furnace-types');
  return data;
};

export const createFurnaceType = async (payload: CreateFurnaceTypePayload) => {
  const { data } = await apiClient.post('/reference/furnace-types', payload);
  return data;
};

export const updateFurnaceType = async (
  id: string,
  payload: UpdateFurnaceTypePayload,
) => {
  const { data } = await apiClient.patch(`/reference/furnace-types/${id}`, payload);
  return data;
};

export const deleteFurnaceType = async (id: string) => {
  const { data } = await apiClient.delete(`/reference/furnace-types/${id}`);
  return data;
};

/* Machine types */
export const fetchMachineTypes = async (): Promise<MachineType[]> => {
  const { data } = await apiClient.get('/reference/machine-types');
  return data;
};

export const createMachineType = async (payload: CreateMachineTypePayload) => {
  const { data } = await apiClient.post('/reference/machine-types', payload);
  return data;
};

export const updateMachineType = async (
  id: string,
  payload: UpdateMachineTypePayload,
) => {
  const { data } = await apiClient.patch(`/reference/machine-types/${id}`, payload);
  return data;
};

export const deleteMachineType = async (id: string) => {
  const { data } = await apiClient.delete(`/reference/machine-types/${id}`);
  return data;
};

/* Statuses */
export const fetchStatuses = async (
  scope?: StatusScope,
): Promise<StatusRef[]> => {
  const { data } = await apiClient.get('/reference/statuses', {
    params: scope ? { scope } : undefined,
  });
  return data;
};

export const createStatus = async (payload: CreateStatusPayload) => {
  const { data } = await apiClient.post('/reference/statuses', payload);
  return data;
};

export const updateStatus = async (id: string, payload: UpdateStatusPayload) => {
  const { data } = await apiClient.patch(`/reference/statuses/${id}`, payload);
  return data;
};

export const deleteStatus = async (id: string) => {
  const { data } = await apiClient.delete(`/reference/statuses/${id}`);
  return data;
};
