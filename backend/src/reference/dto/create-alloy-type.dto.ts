import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Length } from 'class-validator';

export class CreateAlloyTypeDto {
  @ApiProperty({ example: 'A500', description: 'Unique alloy code' })
  @IsString()
  @Length(1, 32)
  code!: string;

  @ApiProperty({ example: 'Steel A500', description: 'Human readable name' })
  @IsString()
  @Length(1, 128)
  name!: string;

  @ApiProperty({
    example: 7800,
    required: false,
    description: 'Density in kg/m3',
  })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  densityKgM3?: number;

  @ApiProperty({ required: false, description: 'Additional notes' })
  @IsOptional()
  @IsString()
  notes?: string;
}
