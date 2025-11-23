import { PartialType } from '@nestjs/swagger';
import { CreateWarehouseCellDto } from './create-warehouse-cell.dto';

export class UpdateWarehouseCellDto extends PartialType(
  CreateWarehouseCellDto,
) {}
