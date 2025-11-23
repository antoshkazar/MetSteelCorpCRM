import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID, Matches } from 'class-validator';
import { SmeltingTaskStatus } from '../entities/smelting-task.entity';

export class FilterSmeltingTasksDto {
  @ApiProperty({ format: 'uuid', required: false })
  @IsOptional()
  @IsUUID()
  furnaceId?: string;

  @ApiProperty({ format: 'uuid', required: false })
  @IsOptional()
  @IsUUID()
  alloyTypeId?: string;

  @ApiProperty({ enum: SmeltingTaskStatus, required: false })
  @IsOptional()
  @IsEnum(SmeltingTaskStatus)
  status?: SmeltingTaskStatus;

  @ApiProperty({ format: 'date', required: false, description: 'YYYY-MM-DD' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'dateFrom must be in YYYY-MM-DD format',
  })
  dateFrom?: string;

  @ApiProperty({ format: 'date', required: false, description: 'YYYY-MM-DD' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'dateTo must be in YYYY-MM-DD format',
  })
  dateTo?: string;
}

