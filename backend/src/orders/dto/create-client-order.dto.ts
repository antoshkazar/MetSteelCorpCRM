import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import {
  ClientOrderPaymentStatus,
  ClientOrderStatus,
} from '../entities/client-order.entity';

export class CreateClientOrderDto {
  @ApiProperty({ example: 'Ivan Petrov' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  clientName!: string;

  @ApiProperty({ example: 'SteelWorks LLC', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  clientCompany?: string;

  @ApiProperty({
    example: 'email: sales@example.com, phone: +7 999 123-45-67',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(512)
  contactInfo?: string;

  @ApiProperty({
    example: 'Billets 100x100x1000mm, alloy X22, 50 pcs',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MaxLength(1024)
  requestedProducts?: string;

  @ApiProperty({ format: 'date-time', required: false })
  @IsOptional()
  @IsDateString()
  desiredShipmentDate?: string;

  @ApiProperty({ enum: ClientOrderStatus, required: false })
  @IsOptional()
  @IsEnum(ClientOrderStatus)
  status?: ClientOrderStatus;

  @ApiProperty({
    enum: ClientOrderPaymentStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(ClientOrderPaymentStatus)
  paymentStatus?: ClientOrderPaymentStatus;
}
