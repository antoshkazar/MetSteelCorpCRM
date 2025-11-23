import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  MachineOwnershipType,
  MachineStatus,
} from '../entities/machine.entity';

export class CreateMachineDto {
  @ApiProperty({ example: 'MEGA_TRUCK_25T' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  machineType!: string;

  @ApiProperty({ example: 'A123BC-77' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  registrationNumber!: string;

  @ApiProperty({ example: 12000, description: 'Body length in millimeters' })
  @IsInt()
  @Min(1000)
  bodyLengthMm!: number;

  @ApiProperty({ example: 2500, description: 'Body width in millimeters' })
  @IsInt()
  @Min(1000)
  bodyWidthMm!: number;

  @ApiProperty({ example: 2600, description: 'Body height in millimeters' })
  @IsInt()
  @Min(1000)
  bodyHeightMm!: number;

  @ApiProperty({ example: 24000, description: 'Load capacity in kilograms' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(100)
  loadCapacityKg!: number;

  @ApiProperty({
    enum: MachineOwnershipType,
    default: MachineOwnershipType.OWNED,
  })
  @IsOptional()
  @IsEnum(MachineOwnershipType)
  ownershipType?: MachineOwnershipType;

  @ApiProperty({ enum: MachineStatus, default: MachineStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(MachineStatus)
  status?: MachineStatus;
}
