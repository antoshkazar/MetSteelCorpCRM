import { PartialType } from '@nestjs/swagger';
import { CreateFurnaceDto } from './create-furnace.dto';

export class UpdateFurnaceDto extends PartialType(CreateFurnaceDto) {}
