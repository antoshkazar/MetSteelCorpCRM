import { ApiProperty } from '@nestjs/swagger';
import { ClientOrderStatus } from '../../orders/entities/client-order.entity';

export class SimpleOrderDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  clientName!: string;

  @ApiProperty({ nullable: true })
  desiredShipmentDate?: Date | null;

  @ApiProperty({ enum: ClientOrderStatus })
  status!: ClientOrderStatus;
}

export class OrdersWithIssuesDto {
  @ApiProperty({ type: [SimpleOrderDto] })
  overdueOrders!: SimpleOrderDto[];

  @ApiProperty({ type: [SimpleOrderDto] })
  ordersWithoutTrips!: SimpleOrderDto[];
}
