import { PartialType } from '@nestjs/swagger';
import { CreateClientOrderDto } from './create-client-order.dto';

export class UpdateClientOrderDto extends PartialType(CreateClientOrderDto) {}
