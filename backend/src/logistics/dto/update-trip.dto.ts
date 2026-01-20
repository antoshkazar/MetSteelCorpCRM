import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { TripStatus } from '../entities/trip.entity';

export class UpdateTripDto {
  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID()
  machineId?: string;

  @ApiPropertyOptional({ example: 'Smelting Plant A' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  origin?: string;

  @ApiPropertyOptional({ example: 'Rolling Mill Warehouse' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  destination?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  plannedDepartureAt?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  plannedArrivalAt?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  actualDepartureAt?: string;

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  actualArrivalAt?: string;

  @ApiPropertyOptional({ enum: TripStatus })
  @IsOptional()
  @IsEnum(TripStatus)
  status?: TripStatus;
}
