import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class PlaceBilletDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  billetId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  positionXmm?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  positionYmm?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  positionZmm?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  comment?: string;
}

export class MoveBilletToZoneDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  billetId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  comment?: string;
}
