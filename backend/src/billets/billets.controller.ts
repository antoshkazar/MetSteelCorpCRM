import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BilletsService } from './billets.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { CreateBilletDto } from './dto/create-billet.dto';
import { UpdateBilletDto } from './dto/update-billet.dto';
import { ListBilletDto } from './dto/list-billet.dto';
import { UpdateBilletStatusDto } from './dto/update-billet-status.dto';

@ApiTags('billets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('billets')
export class BilletsController {
  constructor(private readonly billetsService: BilletsService) {}

  @Get()
  list(@Query() filter: ListBilletDto) {
    return this.billetsService.list(filter);
  }

  @Get(':id')
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.billetsService.getById(id);
  }

  @Post()
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  create(@Body() dto: CreateBilletDto) {
    return this.billetsService.create(dto);
  }

  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateBilletDto,
  ) {
    return this.billetsService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.billetsService.delete(id);
  }

  @Patch(':id/status')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.WAREHOUSE_WORKER,
    UserRole.LOGISTICIAN,
  )
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateBilletStatusDto,
  ) {
    return this.billetsService.updateStatus(id, dto);
  }
}
