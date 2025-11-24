import { apiClient } from '../../lib/apiClient';
import type { TripStatus } from '../logistics/types';
import type {
  CreateWarehouseCellPayload,
  CreateWarehousePayload,
  CreateWarehouseZonePayload,
  UpdateWarehousePayload,
  UpdateWarehouseZonePayload,
  UpdateWarehouseCellPayload,
  PlacementSuggestionRequest,
  PlacementSuggestionResponse,
  Warehouse,
  ApplyPlacementPayload,
  ApplyPlacementResponse,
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

export const applyPlacement = async (payload: ApplyPlacementPayload): Promise<ApplyPlacementResponse> => {
  const { data } = await apiClient.post('/warehouses/apply-placement', payload);
  return data;
};

export const updateWarehouse = async (
  id: string,
  payload: UpdateWarehousePayload,
) => {
  const { data } = await apiClient.patch(`/warehouses/${id}`, payload);
  return data;
};

export const updateWarehouseZone = async (
  zoneId: string,
  payload: UpdateWarehouseZonePayload,
) => {
  const { data } = await apiClient.patch(`/warehouses/zones/${zoneId}`, payload);
  return data;
};

export const updateWarehouseCell = async (
  cellId: string,
  payload: UpdateWarehouseCellPayload,
) => {
  const { data } = await apiClient.patch(`/warehouses/cells/${cellId}`, payload);
  return data;
};

export type PlacementHistoryAction =
  | 'MOVE_CELL'
  | 'MOVE_ZONE'
  | 'TRIP_ASSIGNED'
  | 'TRIP_REMOVED'
  | 'TRIP_STATUS_IN_PROGRESS'
  | 'TRIP_STATUS_COMPLETED'
  | 'TRIP_STATUS_CANCELLED';

export interface PlacementHistoryTrip {
  id: string;
  status: TripStatus;
  origin: string;
  destination: string;
  machine?: {
    id: string;
    registrationNumber: string;
    machineType: string;
  } | null;
}

export interface PlacementHistoryEntry {
  id: string;
  timestamp: string;
  fromZone?: { id: string; code: string } | null;
  toZone?: { id: string; code: string } | null;
  fromCell?: { id: string; code: string } | null;
  toCell?: { id: string; code: string } | null;
  user?: { id: string; fullName: string } | null;
  comment?: string | null;
  toPositionXmm?: number | null;
  toPositionYmm?: number | null;
  toPositionZmm?: number | null;
  action: PlacementHistoryAction;
  trip?: PlacementHistoryTrip | null;
}

export const fetchBilletPlacementHistory = async (
  billetId: string,
): Promise<PlacementHistoryEntry[]> => {
  const { data } = await apiClient.get(`/warehouses/billets/${billetId}/history`);
  return data;
};
