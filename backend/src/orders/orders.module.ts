import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { ClientOrderEntity } from './entities/client-order.entity';
import { BilletEntity } from '../billets/entities/billet.entity';
import { TripEntity } from '../logistics/entities/trip.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ClientOrderEntity, BilletEntity, TripEntity]),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
