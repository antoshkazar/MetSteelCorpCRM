import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsUUID,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class PlacementAssignmentDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  billetId!: string;

  @ApiProperty({ format: 'uuid' })
  @IsUUID()
  cellId!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @Min(0)
  @Max(1_000_000)
  positionXmm?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Min(0)
  @Max(1_000_000)
  positionYmm?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @Min(0)
  @Max(1_000_000)
  positionZmm?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  comment?: string;
}

export class ApplyPlacementDto {
  @ApiProperty({ type: [PlacementAssignmentDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PlacementAssignmentDto)
  assignments!: PlacementAssignmentDto[];
}
