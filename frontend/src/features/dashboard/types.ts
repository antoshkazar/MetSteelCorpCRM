export interface FurnaceUtilization {
  furnaceId: string;
  furnaceName: string;
  plannedMinutes: number;
  utilizationRatio: number;
}

export interface FurnaceMetrics {
  totalFurnaces: number;
  activeFurnaces: number;
  currentSmeltingTasksCount: number;
  utilizationByFurnace: FurnaceUtilization[];
}

export interface SmeltingTasksMetrics {
  plannedTodayCount: number;
  inProgressCount: number;
  completedLast24hCount: number;
}

export interface WarehouseMetrics {
  totalWarehouses: number;
  totalZones: number;
  totalCells: number;
  overallVolumeUtilization: number;
  overallLoadUtilization: number;
}

export interface LogisticsMetrics {
  plannedTripsToday: number;
  inProgressTrips: number;
  completedTripsLast24h: number;
}

export interface OrdersMetrics {
  newOrdersCount: number;
  inProgressOrdersCount: number;
  shippedOrdersLast7dCount: number;
}

export interface DashboardSummary {
  furnaces: FurnaceMetrics;
  smeltingTasks: SmeltingTasksMetrics;
  warehouse: WarehouseMetrics;
  logistics: LogisticsMetrics;
  orders: OrdersMetrics;
}

export type OrderStatusPipeline =
  | 'NEW'
  | 'PLANNED'
  | 'IN_PROGRESS'
  | 'SHIPPED'
  | 'CANCELLED';

export interface OrdersPipelineItem {
  status: OrderStatusPipeline;
  count: number;
  totalMassKg: number;
  totalVolumeM3: number;
}

export interface OrdersPipeline {
  items: OrdersPipelineItem[];
}


