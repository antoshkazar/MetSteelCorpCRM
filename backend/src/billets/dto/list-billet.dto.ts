import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { BilletStatus } from '../entities/billet.entity';

export class ListBilletDto {
  @ApiPropertyOptional({ enum: BilletStatus })
  @IsOptional()
  @IsEnum(BilletStatus)
  status?: BilletStatus;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  alloyTypeId?: string;

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  smeltingTaskId?: string;
}
