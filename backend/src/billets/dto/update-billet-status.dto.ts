import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { BilletStatus } from '../entities/billet.entity';

export class UpdateBilletStatusDto {
  @ApiProperty({ enum: BilletStatus })
  @IsEnum(BilletStatus)
  status!: BilletStatus;
}
