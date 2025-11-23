import { ApiProperty } from '@nestjs/swagger';

export class FurnaceUtilizationDto {
  @ApiProperty()
  furnaceId!: string;

  @ApiProperty()
  furnaceName!: string;

  @ApiProperty()
  plannedMinutes!: number;

  @ApiProperty()
  utilizationRatio!: number;
}

export class FurnaceMetricsDto {
  @ApiProperty()
  totalFurnaces!: number;

  @ApiProperty()
  activeFurnaces!: number;

  @ApiProperty()
  currentSmeltingTasksCount!: number;

  @ApiProperty({ type: [FurnaceUtilizationDto] })
  utilizationByFurnace!: FurnaceUtilizationDto[];
}

export class SmeltingTasksMetricsDto {
  @ApiProperty()
  plannedTodayCount!: number;

  @ApiProperty()
  inProgressCount!: number;

  @ApiProperty()
  completedLast24hCount!: number;
}

export class WarehouseMetricsDto {
  @ApiProperty()
  totalWarehouses!: number;

  @ApiProperty()
  totalZones!: number;

  @ApiProperty()
  totalCells!: number;

  @ApiProperty()
  overallVolumeUtilization!: number;

  @ApiProperty()
  overallLoadUtilization!: number;
}

export class LogisticsMetricsDto {
  @ApiProperty()
  plannedTripsToday!: number;

  @ApiProperty()
  inProgressTrips!: number;

  @ApiProperty()
  completedTripsLast24h!: number;
}

export class OrdersMetricsDto {
  @ApiProperty()
  newOrdersCount!: number;

  @ApiProperty()
  inProgressOrdersCount!: number;

  @ApiProperty()
  shippedOrdersLast7dCount!: number;
}

export class DashboardSummaryDto {
  @ApiProperty({ type: FurnaceMetricsDto })
  furnaces!: FurnaceMetricsDto;

  @ApiProperty({ type: SmeltingTasksMetricsDto })
  smeltingTasks!: SmeltingTasksMetricsDto;

  @ApiProperty({ type: WarehouseMetricsDto })
  warehouse!: WarehouseMetricsDto;

  @ApiProperty({ type: LogisticsMetricsDto })
  logistics!: LogisticsMetricsDto;

  @ApiProperty({ type: OrdersMetricsDto })
  orders!: OrdersMetricsDto;
}
