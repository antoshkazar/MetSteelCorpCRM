import { ApiProperty } from '@nestjs/swagger';
import { BilletEntity } from '../../billets/entities/billet.entity';

export class SkippedPlacementDto {
  @ApiProperty({ format: 'uuid' })
  billetId!: string;

  @ApiProperty()
  reason!: string;
}

export class ApplyPlacementResponseDto {
  @ApiProperty({ type: [BilletEntity] })
  placed!: BilletEntity[];

  @ApiProperty({ type: [SkippedPlacementDto] })
  skipped!: SkippedPlacementDto[];
}

