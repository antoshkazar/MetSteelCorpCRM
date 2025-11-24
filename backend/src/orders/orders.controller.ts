import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateClientOrderDto } from './dto/create-client-order.dto';
import { UpdateClientOrderDto } from './dto/update-client-order.dto';
import { AssignOrderBilletsDto } from './dto/assign-order-billets.dto';
import { AttachOrderTripsDto } from './dto/attach-order-trips.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

const ORDER_ROLES = [
  UserRole.OWNER,
  UserRole.SHIFT_MANAGER,
  UserRole.LOGISTICIAN,
  UserRole.ADMIN,
] as const;

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Get()
  @Roles(...ORDER_ROLES)
  list() {
    return this.ordersService.listOrders();
  }

  @Get(':id')
  @Roles(...ORDER_ROLES)
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.ordersService.getOrder(id);
  }

  @Post()
  @Roles(...ORDER_ROLES)
  create(@Body() dto: CreateClientOrderDto) {
    return this.ordersService.createOrder(dto);
  }

  @Patch(':id')
  @Roles(...ORDER_ROLES)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateClientOrderDto,
  ) {
    return this.ordersService.updateOrder(id, dto);
  }

  @Delete(':id')
  @Roles(...ORDER_ROLES)
  delete(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.ordersService.deleteOrder(id);
  }

  @Post(':id/billets')
  @Roles(...ORDER_ROLES)
  assignBillets(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: AssignOrderBilletsDto,
  ) {
    return this.ordersService.assignBillets(id, dto);
  }

  @Post(':id/trips')
  @Roles(...ORDER_ROLES)
  attachTrips(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: AttachOrderTripsDto,
  ) {
    return this.ordersService.attachTrips(id, dto);
  }

  @Delete(':orderId/billets/:billetId')
  @Roles(...ORDER_ROLES)
  removeBillet(
    @Param('orderId', new ParseUUIDPipe()) orderId: string,
    @Param('billetId', new ParseUUIDPipe()) billetId: string,
  ) {
    return this.ordersService.removeBillet(orderId, billetId);
  }

  @Delete(':orderId/trips/:tripId')
  @Roles(...ORDER_ROLES)
  detachTrip(
    @Param('orderId', new ParseUUIDPipe()) orderId: string,
    @Param('tripId', new ParseUUIDPipe()) tripId: string,
  ) {
    return this.ordersService.detachTrip(orderId, tripId);
  }

  @Get(':id/details')
  @Roles(...ORDER_ROLES)
  getDetails(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.ordersService.getOrderDetails(id);
  }
}
