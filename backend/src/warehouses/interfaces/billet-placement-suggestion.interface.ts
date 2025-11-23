import { ApiProperty } from '@nestjs/swagger';

export class PlacementCoordinates {
  @ApiProperty()
  xMm!: number;

  @ApiProperty()
  yMm!: number;

  @ApiProperty()
  zMm!: number;
}

export class BilletPlacementSuggestion {
  @ApiProperty()
  billetId!: string;

  @ApiProperty({ enum: ['PLACED', 'SKIPPED'] })
  status!: 'PLACED' | 'SKIPPED';

  @ApiProperty({ required: false })
  cellId?: string;

  @ApiProperty({ required: false })
  position?: PlacementCoordinates;

  @ApiProperty({ required: false })
  reason?: string;
}
