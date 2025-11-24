import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  cancelSmeltingTask,
  completeSmeltingTask,
  createFurnace,
  createSmeltingTask,
  fetchAlloyTypes,
  fetchFurnaces,
  fetchFurnaceTypes,
  fetchSmeltingTasks,
  fetchUsers,
  suggestSmeltingSlot,
  startSmeltingTask,
  updateFurnace,
  updateSmeltingTask,
} from './api';
import type {
  CompleteTaskPayload,
  CreateFurnacePayload,
  CreateSmeltingTaskPayload,
  Furnace,
  SmeltingFilters,
  SmeltingTask,
  SuggestSmeltingSlotPayload,
  SuggestSmeltingSlotResponse,
} from './types';

const keys = {
  furnaces: ['furnaces'] as const,
  furnaceTypes: ['furnace-types'] as const,
  alloyTypes: ['alloy-types'] as const,
  users: ['users'] as const,
  tasks: (filters: SmeltingFilters) => ['smelting-tasks', filters] as const,
};

export const useFurnaces = () =>
  useQuery({
    queryKey: keys.furnaces,
    queryFn: fetchFurnaces,
  });

export const useFurnaceTypes = () =>
  useQuery({
    queryKey: keys.furnaceTypes,
    queryFn: fetchFurnaceTypes,
  });

export const useAlloyTypes = () =>
  useQuery({
    queryKey: keys.alloyTypes,
    queryFn: fetchAlloyTypes,
  });

export const useUsers = () =>
  useQuery({
    queryKey: keys.users,
    queryFn: fetchUsers,
  });

export const useSmeltingTasks = (filters: SmeltingFilters) => {
  const sanitizedFilters = useMemo(() => filters, [filters]);
  return useQuery({
    queryKey: keys.tasks(sanitizedFilters),
    queryFn: () => fetchSmeltingTasks(sanitizedFilters),
  });
};

export const useCreateFurnace = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFurnacePayload) => createFurnace(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.furnaces });
    },
  });
};

export const useUpdateFurnace = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateFurnacePayload> }) =>
      updateFurnace(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.furnaces });
    },
  });
};

export const useCreateSmeltingTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateSmeltingTaskPayload) =>
      createSmeltingTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['smelting-tasks'],
        exact: false,
      });
    },
  });
};

export const useUpdateSmeltingTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CreateSmeltingTaskPayload>;
    }) => updateSmeltingTask(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['smelting-tasks'],
        exact: false,
      });
    },
  });
};

export const useStartSmeltingTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => startSmeltingTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['smelting-tasks'],
        exact: false,
      });
    },
  });
};

export const useCompleteSmeltingTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: CompleteTaskPayload;
    }) => completeSmeltingTask(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['smelting-tasks'],
        exact: false,
      });
      queryClient.invalidateQueries({
        queryKey: ['billets'],
        exact: false,
      });
    },
  });
};

export const useCancelSmeltingTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelSmeltingTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['smelting-tasks'],
        exact: false,
      });
    },
  });
};

export const useSuggestSmeltingSlot = () =>
  useMutation<SuggestSmeltingSlotResponse, Error, SuggestSmeltingSlotPayload>({
    mutationFn: (payload) => suggestSmeltingSlot(payload),
  });

export const buildFurnaceFormDefaults = (furnace?: Furnace) => ({
  name: furnace?.name ?? '',
  furnaceTypeId: furnace?.furnaceType?.id ?? furnace?.furnaceTypeId ?? '',
  supportedAlloyTypeIds:
    furnace?.supportedAlloyTypes?.map((a) => a.id) ??
    furnace?.supportedAlloyTypeIds ??
    [],
  maxVolumeM3: furnace?.maxVolumeM3 ?? 0,
  maxMassKg: furnace?.maxMassKg ?? 0,
  typicalSmeltingTimeMinutes: furnace?.typicalSmeltingTimeMinutes ?? 60,
  status: furnace?.status ?? undefined,
});

const pad = (value: number) => value.toString().padStart(2, '0');

const toLocalDate = (iso?: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

const toLocalTime = (iso?: string) => {
  if (!iso) return '';
  const date = new Date(iso);
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const buildTaskDefaults = (task?: SmeltingTask) => ({
  furnaceId: task?.furnaceId ?? task?.furnace?.id ?? '',
  alloyTypeId: task?.alloyTypeId ?? task?.alloyType?.id ?? '',
  responsibleUserId: task?.responsibleUserId ?? task?.responsibleUser?.id ?? '',
  plannedVolumeM3: task?.plannedVolumeM3 ?? 0,
  plannedMassKg: task?.plannedMassKg ?? 0,
  plannedStartDate: toLocalDate(task?.plannedStartAt),
  plannedStartTime: toLocalTime(task?.plannedStartAt),
  plannedEndDate: toLocalDate(task?.plannedEndAt),
  plannedEndTime: toLocalTime(task?.plannedEndAt),
  status: task?.status ?? undefined,
  autoSchedule: false,
});

