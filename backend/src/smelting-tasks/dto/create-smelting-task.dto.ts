import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { SmeltingTaskStatus } from '../entities/smelting-task.entity';

export class CreateSmeltingTaskDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  furnaceId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  alloyTypeId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  responsibleUserId!: string;

  @ApiProperty({ example: 10.5 })
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.01)
  plannedVolumeM3!: number;

  @ApiProperty({ example: 15000 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  plannedMassKg!: number;

  @ApiProperty({ format: 'date-time' })
  @IsDateString()
  plannedStartAt!: string;

  @ApiProperty({ format: 'date-time' })
  @IsDateString()
  plannedEndAt!: string;

  @ApiProperty({ enum: SmeltingTaskStatus, required: false })
  @IsOptional()
  @IsEnum(SmeltingTaskStatus)
  status?: SmeltingTaskStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  notes?: string;

  @ApiProperty({
    required: false,
    description:
      'When true, the scheduler will automatically move the slot to the next available window if overlaps are detected.',
  })
  @IsOptional()
  @IsBoolean()
  autoSchedule?: boolean;
}
