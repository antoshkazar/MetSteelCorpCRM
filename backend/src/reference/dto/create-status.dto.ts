import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, Length } from 'class-validator';
import { StatusScope } from '../entities/status.entity';

export class CreateStatusDto {
  @ApiProperty({ enum: StatusScope })
  @IsEnum(StatusScope)
  scope!: StatusScope;

  @ApiProperty({ example: 'PLANNED' })
  @IsString()
  @Length(1, 32)
  code!: string;

  @ApiProperty({ example: 'Planned', description: 'Display name' })
  @IsString()
  @Length(1, 64)
  name!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}
