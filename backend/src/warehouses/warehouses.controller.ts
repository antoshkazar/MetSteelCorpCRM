import {
  BadRequestException,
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
import { WarehousesService } from './warehouses.service';
import { CreateWarehouseDto } from './dto/create-warehouse.dto';
import { UpdateWarehouseDto } from './dto/update-warehouse.dto';
import { CreateWarehouseZoneDto } from './dto/create-warehouse-zone.dto';
import { UpdateWarehouseZoneDto } from './dto/update-warehouse-zone.dto';
import { CreateWarehouseCellDto } from './dto/create-warehouse-cell.dto';
import { UpdateWarehouseCellDto } from './dto/update-warehouse-cell.dto';
import { MoveBilletToZoneDto, PlaceBilletDto } from './dto/place-billet.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { AuthUser } from './warehouses.service';
import { PlacementSuggestionRequestDto } from './dto/placement-suggestion-request.dto';
import { PlacementSuggestionResponseDto } from './dto/placement-suggestion-response.dto';
import { ApplyPlacementDto } from './dto/apply-placement.dto';
import { ApplyPlacementResponseDto } from './dto/apply-placement-response.dto';

@ApiTags('warehouses')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('warehouses')
export class WarehousesController {
  constructor(private readonly warehousesService: WarehousesService) {}

  @Get()
  list() {
    return this.warehousesService.listWarehouses();
  }

  @Post('placement-suggestion')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.WAREHOUSE_WORKER,
  )
  getPlacementSuggestion(
    @Body() dto: PlacementSuggestionRequestDto,
  ): Promise<PlacementSuggestionResponseDto> {
    return this.warehousesService.suggestPlacement(dto);
  }

  @Post('apply-placement')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.WAREHOUSE_WORKER,
  )
  applyPlacement(
    @Body() dto: ApplyPlacementDto,
    @Req() req: Request,
  ): Promise<ApplyPlacementResponseDto> {
    return this.warehousesService.applyPlacement(dto, this.mapUser(req));
  }

  @Get(':id')
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.warehousesService.getWarehouse(id);
  }

  @Post()
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  create(@Body() dto: CreateWarehouseDto) {
    return this.warehousesService.createWarehouse(dto);
  }

  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateWarehouseDto,
  ) {
    return this.warehousesService.updateWarehouse(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  delete(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.warehousesService.deleteWarehouse(id);
  }

  @Get(':warehouseId/zones')
  listZones(@Param('warehouseId', new ParseUUIDPipe()) warehouseId: string) {
    return this.warehousesService.listZones(warehouseId);
  }

  @Post(':warehouseId/zones')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  createZone(
    @Param('warehouseId', new ParseUUIDPipe()) warehouseId: string,
    @Body() dto: CreateWarehouseZoneDto,
  ) {
    return this.warehousesService.createZone(warehouseId, dto);
  }

  @Get('zones/:zoneId/contents')
  getZoneContents(@Param('zoneId', new ParseUUIDPipe()) zoneId: string) {
    return this.warehousesService.listZoneContents(zoneId);
  }

  @Get('zones/:zoneId')
  getZone(@Param('zoneId', new ParseUUIDPipe()) zoneId: string) {
    return this.warehousesService.getZone(zoneId);
  }

  @Patch('zones/:zoneId')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  updateZone(
    @Param('zoneId', new ParseUUIDPipe()) zoneId: string,
    @Body() dto: UpdateWarehouseZoneDto,
  ) {
    return this.warehousesService.updateZone(zoneId, dto);
  }

  @Delete('zones/:zoneId')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  deleteZone(@Param('zoneId', new ParseUUIDPipe()) zoneId: string) {
    return this.warehousesService.deleteZone(zoneId);
  }

  @Post('zones/:zoneId/cells')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  createCell(
    @Param('zoneId', new ParseUUIDPipe()) zoneId: string,
    @Body() dto: CreateWarehouseCellDto,
  ) {
    return this.warehousesService.createCell(zoneId, dto);
  }

  @Get('cells/:cellId/contents')
  getCellContents(@Param('cellId', new ParseUUIDPipe()) cellId: string) {
    return this.warehousesService.listCellContents(cellId);
  }

  @Get('cells/:cellId')
  getCell(@Param('cellId', new ParseUUIDPipe()) cellId: string) {
    return this.warehousesService.getCell(cellId);
  }

  @Patch('cells/:cellId')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  updateCell(
    @Param('cellId', new ParseUUIDPipe()) cellId: string,
    @Body() dto: UpdateWarehouseCellDto,
  ) {
    return this.warehousesService.updateCell(cellId, dto);
  }

  @Delete('cells/:cellId')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  deleteCell(@Param('cellId', new ParseUUIDPipe()) cellId: string) {
    return this.warehousesService.deleteCell(cellId);
  }

  @Patch('cells/:cellId/place-billet')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.WAREHOUSE_WORKER,
  )
  placeBillet(
    @Param('cellId', new ParseUUIDPipe()) cellId: string,
    @Body() dto: PlaceBilletDto,
    @Req() req: Request,
  ) {
    return this.warehousesService.placeBilletInCell(
      cellId,
      dto,
      this.mapUser(req),
    );
  }

  @Patch('zones/:zoneId/move-billet')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.WAREHOUSE_WORKER,
  )
  moveBilletToZone(
    @Param('zoneId', new ParseUUIDPipe()) zoneId: string,
    @Body() dto: MoveBilletToZoneDto,
    @Req() req: Request,
  ) {
    return this.warehousesService.moveBilletToZone(
      zoneId,
      dto,
      this.mapUser(req),
    );
  }

  @Get('billets/:billetId/history')
  getBilletHistory(@Param('billetId', new ParseUUIDPipe()) billetId: string) {
    return this.warehousesService.getPlacementHistory(billetId);
  }

  private mapUser(req: Request): AuthUser {
    const user = (req as Request & { user?: { userId?: string } }).user;
    if (!user?.userId) {
      throw new BadRequestException('Authenticated user required');
    }
    return { userId: user.userId };
  }
}
