export interface AlloyType {
  id: string;
  code: string;
  name: string;
  densityKgM3?: number | null;
  notes?: string | null;
}

export interface FurnaceType {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export interface MachineType {
  id: string;
  code: string;
  name: string;
  description?: string | null;
}

export type StatusScope = 'SMELTING_TASK' | 'BILLET' | 'TRIP' | 'CLIENT_ORDER';

export interface StatusRef {
  id: string;
  scope: StatusScope;
  code: string;
  name: string;
  description?: string | null;
}

export type CreateAlloyPayload = Omit<AlloyType, 'id'>;
export type UpdateAlloyPayload = Partial<CreateAlloyPayload>;

export type CreateFurnaceTypePayload = Omit<FurnaceType, 'id'>;
export type UpdateFurnaceTypePayload = Partial<CreateFurnaceTypePayload>;

export type CreateMachineTypePayload = Omit<MachineType, 'id'>;
export type UpdateMachineTypePayload = Partial<CreateMachineTypePayload>;

export type CreateStatusPayload = Omit<StatusRef, 'id'>;
export type UpdateStatusPayload = Partial<CreateStatusPayload>;
