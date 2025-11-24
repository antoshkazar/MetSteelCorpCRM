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
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import {
  SmeltingTasksService,
  AuthenticatedUser,
} from './smelting-tasks.service';
import { CreateSmeltingTaskDto } from './dto/create-smelting-task.dto';
import { UpdateSmeltingTaskDto } from './dto/update-smelting-task.dto';
import { CompleteSmeltingTaskDto } from './dto/generate-billets.dto';
import { SuggestSmeltingSlotDto } from './dto/suggest-smelting-slot.dto';
import { FilterSmeltingTasksDto } from './dto/filter-smelting-tasks.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('smelting-tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('smelting-tasks')
export class SmeltingTasksController {
  constructor(private readonly smeltingTasksService: SmeltingTasksService) {}

  @Get()
  list(@Query() filters: FilterSmeltingTasksDto) {
    return this.smeltingTasksService.listTasks(filters);
  }

  @Post('schedule/suggest')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.LOGISTICIAN,
    UserRole.ADMIN,
  )
  suggestSlot(@Body() dto: SuggestSmeltingSlotDto) {
    return this.smeltingTasksService.suggestSlot(dto);
  }

  @Get('conflicts')
  @ApiQuery({ name: 'furnaceId', required: true, type: String })
  @ApiQuery({
    name: 'from',
    required: true,
    type: String,
    description: 'ISO date',
  })
  @ApiQuery({
    name: 'to',
    required: true,
    type: String,
    description: 'ISO date',
  })
  @Roles(UserRole.OWNER, UserRole.SHIFT_MANAGER, UserRole.ADMIN)
  getConflicts(
    @Query('furnaceId', new ParseUUIDPipe()) furnaceId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.smeltingTasksService.findConflicts(
      furnaceId,
      new Date(from),
      new Date(to),
    );
  }

  @Get(':id')
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.smeltingTasksService.getTask(id);
  }

  @Post()
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.LOGISTICIAN,
    UserRole.ADMIN,
  )
  create(@Body() dto: CreateSmeltingTaskDto) {
    return this.smeltingTasksService.createTask(dto);
  }

  @Patch(':id')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.LOGISTICIAN,
    UserRole.ADMIN,
  )
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateSmeltingTaskDto,
  ) {
    return this.smeltingTasksService.updateTask(id, dto);
  }

  @Delete(':id')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.LOGISTICIAN,
    UserRole.ADMIN,
  )
  delete(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.smeltingTasksService.deleteTask(id);
  }

  @Post(':id/start')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.FURNACE_OPERATOR,
  )
  start(@Param('id', new ParseUUIDPipe()) id: string, @Req() req: Request) {
    return this.smeltingTasksService.startTask(
      id,
      (req as Request & { user?: AuthenticatedUser }).user!,
    );
  }

  @Post(':id/complete')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.FURNACE_OPERATOR,
  )
  complete(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Req() req: Request,
    @Body() body: CompleteSmeltingTaskDto,
  ) {
    return this.smeltingTasksService.completeTask(
      id,
      (req as Request & { user?: AuthenticatedUser }).user!,
      body,
    );
  }

  @Post(':id/cancel')
  @Roles(
    UserRole.OWNER,
    UserRole.SHIFT_MANAGER,
    UserRole.ADMIN,
    UserRole.FURNACE_OPERATOR,
  )
  cancel(@Param('id', new ParseUUIDPipe()) id: string, @Req() req: Request) {
    return this.smeltingTasksService.cancelTask(
      id,
      (req as Request & { user?: AuthenticatedUser }).user!,
    );
  }
}
