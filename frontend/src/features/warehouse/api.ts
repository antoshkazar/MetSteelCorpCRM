import { apiClient } from '../../lib/apiClient';
import type {
  CreateWarehouseCellPayload,
  CreateWarehousePayload,
  CreateWarehouseZonePayload,
  PlacementSuggestionRequest,
  PlacementSuggestionResponse,
  Warehouse,
} from './types';

export const fetchWarehousesStructure = async (): Promise<Warehouse[]> => {
  const { data } = await apiClient.get('/warehouses');
  return data;
};

export const requestPlacementSuggestion = async (
  payload: PlacementSuggestionRequest,
): Promise<PlacementSuggestionResponse> => {
  const { data } = await apiClient.post(
    '/warehouses/placement-suggestion',
    payload,
  );
  return data;
};

export const createWarehouse = async (payload: CreateWarehousePayload) => {
  const { data } = await apiClient.post('/warehouses', payload);
  return data;
};

export const createWarehouseZone = async (
  warehouseId: string,
  payload: CreateWarehouseZonePayload,
) => {
  const { data } = await apiClient.post(
    `/warehouses/${warehouseId}/zones`,
    payload,
  );
  return data;
};

export const createWarehouseCell = async (
  zoneId: string,
  payload: CreateWarehouseCellPayload,
) => {
  const { data } = await apiClient.post(
    `/warehouses/zones/${zoneId}/cells`,
    payload,
  );
  return data;
};

