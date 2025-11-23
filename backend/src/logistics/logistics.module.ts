import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogisticsController } from './logistics.controller';
import { LogisticsService } from './logistics.service';
import { MachineEntity } from './entities/machine.entity';
import { TripEntity } from './entities/trip.entity';
import { TripBilletEntity } from './entities/trip-billet.entity';
import { BilletEntity } from '../billets/entities/billet.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      MachineEntity,
      TripEntity,
      TripBilletEntity,
      BilletEntity,
    ]),
  ],
  controllers: [LogisticsController],
  providers: [LogisticsService],
})
export class LogisticsModule {}
