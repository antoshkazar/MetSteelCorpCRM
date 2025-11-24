import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogisticsController } from './logistics.controller';
import { LogisticsService } from './logistics.service';
import { MachineEntity } from './entities/machine.entity';
import { TripEntity } from './entities/trip.entity';
import { TripBilletEntity } from './entities/trip-billet.entity';
import { BilletEntity } from '../billets/entities/billet.entity';
import { PlacementHistoryEntity } from '../warehouses/entities/placement-history.entity';
import { UserEntity } from '../users/entities/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MachineEntity,
      TripEntity,
      TripBilletEntity,
      BilletEntity,
      PlacementHistoryEntity,
      UserEntity,
    ]),
  ],
  controllers: [LogisticsController],
  providers: [LogisticsService],
})
export class LogisticsModule {}
