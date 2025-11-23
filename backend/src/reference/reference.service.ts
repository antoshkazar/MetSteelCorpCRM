import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { AlloyTypeEntity } from './entities/alloy-type.entity';
import { FurnaceTypeEntity } from './entities/furnace-type.entity';
import { MachineTypeEntity } from './entities/machine-type.entity';
import { StatusEntity, StatusScope } from './entities/status.entity';
import { CreateAlloyTypeDto } from './dto/create-alloy-type.dto';
import { UpdateAlloyTypeDto } from './dto/update-alloy-type.dto';
import { CreateFurnaceTypeDto } from './dto/create-furnace-type.dto';
import { UpdateFurnaceTypeDto } from './dto/update-furnace-type.dto';
import { CreateMachineTypeDto } from './dto/create-machine-type.dto';
import { UpdateMachineTypeDto } from './dto/update-machine-type.dto';
import { CreateStatusDto } from './dto/create-status.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class ReferenceService {
  constructor(
    @InjectRepository(AlloyTypeEntity)
    private readonly alloyRepo: Repository<AlloyTypeEntity>,
    @InjectRepository(FurnaceTypeEntity)
    private readonly furnaceRepo: Repository<FurnaceTypeEntity>,
    @InjectRepository(MachineTypeEntity)
    private readonly machineRepo: Repository<MachineTypeEntity>,
    @InjectRepository(StatusEntity)
    private readonly statusRepo: Repository<StatusEntity>,
  ) {}

  /* Alloy types */
  listAlloyTypes(): Promise<AlloyTypeEntity[]> {
    return this.alloyRepo.find({ order: { code: 'ASC' } });
  }

  async getAlloyType(id: string): Promise<AlloyTypeEntity> {
    return this.findOrFail(this.alloyRepo, id, 'Alloy type');
  }

  async createAlloyType(dto: CreateAlloyTypeDto): Promise<AlloyTypeEntity> {
    const code = this.normalizeCode(dto.code);
    await this.ensureAlloyCodeUnique(code);
    const entity = this.alloyRepo.create({
      code,
      name: dto.name.trim(),
      densityKgM3: dto.densityKgM3,
      notes: dto.notes,
    });
    return this.alloyRepo.save(entity);
  }

  async updateAlloyType(
    id: string,
    dto: UpdateAlloyTypeDto,
  ): Promise<AlloyTypeEntity> {
    const entity = await this.getAlloyType(id);
    if (dto.code) {
      const code = this.normalizeCode(dto.code);
      await this.ensureAlloyCodeUnique(code, id);
      entity.code = code;
    }
    if (dto.name) entity.name = dto.name.trim();
    if (dto.densityKgM3 !== undefined) entity.densityKgM3 = dto.densityKgM3;
    if (dto.notes !== undefined) entity.notes = dto.notes;
    return this.alloyRepo.save(entity);
  }

  async deleteAlloyType(id: string): Promise<void> {
    const result = await this.alloyRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Alloy type not found');
    }
  }

  async upsertAlloyType(dto: CreateAlloyTypeDto): Promise<AlloyTypeEntity> {
    const code = this.normalizeCode(dto.code);
    let entity = await this.alloyRepo.findOne({ where: { code } });
    if (!entity) {
      entity = this.alloyRepo.create({ code });
    }
    entity.name = dto.name.trim();
    entity.densityKgM3 = dto.densityKgM3;
    entity.notes = dto.notes;
    return this.alloyRepo.save(entity);
  }

  /* Furnace types */
  listFurnaceTypes(): Promise<FurnaceTypeEntity[]> {
    return this.furnaceRepo.find({ order: { code: 'ASC' } });
  }

  async getFurnaceType(id: string): Promise<FurnaceTypeEntity> {
    return this.findOrFail(this.furnaceRepo, id, 'Furnace type');
  }

  async createFurnaceType(
    dto: CreateFurnaceTypeDto,
  ): Promise<FurnaceTypeEntity> {
    const code = this.normalizeCode(dto.code);
    await this.ensureFurnaceCodeUnique(code);
    const entity = this.furnaceRepo.create({
      code,
      name: dto.name.trim(),
      description: dto.description,
    });
    return this.furnaceRepo.save(entity);
  }

  async updateFurnaceType(
    id: string,
    dto: UpdateFurnaceTypeDto,
  ): Promise<FurnaceTypeEntity> {
    const entity = await this.getFurnaceType(id);
    if (dto.code) {
      const code = this.normalizeCode(dto.code);
      await this.ensureFurnaceCodeUnique(code, id);
      entity.code = code;
    }
    if (dto.name) entity.name = dto.name.trim();
    if (dto.description !== undefined) entity.description = dto.description;
    return this.furnaceRepo.save(entity);
  }

  async deleteFurnaceType(id: string): Promise<void> {
    const result = await this.furnaceRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Furnace type not found');
    }
  }

  async upsertFurnaceType(
    dto: CreateFurnaceTypeDto,
  ): Promise<FurnaceTypeEntity> {
    const code = this.normalizeCode(dto.code);
    let entity = await this.furnaceRepo.findOne({ where: { code } });
    if (!entity) {
      entity = this.furnaceRepo.create({ code });
    }
    entity.name = dto.name.trim();
    entity.description = dto.description;
    return this.furnaceRepo.save(entity);
  }

  /* Machine types */
  listMachineTypes(): Promise<MachineTypeEntity[]> {
    return this.machineRepo.find({ order: { code: 'ASC' } });
  }

  async getMachineType(id: string): Promise<MachineTypeEntity> {
    return this.findOrFail(this.machineRepo, id, 'Machine type');
  }

  async createMachineType(
    dto: CreateMachineTypeDto,
  ): Promise<MachineTypeEntity> {
    const code = this.normalizeCode(dto.code);
    await this.ensureMachineCodeUnique(code);
    const entity = this.machineRepo.create({
      code,
      name: dto.name.trim(),
      description: dto.description,
    });
    return this.machineRepo.save(entity);
  }

  async updateMachineType(
    id: string,
    dto: UpdateMachineTypeDto,
  ): Promise<MachineTypeEntity> {
    const entity = await this.getMachineType(id);
    if (dto.code) {
      const code = this.normalizeCode(dto.code);
      await this.ensureMachineCodeUnique(code, id);
      entity.code = code;
    }
    if (dto.name) entity.name = dto.name.trim();
    if (dto.description !== undefined) entity.description = dto.description;
    return this.machineRepo.save(entity);
  }

  async deleteMachineType(id: string): Promise<void> {
    const result = await this.machineRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Machine type not found');
    }
  }

  async upsertMachineType(
    dto: CreateMachineTypeDto,
  ): Promise<MachineTypeEntity> {
    const code = this.normalizeCode(dto.code);
    let entity = await this.machineRepo.findOne({ where: { code } });
    if (!entity) {
      entity = this.machineRepo.create({ code });
    }
    entity.name = dto.name.trim();
    entity.description = dto.description;
    return this.machineRepo.save(entity);
  }

  /* Statuses */
  listStatuses(scope?: StatusScope): Promise<StatusEntity[]> {
    const where = scope ? { scope } : {};
    return this.statusRepo.find({
      where,
      order: { scope: 'ASC', code: 'ASC' },
    });
  }

  async getStatus(id: string): Promise<StatusEntity> {
    return this.findOrFail(this.statusRepo, id, 'Status');
  }

  async createStatus(dto: CreateStatusDto): Promise<StatusEntity> {
    const code = this.normalizeCode(dto.code);
    await this.ensureStatusCodeUnique(dto.scope, code);
    const entity = this.statusRepo.create({
      scope: dto.scope,
      code,
      name: dto.name.trim(),
      description: dto.description,
    });
    return this.statusRepo.save(entity);
  }

  async updateStatus(id: string, dto: UpdateStatusDto): Promise<StatusEntity> {
    const entity = await this.getStatus(id);
    const targetScope = dto.scope ?? entity.scope;
    const targetCode = dto.code ? this.normalizeCode(dto.code) : entity.code;

    if (dto.scope || dto.code) {
      await this.ensureStatusCodeUnique(targetScope, targetCode, id);
    }

    entity.scope = targetScope;
    entity.code = targetCode;
    if (dto.name) entity.name = dto.name.trim();
    if (dto.description !== undefined) entity.description = dto.description;
    return this.statusRepo.save(entity);
  }

  async deleteStatus(id: string): Promise<void> {
    const result = await this.statusRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Status not found');
    }
  }

  async upsertStatus(dto: CreateStatusDto): Promise<StatusEntity> {
    const code = this.normalizeCode(dto.code);
    let entity = await this.statusRepo.findOne({
      where: { scope: dto.scope, code },
    });
    if (!entity) {
      entity = this.statusRepo.create({ scope: dto.scope, code });
    }
    entity.name = dto.name.trim();
    entity.description = dto.description;
    return this.statusRepo.save(entity);
  }

  /* Helpers */
  private normalizeCode(value: string): string {
    return value.trim().toUpperCase();
  }

  private async ensureAlloyCodeUnique(code: string, id?: string) {
    await this.ensureCodeUnique(this.alloyRepo, code, 'Alloy type code', id);
  }

  private async ensureFurnaceCodeUnique(code: string, id?: string) {
    await this.ensureCodeUnique(
      this.furnaceRepo,
      code,
      'Furnace type code',
      id,
    );
  }

  private async ensureMachineCodeUnique(code: string, id?: string) {
    await this.ensureCodeUnique(
      this.machineRepo,
      code,
      'Machine type code',
      id,
    );
  }

  private async ensureStatusCodeUnique(
    scope: StatusScope,
    code: string,
    id?: string,
  ) {
    const existing = await this.statusRepo.findOne({
      where: { scope, code },
    });
    if (existing && existing.id !== id) {
      throw new ConflictException(
        `Status code ${code} already exists for ${scope}`,
      );
    }
  }

  private async ensureCodeUnique<T extends { id: string; code: string }>(
    repo: Repository<T>,
    code: string,
    resourceName: string,
    id?: string,
  ) {
    const existing = await repo.findOne({
      where: { code } as FindOptionsWhere<T>,
    });
    if (existing && existing.id !== id) {
      throw new ConflictException(`${resourceName} ${code} already exists`);
    }
  }

  private async findOrFail<T extends { id: string }>(
    repo: Repository<T>,
    id: string,
    resourceName: string,
  ): Promise<T> {
    const entity = await repo.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
    if (!entity) {
      throw new NotFoundException(`${resourceName} not found`);
    }
    return entity;
  }
}
