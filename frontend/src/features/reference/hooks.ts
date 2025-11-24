import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchAlloyTypes,
  createAlloyType,
  updateAlloyType,
  deleteAlloyType,
  fetchFurnaceTypes,
  createFurnaceType,
  updateFurnaceType,
  deleteFurnaceType,
  fetchMachineTypes,
  createMachineType,
  updateMachineType,
  deleteMachineType,
  fetchStatuses,
  createStatus,
  updateStatus,
  deleteStatus,
} from './api';
import type {
  CreateAlloyPayload,
  UpdateAlloyPayload,
  CreateFurnaceTypePayload,
  UpdateFurnaceTypePayload,
  CreateMachineTypePayload,
  UpdateMachineTypePayload,
  StatusScope,
  CreateStatusPayload,
  UpdateStatusPayload,
} from './types';

const keys = {
  alloys: ['reference', 'alloys'] as const,
  furnaceTypes: ['reference', 'furnace-types'] as const,
  machineTypes: ['reference', 'machine-types'] as const,
  statuses: (scope?: StatusScope) => ['reference', 'statuses', scope ?? 'ALL'] as const,
};

export const useAlloyTypes = () =>
  useQuery({
    queryKey: keys.alloys,
    queryFn: fetchAlloyTypes,
  });

export const useCreateAlloy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAlloyPayload) => createAlloyType(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.alloys });
    },
  });
};

export const useUpdateAlloy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAlloyPayload }) =>
      updateAlloyType(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.alloys });
    },
  });
};

export const useDeleteAlloy = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAlloyType(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.alloys });
    },
  });
};

export const useFurnaceTypes = () =>
  useQuery({
    queryKey: keys.furnaceTypes,
    queryFn: fetchFurnaceTypes,
  });

export const useCreateFurnaceType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFurnaceTypePayload) => createFurnaceType(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.furnaceTypes }),
  });
};

export const useUpdateFurnaceType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateFurnaceTypePayload }) =>
      updateFurnaceType(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.furnaceTypes }),
  });
};

export const useDeleteFurnaceType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteFurnaceType(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.furnaceTypes }),
  });
};

export const useMachineTypes = () =>
  useQuery({
    queryKey: keys.machineTypes,
    queryFn: fetchMachineTypes,
  });

export const useCreateMachineType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMachineTypePayload) => createMachineType(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.machineTypes }),
  });
};

export const useUpdateMachineType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateMachineTypePayload }) =>
      updateMachineType(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.machineTypes }),
  });
};

export const useDeleteMachineType = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMachineType(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.machineTypes }),
  });
};

export const useStatuses = (scope?: StatusScope) =>
  useQuery({
    queryKey: keys.statuses(scope),
    queryFn: () => fetchStatuses(scope),
  });

export const useCreateStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStatusPayload) => createStatus(payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: keys.statuses(variables.scope) });
    },
  });
};

export const useUpdateStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateStatusPayload }) =>
      updateStatus(id, payload),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: keys.statuses(variables.payload.scope) });
    },
  });
};

export const useDeleteStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string; scope?: StatusScope }) =>
      deleteStatus(id),
    onSuccess: (_data, variables) => {
      qc.invalidateQueries({ queryKey: keys.statuses(variables.scope) });
    },
  });
};
