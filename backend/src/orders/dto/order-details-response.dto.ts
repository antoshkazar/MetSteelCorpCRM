import { ApiProperty } from '@nestjs/swagger';
import { ClientOrderEntity } from '../entities/client-order.entity';
import { BilletEntity } from '../../billets/entities/billet.entity';
import { TripEntity } from '../../logistics/entities/trip.entity';

export class OrderFulfillmentDto {
  @ApiProperty()
  status!: 'UNASSIGNED' | 'PARTIAL' | 'READY_FOR_SHIPMENT' | 'FULFILLED';

  @ApiProperty()
  totalBillets!: number;

  @ApiProperty()
  shippedBillets!: number;

  @ApiProperty()
  pendingBillets!: number;

  @ApiProperty({ description: '0..1 completion ratio' })
  completionRatio!: number;
}

export class OrderDetailsResponseDto {
  @ApiProperty({ type: () => ClientOrderEntity })
  order!: ClientOrderEntity;

  @ApiProperty({ type: [BilletEntity] })
  billets!: BilletEntity[];

  @ApiProperty({ type: [TripEntity] })
  trips!: TripEntity[];

  @ApiProperty({ type: () => OrderFulfillmentDto })
  fulfillment!: OrderFulfillmentDto;
}
