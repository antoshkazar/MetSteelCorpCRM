import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchMachines,
  fetchTrips,
  requestLoadingSuggestion,
  createMachine,
  createTrip,
  assignTripBillet,
  updateTrip,
  removeTripBillet,
} from './api';
import type {
  LoadingSuggestionRequest,
  LoadingSuggestionResponse,
  CreateMachinePayload,
  CreateTripPayload,
  AssignTripBilletPayload,
  UpdateTripPayload,
} from './types';

const keys = {
  machines: ['logistics', 'machines'] as const,
  trips: ['logistics', 'trips'] as const,
  loadingSuggestion: (payload: LoadingSuggestionRequest) =>
    ['logistics', 'loading-suggestion', payload] as const,
};

export const useMachines = () =>
  useQuery({
    queryKey: keys.machines,
    queryFn: fetchMachines,
  });

export const useCreateMachine = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateMachinePayload) => createMachine(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.machines });
    },
  });
};

export const useCreateTrip = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTripPayload) => createTrip(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.trips });
      // Also invalidate machines since trip creation affects machine availability
      queryClient.invalidateQueries({ queryKey: keys.machines });
    },
  });
};

export const useAssignTripBillet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AssignTripBilletPayload) => assignTripBillet(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.trips });
      queryClient.invalidateQueries({ queryKey: ['billets'], exact: false });
      // Also refresh the specific trip key to get updated utilization
      queryClient.invalidateQueries({ queryKey: keys.trips });
    },
  });
};

export const useRemoveTripBillet = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tripId, billetId }: { tripId: string; billetId: string }) =>
      removeTripBillet(tripId, billetId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.trips });
      queryClient.invalidateQueries({ queryKey: ['billets'], exact: false });
    },
  });
};

export const useUpdateTrip = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateTripPayload;
    }) => updateTrip(id, payload),
    onSuccess: () => {
      console.log('[HOOKS] Trip updated, invalidating queries...');
      // Force refetch instead of just invalidating
      queryClient.refetchQueries({ queryKey: keys.trips });
      queryClient.refetchQueries({ queryKey: keys.machines });
    },
    onError: (error) => {
      console.error('[HOOKS] Trip update failed:', error);
    },
  });
};

export const useTrips = () =>
  useQuery({
    queryKey: keys.trips,
    queryFn: fetchTrips,
  });

export const useLoadingSuggestion = () =>
  useMutation<LoadingSuggestionResponse, Error, LoadingSuggestionRequest>({
    mutationFn: (payload) => requestLoadingSuggestion(payload),
  });

export const useMachineTypes = (machines?: { machineType: string }[]) =>
  useMemo(() => {
    const set = new Set<string>();
    machines?.forEach((m) => set.add(m.machineType));
    return Array.from(set.values());
  }, [machines]);
