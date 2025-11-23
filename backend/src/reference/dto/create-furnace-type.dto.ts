import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class CreateFurnaceTypeDto {
  @ApiProperty({ example: 'ARC', description: 'Unique furnace type code' })
  @IsString()
  @Length(1, 32)
  code!: string;

  @ApiProperty({ example: 'Electric Arc Furnace' })
  @IsString()
  @Length(1, 128)
  name!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
