import { PartialType } from '@nestjs/swagger';
import { CreateFurnaceTypeDto } from './create-furnace-type.dto';

export class UpdateFurnaceTypeDto extends PartialType(CreateFurnaceTypeDto) {}
