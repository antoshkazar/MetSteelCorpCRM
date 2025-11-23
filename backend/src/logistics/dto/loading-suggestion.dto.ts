import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export enum LoadingSortMode {
  VOLUME = 'VOLUME',
  MASS = 'MASS',
}

export class LoadingSuggestionRequestDto {
  @ApiProperty({ type: [String], format: 'uuid' })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID(undefined, { each: true })
  billetIds!: string[];

  @ApiProperty({
    type: [String],
    format: 'uuid',
    required: false,
    description: 'Specific machines to consider',
  })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  machineIds?: string[];

  @ApiProperty({
    type: [String],
    required: false,
    description: 'Filter machines by type code/name',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  machineTypes?: string[];

  @ApiProperty({
    enum: LoadingSortMode,
    required: false,
    default: LoadingSortMode.VOLUME,
  })
  @IsOptional()
  @IsEnum(LoadingSortMode)
  sortBy?: LoadingSortMode;
}

export class LoadingSuggestionBilletDto {
  @ApiProperty({ format: 'uuid' })
  billetId!: string;

  @ApiProperty({ example: 1.25 })
  volumeM3!: number;

  @ApiProperty({ example: 1200 })
  massKg!: number;
}

export class LoadingSuggestionTripDto {
  @ApiProperty({ format: 'uuid' })
  machineId!: string;

  @ApiProperty()
  machineType!: string;

  @ApiProperty()
  registrationNumber!: string;

  @ApiProperty({ example: 0.78 })
  volumeUtilization!: number;

  @ApiProperty({ example: 0.81 })
  loadUtilization!: number;

  @ApiProperty({ type: [LoadingSuggestionBilletDto] })
  billets!: LoadingSuggestionBilletDto[];
}

export class LoadingSuggestionUnassignedDto {
  @ApiProperty({ format: 'uuid' })
  billetId!: string;

  @ApiProperty()
  reason!: string;
}

export class LoadingSuggestionResponseDto {
  @ApiProperty({ type: [LoadingSuggestionTripDto] })
  proposedTrips!: LoadingSuggestionTripDto[];

  @ApiProperty({ type: [LoadingSuggestionUnassignedDto] })
  unassignedBillets!: LoadingSuggestionUnassignedDto[];
}
