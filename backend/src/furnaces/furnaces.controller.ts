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
import { FurnacesService } from './furnaces.service';
import { CreateFurnaceDto } from './dto/create-furnace.dto';
import { UpdateFurnaceDto } from './dto/update-furnace.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('furnaces')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('furnaces')
export class FurnacesController {
  constructor(private readonly furnacesService: FurnacesService) {}

  @Get()
  list() {
    return this.furnacesService.listFurnaces();
  }

  @Get(':id')
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.furnacesService.getFurnace(id);
  }

  @Post()
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  create(@Body() dto: CreateFurnaceDto) {
    return this.furnacesService.createFurnace(dto);
  }

  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateFurnaceDto,
  ) {
    return this.furnacesService.updateFurnace(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  delete(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.furnacesService.deleteFurnace(id);
  }
}
