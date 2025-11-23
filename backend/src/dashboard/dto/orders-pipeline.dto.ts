import { ApiProperty } from '@nestjs/swagger';
import { ClientOrderStatus } from '../../orders/entities/client-order.entity';

export class OrdersPipelineItemDto {
  @ApiProperty({ enum: ClientOrderStatus })
  status!: ClientOrderStatus;

  @ApiProperty()
  count!: number;

  @ApiProperty()
  totalMassKg!: number;

  @ApiProperty()
  totalVolumeM3!: number;
}

export class OrdersPipelineDto {
  @ApiProperty({ type: [OrdersPipelineItemDto] })
  items!: OrdersPipelineItemDto[];
}
