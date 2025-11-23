import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ArrayNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class PlacementSuggestionRequestDto {
  @ApiProperty({ format: 'uuid', required: false })
  @IsOptional()
  @IsUUID()
  zoneId?: string;

  @ApiProperty({ format: 'uuid', required: false })
  @IsOptional()
  @IsUUID()
  warehouseId?: string;

  @ApiProperty({ type: [String], description: 'Billet IDs to place' })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID(undefined, { each: true })
  billetIds!: string[];
}
