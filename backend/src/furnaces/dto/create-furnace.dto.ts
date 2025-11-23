import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { FurnaceStatus } from '../entities/furnace.entity';

export class CreateFurnaceDto {
  @ApiProperty({ example: 'Arc Furnace #1' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  name!: string;

  @ApiProperty({ description: 'Furnace type id', format: 'uuid' })
  @IsUUID()
  furnaceTypeId!: string;

  @ApiProperty({
    type: [String],
    description: 'Supported alloy type ids',
    example: ['uuid-1', 'uuid-2'],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID(undefined, { each: true })
  supportedAlloyTypeIds!: string[];

  @ApiProperty({ example: 12.5, description: 'Max charge volume (m3)' })
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.1)
  maxVolumeM3!: number;

  @ApiProperty({ example: 30000, description: 'Max mass (kg)' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  maxMassKg!: number;

  @ApiProperty({
    example: 120,
    description: 'Typical smelting time in minutes',
  })
  @IsInt()
  @Min(1)
  typicalSmeltingTimeMinutes!: number;

  @ApiProperty({ enum: FurnaceStatus, required: false })
  @IsOptional()
  @IsEnum(FurnaceStatus)
  status?: FurnaceStatus;
}
