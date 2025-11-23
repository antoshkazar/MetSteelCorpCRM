import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class CreateMachineTypeDto {
  @ApiProperty({ example: 'TRUCK_SMALL' })
  @IsString()
  @Length(1, 32)
  code!: string;

  @ApiProperty({ example: 'Small Flatbed Truck' })
  @IsString()
  @Length(1, 128)
  name!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
