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
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { ReferenceService } from './reference.service';
import { CreateAlloyTypeDto } from './dto/create-alloy-type.dto';
import { UpdateAlloyTypeDto } from './dto/update-alloy-type.dto';
import { CreateFurnaceTypeDto } from './dto/create-furnace-type.dto';
import { UpdateFurnaceTypeDto } from './dto/update-furnace-type.dto';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { CreateStatusDto } from './dto/create-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { StatusScope } from './entities/status.entity';

@ApiTags('reference')
@Controller('reference')
export class ReferenceController {
  constructor(private readonly referenceService: ReferenceService) {}

  /* Alloy types */
  @Get('alloy-types')
  @ApiOkResponse({ description: 'List of alloy types' })
  getAlloyTypes() {
    return this.referenceService.listAlloyTypes();
  }

  @Get('alloy-types/:id')
  @ApiOkResponse({ description: 'Single alloy type' })
  getAlloyType(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.getAlloyType(id);
  }

  @Post('alloy-types')
  @ApiCreatedResponse({ description: 'Alloy type created' })
  createAlloyType(@Body() dto: CreateAlloyTypeDto) {
    return this.referenceService.createAlloyType(dto);
  }

  @Patch('alloy-types/:id')
  @ApiOkResponse({ description: 'Alloy type updated' })
  updateAlloyType(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateAlloyTypeDto,
  ) {
    return this.referenceService.updateAlloyType(id, dto);
  }

  @Delete('alloy-types/:id')
  removeAlloyType(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.deleteAlloyType(id);
  }

  /* Furnace types */
  @Get('furnace-types')
  @ApiOkResponse({ description: 'List of furnace types' })
  getFurnaceTypes() {
    return this.referenceService.listFurnaceTypes();
  }

  @Get('furnace-types/:id')
  getFurnaceType(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.getFurnaceType(id);
  }

  @Post('furnace-types')
  createFurnaceType(@Body() dto: CreateFurnaceTypeDto) {
    return this.referenceService.createFurnaceType(dto);
  }

  @Patch('furnace-types/:id')
  updateFurnaceType(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateFurnaceTypeDto,
  ) {
    return this.referenceService.updateFurnaceType(id, dto);
  }

  @Delete('furnace-types/:id')
  removeFurnaceType(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.deleteFurnaceType(id);
  }

  /* Machine types */
  @Get('machine-types')
  getMachineTypes() {
    return this.referenceService.listMachineTypes();
  }

  @Get('machine-types/:id')
  getMachineType(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.getMachineType(id);
  }

  @Post('machine-types')
  createMachineType(@Body() dto: CreateMachineTypeDto) {
    return this.referenceService.createMachineType(dto);
  }

  @Patch('machine-types/:id')
  updateMachineType(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateMachineTypeDto,
  ) {
    return this.referenceService.updateMachineType(id, dto);
  }

  @Delete('machine-types/:id')
  removeMachineType(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.deleteMachineType(id);
  }

  /* Statuses */
  @Get('statuses')
  @ApiQuery({ name: 'scope', required: false, enum: StatusScope })
  getStatuses(@Query('scope') scope?: StatusScope) {
    return this.referenceService.listStatuses(scope);
  }

  @Get('statuses/:id')
  getStatus(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.getStatus(id);
  }

  @Post('statuses')
  createStatus(@Body() dto: CreateStatusDto) {
    return this.referenceService.createStatus(dto);
  }

  @Patch('statuses/:id')
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.referenceService.updateStatus(id, dto);
  }

  @Delete('statuses/:id')
  removeStatus(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.referenceService.deleteStatus(id);
  }
}
