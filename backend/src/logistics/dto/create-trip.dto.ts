import { ApiProperty } from '@nestjs/swagger';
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

export class CreateTripDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  machineId!: string;

  @ApiProperty({ example: 'Smelting Plant A' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  origin!: string;

  @ApiProperty({ example: 'Rolling Mill Warehouse' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  destination!: string;

  @ApiProperty({ format: 'date-time' })
  @IsDateString()
  plannedDepartureAt!: string;

  @ApiProperty({ format: 'date-time' })
  @IsDateString()
  plannedArrivalAt!: string;

  @ApiProperty({ format: 'date-time', required: false })
  @IsOptional()
  @IsDateString()
  actualDepartureAt?: string;

  @ApiProperty({ format: 'date-time', required: false })
  @IsOptional()
  @IsDateString()
  actualArrivalAt?: string;

  @ApiProperty({ enum: TripStatus, required: false })
  @IsOptional()
  @IsEnum(TripStatus)
  status?: TripStatus;
}
