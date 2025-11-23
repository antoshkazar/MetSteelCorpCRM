import { ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationQueryDto {
  @ApiPropertyOptional({ minimum: 0, default: 0, description: 'Items to skip' })
  offset?: number = 0;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 100,
    default: 20,
    description: 'Items per page',
  })
  limit?: number = 20;
}

export class PaginationMetaDto {
  total!: number;
  limit!: number;
  offset!: number;
}
