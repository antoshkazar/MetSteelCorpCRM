import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { WarehouseCellStatus } from '../entities/warehouse-cell.entity';

export class CreateWarehouseCellDto {
  @ApiProperty()
  @IsString()
  @MaxLength(64)
  code!: string;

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
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(1)
  maxLoadKg!: number;

  @ApiProperty({ enum: WarehouseCellStatus, required: false })
  @IsOptional()
  @IsEnum(WarehouseCellStatus)
  status?: WarehouseCellStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
