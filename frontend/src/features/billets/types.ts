export type BilletStatus =
  | 'COOLING'
  | 'ON_WAREHOUSE'
  | 'LOADING'
  | 'SHIPPED';

export interface Billet {
  id: string;
  barcode?: string | null;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  massKg: number;
  status: BilletStatus;
  alloyType?: {
    id: string;
    name: string;
  };
  smeltingTask?: {
    id: string;
    furnace?: { name: string };
  };
}

export interface BilletFilters {
  status?: BilletStatus | 'ALL';
  alloyTypeId?: string;
  smeltingTaskId?: string;
}

