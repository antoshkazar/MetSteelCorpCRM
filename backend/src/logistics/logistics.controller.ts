import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { LogisticsService, AuthUser } from './logistics.service';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { AssignTripBilletDto } from './dto/assign-trip-billet.dto';
import {
  LoadingSuggestionRequestDto,
  LoadingSuggestionResponseDto,
} from './dto/loading-suggestion.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

const LOGISTICS_ROLES = [
  UserRole.OWNER,
  UserRole.SHIFT_MANAGER,
  UserRole.LOGISTICIAN,
  UserRole.ADMIN,
] as const;

@ApiTags('logistics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('logistics')
export class LogisticsController {
  constructor(private readonly logisticsService: LogisticsService) {}

  @Get('machines')
  @Roles(...LOGISTICS_ROLES)
  listMachines() {
    return this.logisticsService.listMachines();
  }

  @Get('machines/:id')
  @Roles(...LOGISTICS_ROLES)
  getMachine(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.logisticsService.getMachine(id);
  }

  @Post('machines')
  @Roles(...LOGISTICS_ROLES)
  createMachine(@Body() dto: CreateMachineDto) {
    return this.logisticsService.createMachine(dto);
  }

  @Patch('machines/:id')
  @Roles(...LOGISTICS_ROLES)
  updateMachine(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateMachineDto,
  ) {
    return this.logisticsService.updateMachine(id, dto);
  }

  @Delete('machines/:id')
  @Roles(...LOGISTICS_ROLES)
  deleteMachine(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.logisticsService.deleteMachine(id);
  }

  @Get('trips')
  @Roles(...LOGISTICS_ROLES)
  listTrips() {
    return this.logisticsService.listTrips();
  }

  @Get('trips/:id')
  @Roles(...LOGISTICS_ROLES)
  getTrip(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.logisticsService.getTrip(id);
  }

  @Post('trips')
  @Roles(...LOGISTICS_ROLES)
  createTrip(@Body() dto: CreateTripDto) {
    return this.logisticsService.createTrip(dto);
  }

  @Patch('trips/:id')
  @Roles(...LOGISTICS_ROLES)
  updateTrip(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateTripDto,
    @Req() req: Request,
  ) {
    console.log(`[CONTROLLER] PATCH /trips/${id} with body:`, dto);
    return this.logisticsService.updateTrip(id, dto, this.mapUser(req));
  }

  @Delete('trips/:id')
  @Roles(...LOGISTICS_ROLES)
  deleteTrip(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.logisticsService.deleteTrip(id);
  }

  @Post('trips/:tripId/billets')
  @Roles(...LOGISTICS_ROLES)
  assignBillet(
    @Param('tripId', new ParseUUIDPipe()) tripId: string,
    @Body() dto: AssignTripBilletDto,
    @Req() req: Request,
  ) {
    return this.logisticsService.assignBilletToTrip(
      tripId,
      dto,
      this.mapUser(req),
    );
  }

  @Delete('trips/:tripId/billets/:billetId')
  @Roles(...LOGISTICS_ROLES)
  removeBillet(
    @Param('tripId', new ParseUUIDPipe()) tripId: string,
    @Param('billetId', new ParseUUIDPipe()) billetId: string,
    @Req() req: Request,
  ) {
    return this.logisticsService.removeBilletFromTrip(
      tripId,
      billetId,
      this.mapUser(req),
    );
  }

  @Post('loading-suggestion')
  @Roles(...LOGISTICS_ROLES)
  getLoadingSuggestion(
    @Body() dto: LoadingSuggestionRequestDto,
  ): Promise<LoadingSuggestionResponseDto> {
    return this.logisticsService.getLoadingSuggestion(dto);
  }

  private mapUser(req: Request): AuthUser | undefined {
    const user = (req as Request & { user?: { userId?: string } }).user;
    if (user?.userId) {
      return { userId: user.userId };
    }
    return undefined;
  }
}
