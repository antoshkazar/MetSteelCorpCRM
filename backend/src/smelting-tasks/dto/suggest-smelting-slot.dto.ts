import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsOptional,
  IsUUID,
  Min,
} from 'class-validator';

export class SuggestSmeltingSlotDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  furnaceId!: string;

  @ApiProperty({ format: 'date-time' })
  @IsDateString()
  preferredStartAt!: string;

  @ApiProperty({ example: 120, minimum: 1 })
  @IsInt()
  @Min(1)
  durationMinutes!: number;

  @ApiProperty({ format: 'uuid', required: false })
  @IsOptional()
  @IsUUID()
  ignoreTaskId?: string;
}


