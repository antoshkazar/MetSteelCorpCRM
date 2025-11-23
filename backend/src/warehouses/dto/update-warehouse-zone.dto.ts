import { PartialType } from '@nestjs/swagger';
import { CreateWarehouseZoneDto } from './create-warehouse-zone.dto';

export class UpdateWarehouseZoneDto extends PartialType(
  CreateWarehouseZoneDto,
) {}
