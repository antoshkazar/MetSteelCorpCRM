import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
} from 'class-validator';
import { BilletStatus } from '../entities/billet.entity';

export class CreateBilletDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  smeltingTaskId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  alloyTypeId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  barcode?: string;

  @ApiProperty()
  @IsInt()
  @Min(1)
  lengthMm!: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  widthMm!: number;

  @ApiProperty()
  @IsInt()
  @Min(1)
  heightMm!: number;

  @ApiProperty()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.1)
  massKg!: number;

  @ApiProperty({ enum: BilletStatus, required: false })
  @IsOptional()
  @IsEnum(BilletStatus)
  status?: BilletStatus;
}
