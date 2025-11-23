import { PartialType } from '@nestjs/swagger';
import { CreateSmeltingTaskDto } from './create-smelting-task.dto';

export class UpdateSmeltingTaskDto extends PartialType(CreateSmeltingTaskDto) {}
