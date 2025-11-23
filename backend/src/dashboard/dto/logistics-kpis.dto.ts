import { ApiProperty } from '@nestjs/swagger';

export class LogisticsKpiDto {
  @ApiProperty()
  avgTruckLoadUtilizationLast7d!: number;

  @ApiProperty()
  totalTripsLast7d!: number;

  @ApiProperty()
  underloadedTripsCount!: number;
}
