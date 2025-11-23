import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { FurnaceEntity } from '../furnaces/entities/furnace.entity';
import { SmeltingTaskEntity } from '../smelting-tasks/entities/smelting-task.entity';
import { WarehouseEntity } from '../warehouses/entities/warehouse.entity';
import { WarehouseZoneEntity } from '../warehouses/entities/warehouse-zone.entity';
import { WarehouseCellEntity } from '../warehouses/entities/warehouse-cell.entity';
import { BilletEntity } from '../billets/entities/billet.entity';
import { TripEntity } from '../logistics/entities/trip.entity';
import { MachineEntity } from '../logistics/entities/machine.entity';
import { ClientOrderEntity } from '../orders/entities/client-order.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FurnaceEntity,
      SmeltingTaskEntity,
      WarehouseEntity,
      WarehouseZoneEntity,
      WarehouseCellEntity,
      BilletEntity,
      TripEntity,
      MachineEntity,
      ClientOrderEntity,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
