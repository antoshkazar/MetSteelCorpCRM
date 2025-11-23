import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WarehousesController } from './warehouses.controller';
import { WarehousesService } from './warehouses.service';
import { WarehouseEntity } from './entities/warehouse.entity';
import { WarehouseZoneEntity } from './entities/warehouse-zone.entity';
import { WarehouseCellEntity } from './entities/warehouse-cell.entity';
import { PlacementHistoryEntity } from './entities/placement-history.entity';
import { BilletsModule } from '../billets/billets.module';
import { BilletEntity } from '../billets/entities/billet.entity';
import { UserEntity } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WarehouseEntity,
      WarehouseZoneEntity,
      WarehouseCellEntity,
      PlacementHistoryEntity,
      BilletEntity,
      UserEntity,
    ]),
    BilletsModule,
  ],
  controllers: [WarehousesController],
  providers: [WarehousesService],
  exports: [WarehousesService],
})
export class WarehousesModule {}
