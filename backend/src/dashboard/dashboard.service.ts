import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Between,
  In,
  LessThan,
  MoreThanOrEqual,
  Not,
  Repository,
} from 'typeorm';
import {
  FurnaceEntity,
  FurnaceStatus,
} from '../furnaces/entities/furnace.entity';
import {
  SmeltingTaskEntity,
  SmeltingTaskStatus,
} from '../smelting-tasks/entities/smelting-task.entity';
import { WarehouseEntity } from '../warehouses/entities/warehouse.entity';
import { WarehouseZoneEntity } from '../warehouses/entities/warehouse-zone.entity';
import { WarehouseCellEntity } from '../warehouses/entities/warehouse-cell.entity';
import { BilletEntity, BilletStatus } from '../billets/entities/billet.entity';
import { TripEntity, TripStatus } from '../logistics/entities/trip.entity';
import {
  MachineEntity,
  MachineStatus,
} from '../logistics/entities/machine.entity';
import {
  ClientOrderEntity,
  ClientOrderStatus,
} from '../orders/entities/client-order.entity';
import {
  DashboardSummaryDto,
  FurnaceUtilizationDto,
} from './dto/dashboard-summary.dto';
import { LogisticsQueueDto } from './dto/logistics-queue.dto';
import { LogisticsKpiDto } from './dto/logistics-kpis.dto';
import {
  OrdersPipelineDto,
  OrdersPipelineItemDto,
} from './dto/orders-pipeline.dto';
import { OrdersWithIssuesDto } from './dto/orders-issues.dto';
import { TripBilletEntity } from '../logistics/entities/trip-billet.entity';

const HOURS_24 = 24 * 60 * 60 * 1000;
const DAYS_7 = 7 * HOURS_24;
const UTILIZATION_WINDOW_HOURS = 24;

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(FurnaceEntity)
    private readonly furnaceRepo: Repository<FurnaceEntity>,
    @InjectRepository(SmeltingTaskEntity)
    private readonly taskRepo: Repository<SmeltingTaskEntity>,
    @InjectRepository(WarehouseEntity)
    private readonly warehouseRepo: Repository<WarehouseEntity>,
    @InjectRepository(WarehouseZoneEntity)
    private readonly zoneRepo: Repository<WarehouseZoneEntity>,
    @InjectRepository(WarehouseCellEntity)
    private readonly cellRepo: Repository<WarehouseCellEntity>,
    @InjectRepository(BilletEntity)
    private readonly billetRepo: Repository<BilletEntity>,
    @InjectRepository(TripEntity)
    private readonly tripRepo: Repository<TripEntity>,
    @InjectRepository(MachineEntity)
    private readonly machineRepo: Repository<MachineEntity>,
    @InjectRepository(ClientOrderEntity)
    private readonly orderRepo: Repository<ClientOrderEntity>,
  ) {}

  async getSummary(): Promise<DashboardSummaryDto> {
    const now = new Date();
    const startOfToday = this.startOfDay(now);
    const endOfToday = new Date(startOfToday.getTime() + HOURS_24);
    const last24h = new Date(now.getTime() - HOURS_24);
    const last7d = new Date(now.getTime() - DAYS_7);

    const [
      totalFurnaces,
      activeFurnaces,
      currentSmeltingTasksCount,
      plannedTodayCount,
      inProgressTasks,
      completedLast24hCount,
      totalWarehouses,
      totalZones,
      totalCells,
      logisticsCounts,
      orderCounters,
      utilizationByFurnace,
      warehouseUtilization,
    ] = await Promise.all([
      this.furnaceRepo.count(),
      this.furnaceRepo.count({ where: { status: FurnaceStatus.IN_SERVICE } }),
      this.taskRepo.count({
        where: { status: SmeltingTaskStatus.IN_PROGRESS },
      }),
      this.taskRepo.count({
        where: { plannedStartAt: Between(startOfToday, endOfToday) },
      }),
      this.taskRepo.count({
        where: { status: SmeltingTaskStatus.IN_PROGRESS },
      }),
      this.taskRepo.count({
        where: {
          status: SmeltingTaskStatus.COMPLETED,
          actualEndAt: MoreThanOrEqual(last24h),
        },
      }),
      this.warehouseRepo.count(),
      this.zoneRepo.count(),
      this.cellRepo.count(),
      this.computeLogisticsSummary(startOfToday, endOfToday, last24h),
      this.computeOrderCounters(last7d),
      this.computeFurnaceUtilization(now),
      this.computeWarehouseUtilization(),
    ]);

    return {
      furnaces: {
        totalFurnaces,
        activeFurnaces,
        currentSmeltingTasksCount,
        utilizationByFurnace,
      },
      smeltingTasks: {
        plannedTodayCount,
        inProgressCount: inProgressTasks,
        completedLast24hCount,
      },
      warehouse: {
        totalWarehouses,
        totalZones,
        totalCells,
        overallVolumeUtilization: warehouseUtilization.volume,
        overallLoadUtilization: warehouseUtilization.load,
      },
      logistics: logisticsCounts,
      orders: orderCounters,
    };
  }

  async getLogisticsQueue(): Promise<LogisticsQueueDto> {
    const billetsWaitingForShipment = await this.billetRepo
      .createQueryBuilder('billet')
      .leftJoin(
        TripBilletEntity,
        'tripBillet',
        'tripBillet."billet_id" = billet.id',
      )
      .leftJoin('billet.clientOrder', 'order')
      .where('billet.status = :status', { status: BilletStatus.ON_WAREHOUSE })
      .andWhere('tripBillet.id IS NULL')
      .andWhere('order.id IS NULL')
      .orderBy('billet.createdAt', 'ASC')
      .take(50)
      .getMany();

    const tripsPlannedOrApproved = await this.tripRepo.find({
      where: { status: In([TripStatus.PLANNED, TripStatus.APPROVED]) },
      order: { plannedDepartureAt: 'ASC' },
      take: 25,
    });

    const availableMachines = await this.machineRepo.find({
      where: { status: MachineStatus.AVAILABLE },
      order: { updatedAt: 'DESC' },
      take: 25,
    });

    return {
      billetsWaitingForShipment: billetsWaitingForShipment.map((billet) => ({
        id: billet.id,
        barcode: billet.barcode,
        status: billet.status,
        massKg: Number(billet.massKg),
        volumeM3:
          ((billet.lengthMm ?? 0) *
            (billet.widthMm ?? 0) *
            (billet.heightMm ?? 0)) /
          1_000_000_000,
        alloyName: billet.alloyType?.name,
      })),
      tripsPlannedOrApproved: tripsPlannedOrApproved.map((trip) => ({
        id: trip.id,
        status: trip.status,
        origin: trip.origin,
        destination: trip.destination,
        plannedDepartureAt: trip.plannedDepartureAt,
      })),
      availableMachines: availableMachines.map((machine) => ({
        id: machine.id,
        registrationNumber: machine.registrationNumber,
        machineType: machine.machineType,
        status: machine.status,
      })),
    };
  }

  async getLogisticsKpis(): Promise<LogisticsKpiDto> {
    const boundary = new Date(Date.now() - DAYS_7);
    const raw = await this.tripRepo
      .createQueryBuilder('trip')
      .select('COUNT(*)', 'total')
      .addSelect('COALESCE(AVG(trip.loadUtilization), 0)', 'avgLoad')
      .addSelect(
        'SUM(CASE WHEN trip.loadUtilization < 0.6 THEN 1 ELSE 0 END)',
        'underloaded',
      )
      .where('trip.plannedDepartureAt >= :boundary', { boundary })
      .andWhere('trip.status IN (:...statuses)', {
        statuses: [
          TripStatus.PLANNED,
          TripStatus.APPROVED,
          TripStatus.IN_PROGRESS,
          TripStatus.COMPLETED,
        ],
      })
      .getRawOne<{
        total: string | null;
        avgLoad: string | null;
        underloaded: string | null;
      }>();

    return {
      avgTruckLoadUtilizationLast7d: Number(raw?.avgLoad ?? 0),
      totalTripsLast7d: Number(raw?.total ?? 0),
      underloadedTripsCount: Number(raw?.underloaded ?? 0),
    };
  }

  async getOrdersPipeline(): Promise<OrdersPipelineDto> {
    const aggregates = await this.orderRepo
      .createQueryBuilder('order')
      .leftJoin('order.billets', 'billet')
      .select('order.status', 'status')
      .addSelect('COUNT(DISTINCT order.id)', 'count')
      .addSelect('COALESCE(SUM(billet.massKg), 0)', 'totalMass')
      .addSelect(
        'COALESCE(SUM((billet.lengthMm * billet.widthMm * billet.heightMm) / 1000000000.0), 0)',
        'totalVolume',
      )
      .groupBy('order.status')
      .getRawMany<{
        status: ClientOrderStatus;
        count: string;
        totalMass: string | null;
        totalVolume: string | null;
      }>();

    const items: OrdersPipelineItemDto[] = Object.values(ClientOrderStatus).map(
      (status) => {
        const record = aggregates.find((row) => row.status === status);
        return {
          status,
          count: Number(record?.count ?? 0),
          totalMassKg: Number(record?.totalMass ?? 0),
          totalVolumeM3: Number(record?.totalVolume ?? 0),
        };
      },
    );

    return { items };
  }

  async getOrdersWithIssues(): Promise<OrdersWithIssuesDto> {
    const today = this.startOfDay(new Date());
    const overdueOrders = await this.orderRepo.find({
      where: {
        desiredShipmentDate: LessThan(today),
        status: Not(
          In([ClientOrderStatus.SHIPPED, ClientOrderStatus.CANCELLED]),
        ),
      },
      order: { desiredShipmentDate: 'ASC' },
      take: 25,
    });

    const ordersWithoutTrips = await this.orderRepo
      .createQueryBuilder('order')
      .leftJoin('order.trips', 'trip')
      .where('trip.id IS NULL')
      .orderBy('order.createdAt', 'DESC')
      .take(25)
      .getMany();

    const mapOrder = (order: ClientOrderEntity) => ({
      id: order.id,
      clientName: order.clientName,
      desiredShipmentDate: order.desiredShipmentDate,
      status: order.status,
    });

    return {
      overdueOrders: overdueOrders.map(mapOrder),
      ordersWithoutTrips: ordersWithoutTrips.map(mapOrder),
    };
  }

  private async computeLogisticsSummary(
    startOfToday: Date,
    endOfToday: Date,
    last24h: Date,
  ) {
    const [plannedTripsToday, inProgressTrips, completedTripsLast24h] =
      await Promise.all([
        this.tripRepo.count({
          where: {
            status: TripStatus.PLANNED,
            plannedDepartureAt: Between(startOfToday, endOfToday),
          },
        }),
        this.tripRepo.count({ where: { status: TripStatus.IN_PROGRESS } }),
        this.tripRepo.count({
          where: {
            status: TripStatus.COMPLETED,
            actualArrivalAt: MoreThanOrEqual(last24h),
          },
        }),
      ]);

    return {
      plannedTripsToday,
      inProgressTrips,
      completedTripsLast24h,
    };
  }

  private async computeOrderCounters(last7d: Date) {
    const [newOrdersCount, inProgressOrdersCount, shippedOrdersLast7dCount] =
      await Promise.all([
        this.orderRepo.count({ where: { status: ClientOrderStatus.NEW } }),
        this.orderRepo.count({
          where: { status: ClientOrderStatus.IN_PROGRESS },
        }),
        this.orderRepo.count({
          where: {
            status: ClientOrderStatus.SHIPPED,
            updatedAt: MoreThanOrEqual(last7d),
          },
        }),
      ]);

    return {
      newOrdersCount,
      inProgressOrdersCount,
      shippedOrdersLast7dCount,
    };
  }

  private async computeFurnaceUtilization(
    now: Date,
  ): Promise<FurnaceUtilizationDto[]> {
    const windowStart = new Date(
      now.getTime() - UTILIZATION_WINDOW_HOURS * 60 * 60 * 1000,
    );
    const tasks = await this.taskRepo.find({
      where: {
        plannedStartAt: MoreThanOrEqual(windowStart),
      },
      relations: ['furnace'],
    });

    const totals = new Map<string, { furnaceName: string; minutes: number }>();
    tasks.forEach((task) => {
      const durationMinutes = Math.max(
        1,
        Math.round(
          (task.plannedEndAt.getTime() - task.plannedStartAt.getTime()) / 60000,
        ),
      );
      const entry = totals.get(task.furnace.id) ?? {
        furnaceName: task.furnace.name,
        minutes: 0,
      };
      entry.minutes += durationMinutes;
      totals.set(task.furnace.id, entry);
    });

    return Array.from(totals.entries()).map(([furnaceId, info]) => ({
      furnaceId,
      furnaceName: info.furnaceName,
      plannedMinutes: info.minutes,
      utilizationRatio: Math.min(
        1,
        info.minutes / (UTILIZATION_WINDOW_HOURS * 60),
      ),
    }));
  }

  private async computeWarehouseUtilization() {
    const cells = await this.cellRepo.find();
    let totalCapacityVolume = 0;
    let totalCurrentVolume = 0;
    let totalCapacityLoad = 0;
    let totalCurrentLoad = 0;

    cells.forEach((cell) => {
      const capacityVolume =
        ((cell.lengthMm ?? 0) * (cell.widthMm ?? 0) * (cell.heightMm ?? 0)) /
        1_000_000_000;
      totalCapacityVolume += capacityVolume;
      totalCurrentVolume += Number(cell.currentVolumeM3 ?? 0);
      totalCapacityLoad += Number(cell.maxLoadKg ?? 0);
      totalCurrentLoad += Number(cell.currentLoadKg ?? 0);
    });

    return {
      volume:
        totalCapacityVolume > 0
          ? Math.min(1, totalCurrentVolume / totalCapacityVolume)
          : 0,
      load:
        totalCapacityLoad > 0
          ? Math.min(1, totalCurrentLoad / totalCapacityLoad)
          : 0,
    };
  }

  private startOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
  }
}
