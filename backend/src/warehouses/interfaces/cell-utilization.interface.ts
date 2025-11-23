import { ApiProperty } from '@nestjs/swagger';

export class CellUtilizationSummary {
  @ApiProperty()
  cellId!: string;

  @ApiProperty()
  loadUtilization!: number;

  @ApiProperty()
  volumeUtilization!: number;

  @ApiProperty()
  placedBillets!: number;
}
