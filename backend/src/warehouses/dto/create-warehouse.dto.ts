import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { WarehouseType } from '../entities/warehouse.entity';

export class CreateWarehouseDto {
  @ApiProperty()
  @IsString()
  @MaxLength(128)
  name!: string;

  @ApiProperty({ enum: WarehouseType })
  @IsEnum(WarehouseType)
  type!: WarehouseType;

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

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
