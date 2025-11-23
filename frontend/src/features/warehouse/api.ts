import { apiClient } from '../../lib/apiClient';
import type {
  CreateWarehouseCellPayload,
  CreateWarehousePayload,
  CreateWarehouseZonePayload,
  PlacementSuggestionRequest,
  PlacementSuggestionResponse,
  Warehouse,
  ApplyPlacementPayload,
} from './types';

export const fetchWarehousesStructure = async (): Promise<Warehouse[]> => {
  const { data } = await apiClient.get('/warehouses');
  console.log('Fetched warehouses structure:', data);
  if (data && Array.isArray(data)) {
    data.forEach((w: Warehouse) => {
      console.log(`Warehouse ${w.name}: ${w.zones?.length ?? 0} zones`);
      w.zones?.forEach((z) => {
        console.log(`  Zone ${z.code}: ${z.cells?.length ?? 0} cells`);
      });
    });
  }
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

export const applyPlacement = async (payload: ApplyPlacementPayload) => {
  const { data } = await apiClient.post('/warehouses/apply-placement', payload);
  return data;
};
