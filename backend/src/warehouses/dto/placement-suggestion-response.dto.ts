import { ApiProperty } from '@nestjs/swagger';
import { BilletPlacementSuggestion } from '../interfaces/billet-placement-suggestion.interface';
import { CellUtilizationSummary } from '../interfaces/cell-utilization.interface';

export class PlacementSuggestionResponseDto {
  @ApiProperty({ type: [BilletPlacementSuggestion] })
  suggestions!: BilletPlacementSuggestion[];

  @ApiProperty({ type: [CellUtilizationSummary] })
  cellUtilization!: CellUtilizationSummary[];
}
