export type MachineStatus = 'AVAILABLE' | 'IN_TRIP' | 'MAINTENANCE';
export type MachineOwnershipType = 'OWNED' | 'RENTED';

export interface Machine {
  id: string;
  machineType: string;
  registrationNumber: string;
  bodyLengthMm: number;
  bodyWidthMm: number;
  bodyHeightMm: number;
  loadCapacityKg: number;
  ownershipType: MachineOwnershipType;
  status: MachineStatus;
}

export interface CreateMachinePayload {
  machineType: string;
  registrationNumber: string;
  bodyLengthMm: number;
  bodyWidthMm: number;
  bodyHeightMm: number;
  loadCapacityKg: number;
  ownershipType?: MachineOwnershipType;
  status?: MachineStatus;
}

export type TripStatus =
  | 'PLANNED'
  | 'APPROVED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface TripBillet {
  id: string;
  billet?: {
    id: string;
    barcode?: string;
    lengthMm?: number;
    widthMm?: number;
    heightMm?: number;
    status?: string;
    massKg: number;
  };
  layerIndex: number;
  positionIndex: number;
}

export interface Trip {
  id: string;
  machine: Machine;
  origin: string;
  destination: string;
  plannedDepartureAt: string;
  plannedArrivalAt: string;
  actualDepartureAt?: string | null;
  actualArrivalAt?: string | null;
  status: TripStatus;
  volumeUtilization: number;
  loadUtilization: number;
  tripBillets?: TripBillet[];
}

export interface CreateTripPayload {
  machineId: string;
  origin: string;
  destination: string;
  plannedDepartureAt: string;
  plannedArrivalAt: string;
  actualDepartureAt?: string | null;
  actualArrivalAt?: string | null;
  status?: TripStatus;
}

export interface UpdateTripPayload {
  machineId?: string;
  origin?: string;
  destination?: string;
  plannedDepartureAt?: string;
  plannedArrivalAt?: string;
  actualDepartureAt?: string | null;
  actualArrivalAt?: string | null;
  status?: TripStatus;
}

export interface AssignTripBilletPayload {
  tripId: string;
  billetId: string;
  layerIndex?: number;
  positionIndex?: number;
}

export type LoadingSortMode = 'VOLUME' | 'MASS';

export interface LoadingSuggestionRequest {
  billetIds: string[];
  machineIds?: string[];
  machineTypes?: string[];
  sortBy?: LoadingSortMode;
}

export interface LoadingSuggestionBillet {
  billetId: string;
  volumeM3: number;
  massKg: number;
}

export interface LoadingSuggestionTrip {
  machineId: string;
  machineType: string;
  registrationNumber: string;
  volumeUtilization: number;
  loadUtilization: number;
  billets: LoadingSuggestionBillet[];
}

export interface LoadingSuggestionUnassigned {
  billetId: string;
  reason: string;
}

export interface LoadingSuggestionResponse {
  proposedTrips: LoadingSuggestionTrip[];
  unassignedBillets: LoadingSuggestionUnassigned[];
}
