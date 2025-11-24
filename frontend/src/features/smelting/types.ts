export type FurnaceStatus = 'IN_SERVICE' | 'MAINTENANCE';

export interface FurnaceType {
  id: string;
  name: string;
}

export interface AlloyType {
  id: string;
  name: string;
  densityKgM3?: number;
}

export interface Furnace {
  id: string;
  name: string;
  furnaceType?: FurnaceType;
  furnaceTypeId?: string;
  supportedAlloyTypes?: AlloyType[];
  supportedAlloyTypeIds?: string[];
  maxVolumeM3: number;
  maxMassKg: number;
  typicalSmeltingTimeMinutes: number;
  status: FurnaceStatus;
}

export type SmeltingTaskStatus =
  | 'PLANNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export interface SmeltingTask {
  id: string;
  furnaceId: string;
  furnace?: Furnace;
  alloyTypeId: string;
  alloyType?: AlloyType;
  responsibleUserId: string;
  responsibleUser?: {
    id: string;
    fullName: string;
  };
  plannedVolumeM3: number;
  plannedMassKg: number;
  plannedStartAt: string;
  plannedEndAt: string;
  actualStartAt?: string | null;
  actualEndAt?: string | null;
  notes?: string | null;
  status: SmeltingTaskStatus;
}

export interface SmeltingFilters {
  furnaceId?: string;
  alloyTypeId?: string;
  status?: SmeltingTaskStatus | 'ALL';
  dateFrom?: string;
  dateTo?: string;
}

export interface CreateFurnacePayload {
  name: string;
  furnaceTypeId: string;
  supportedAlloyTypeIds: string[];
  maxVolumeM3: number;
  maxMassKg: number;
  typicalSmeltingTimeMinutes: number;
  status?: FurnaceStatus;
}

export interface CreateSmeltingTaskPayload {
  furnaceId: string;
  alloyTypeId: string;
  responsibleUserId: string;
  plannedVolumeM3: number;
  plannedMassKg: number;
  plannedStartAt: string;
  plannedEndAt: string;
  status?: SmeltingTaskStatus;
  notes?: string;
  autoSchedule?: boolean;
}

export interface SuggestSmeltingSlotPayload {
  furnaceId: string;
  preferredStartAt: string;
  durationMinutes: number;
  ignoreTaskId?: string;
}

export interface SuggestSmeltingSlotResponse {
  furnaceId: string;
  suggestedStartAt: string;
  suggestedEndAt: string;
}

export interface BilletInput {
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  massKg?: number;
  quantity?: number;
  alloyTypeId?: string;
}

export interface CompleteTaskPayload {
  billets?: BilletInput[];
}

