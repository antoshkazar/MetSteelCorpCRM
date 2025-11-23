import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { ZonePurpose } from '../entities/warehouse-zone.entity';

export class CreateWarehouseZoneDto {
  @ApiProperty()
  @IsString()
  @MaxLength(64)
  code!: string;

  @ApiProperty({ enum: ZonePurpose })
  @IsEnum(ZonePurpose)
  purpose!: ZonePurpose;

  @ApiProperty({ required: false, description: 'JSON safety parameters' })
  @IsOptional()
  safetyParams?: Record<string, unknown>;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
