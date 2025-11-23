import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardSummaryDto } from './dto/dashboard-summary.dto';
import { LogisticsQueueDto } from './dto/logistics-queue.dto';
import { LogisticsKpiDto } from './dto/logistics-kpis.dto';
import { OrdersPipelineDto } from './dto/orders-pipeline.dto';
import { OrdersWithIssuesDto } from './dto/orders-issues.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Aggregated metrics for overview panel' })
  @ApiOkResponse({
    type: DashboardSummaryDto,
    schema: {
      example: {
        furnaces: {
          totalFurnaces: 6,
          activeFurnaces: 5,
          currentSmeltingTasksCount: 2,
          utilizationByFurnace: [
            {
              furnaceId: 'uuid-f1',
              furnaceName: 'Arc Furnace #1',
              plannedMinutes: 360,
              utilizationRatio: 0.5,
            },
          ],
        },
        smeltingTasks: {
          plannedTodayCount: 4,
          inProgressCount: 2,
          completedLast24hCount: 3,
        },
        warehouse: {
          totalWarehouses: 2,
          totalZones: 6,
          totalCells: 48,
          overallVolumeUtilization: 0.42,
          overallLoadUtilization: 0.58,
        },
        logistics: {
          plannedTripsToday: 3,
          inProgressTrips: 1,
          completedTripsLast24h: 2,
        },
        orders: {
          newOrdersCount: 5,
          inProgressOrdersCount: 7,
          shippedOrdersLast7dCount: 4,
        },
      },
    },
  })
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('logistics-queue')
  @Roles(
    UserRole.LOGISTICIAN,
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
  )
  @ApiOperation({ summary: 'Queues for logistics operations' })
  @ApiOkResponse({
    type: LogisticsQueueDto,
    schema: {
      example: {
        billetsWaitingForShipment: [
          {
            id: 'uuid-b1',
            barcode: 'BLT-001',
            status: 'ON_WAREHOUSE',
            massKg: 1200,
            volumeM3: 1.2,
            alloyName: 'Alloy A1',
          },
        ],
        tripsPlannedOrApproved: [
          {
            id: 'uuid-t1',
            status: 'PLANNED',
            origin: 'Warehouse A',
            destination: 'Client Hub',
            plannedDepartureAt: '2025-11-23T12:00:00.000Z',
          },
        ],
        availableMachines: [
          {
            id: 'uuid-m1',
            registrationNumber: 'TRK-458',
            machineType: 'MEGA_TRUCK_25T',
            status: 'AVAILABLE',
          },
        ],
      },
    },
  })
  getLogisticsQueue() {
    return this.dashboardService.getLogisticsQueue();
  }

  @Get('logistics-kpis')
  @Roles(
    UserRole.LOGISTICIAN,
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
  )
  @ApiOperation({ summary: 'Aggregated logistics KPIs' })
  @ApiOkResponse({
    type: LogisticsKpiDto,
    schema: {
      example: {
        avgTruckLoadUtilizationLast7d: 0.72,
        totalTripsLast7d: 18,
        underloadedTripsCount: 3,
      },
    },
  })
  getLogisticsKpis() {
    return this.dashboardService.getLogisticsKpis();
  }

  @Get('orders-pipeline')
  @Roles(UserRole.LOGISTICIAN, UserRole.OWNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Orders pipeline aggregates' })
  @ApiOkResponse({
    type: OrdersPipelineDto,
    schema: {
      example: {
        items: [
          { status: 'NEW', count: 3, totalMassKg: 4200, totalVolumeM3: 3.4 },
          {
            status: 'IN_PROGRESS',
            count: 5,
            totalMassKg: 6800,
            totalVolumeM3: 5.1,
          },
        ],
      },
    },
  })
  getOrdersPipeline() {
    return this.dashboardService.getOrdersPipeline();
  }

  @Get('orders-with-issues')
  @Roles(UserRole.LOGISTICIAN, UserRole.OWNER, UserRole.ADMIN)
  @ApiOperation({ summary: 'Orders requiring attention' })
  @ApiOkResponse({ type: OrdersWithIssuesDto })
  getOrdersWithIssues() {
    return this.dashboardService.getOrdersWithIssues();
  }
}
