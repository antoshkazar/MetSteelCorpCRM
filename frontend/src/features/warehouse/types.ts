export type WarehouseType = 'OPEN' | 'COVERED';
export type ZonePurpose = 'STORAGE' | 'BUFFER' | 'SHIPPING';
export type WarehouseCellStatus = 'AVAILABLE' | 'RESERVED' | 'BLOCKED';

export interface Warehouse {
  id: string;
  name: string;
  type?: WarehouseType;
  lengthMm?: number;
  widthMm?: number;
  heightMm?: number;
  description?: string;
  zones?: WarehouseZone[];
}

export interface WarehouseZone {
  id: string;
  code: string;
  purpose?: ZonePurpose;
  description?: string;
  safetyParams?: Record<string, unknown>;
  cells?: WarehouseCell[];
}

export interface WarehouseCell {
  id: string;
  code: string;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  maxLoadKg: number;
  currentLoadKg?: number;
  currentVolumeM3?: number;
  status?: WarehouseCellStatus;
  description?: string;
  placedBilletsCount?: number;
}

export interface CreateWarehousePayload {
  name: string;
  type: WarehouseType;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  description?: string;
}

export interface CreateWarehouseZonePayload {
  code: string;
  purpose: ZonePurpose;
  description?: string;
  safetyParams?: Record<string, unknown>;
}

export interface CreateWarehouseCellPayload {
  code: string;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  maxLoadKg: number;
  status?: WarehouseCellStatus;
  description?: string;
}

export type UpdateWarehousePayload = Partial<CreateWarehousePayload>;
export type UpdateWarehouseZonePayload = Partial<CreateWarehouseZonePayload>;
export type UpdateWarehouseCellPayload = Partial<CreateWarehouseCellPayload>;

export interface PlacementSuggestionRequest {
  warehouseId?: string;
  zoneId?: string;
  billetIds: string[];
}

export interface PlacementSuggestion {
  billetId: string;
  status: 'PLACED' | 'SKIPPED';
  cellId?: string;
  position?: {
    xMm: number;
    yMm: number;
    zMm: number;
  };
  reason?: string;
}

export interface CellUtilization {
  cellId: string;
  loadUtilization: number;
  volumeUtilization: number;
  placedBillets: number;
}

export interface PlacementSuggestionResponse {
  suggestions: PlacementSuggestion[];
  cellUtilization: CellUtilization[];
}

export interface ApplyPlacementPayload {
  assignments: Array<{
    billetId: string;
    cellId: string;
    positionXmm?: number;
    positionYmm?: number;
    positionZmm?: number;
    comment?: string;
  }>;
}

export interface SkippedPlacement {
  billetId: string;
  reason: string;
}

export interface ApplyPlacementResponse {
  placed: Array<{
    id: string;
    barcode?: string | null;
  }>;
  skipped: SkippedPlacement[];
}
