import { PartialType } from '@nestjs/swagger';
import { CreateAlloyTypeDto } from './create-alloy-type.dto';

export class UpdateAlloyTypeDto extends PartialType(CreateAlloyTypeDto) {}
