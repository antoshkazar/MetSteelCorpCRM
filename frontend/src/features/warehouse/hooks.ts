import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createWarehouse,
  createWarehouseCell,
  createWarehouseZone,
  fetchWarehousesStructure,
  requestPlacementSuggestion,
} from './api';
import type {
  CreateWarehouseCellPayload,
  CreateWarehousePayload,
  CreateWarehouseZonePayload,
  PlacementSuggestionRequest,
  PlacementSuggestionResponse,
} from './types';

export const useWarehousesStructure = () =>
  useQuery({
    queryKey: ['warehouses-structure'],
    queryFn: fetchWarehousesStructure,
  });

export const usePlacementSuggestion = () =>
  useMutation<PlacementSuggestionResponse, Error, PlacementSuggestionRequest>({
    mutationFn: (payload) => requestPlacementSuggestion(payload),
  });

export const useCreateWarehouse = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateWarehousePayload) => createWarehouse(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses-structure'] });
    },
  });
};

export const useCreateWarehouseZone = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      warehouseId,
      payload,
    }: {
      warehouseId: string;
      payload: CreateWarehouseZonePayload;
    }) => createWarehouseZone(warehouseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses-structure'] });
    },
  });
};

export const useCreateWarehouseCell = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      zoneId,
      payload,
    }: {
      zoneId: string;
      payload: CreateWarehouseCellPayload;
    }) => createWarehouseCell(zoneId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses-structure'] });
    },
  });
};

