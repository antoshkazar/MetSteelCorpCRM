import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsUUID,
  Min,
  ValidateNested,
  ArrayNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';

export class GeneratedBilletInputDto {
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
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.1)
  massKg?: number;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number = 1;

  @ApiProperty({ required: false, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  alloyTypeId?: string;
}

export class CompleteSmeltingTaskDto {
  @ApiProperty({ type: [GeneratedBilletInputDto], required: false })
  @IsOptional()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => GeneratedBilletInputDto)
  billets?: GeneratedBilletInputDto[];
}
