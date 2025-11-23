import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { FurnaceEntity, FurnaceStatus } from './entities/furnace.entity';
import { FurnaceTypeEntity } from '../reference/entities/furnace-type.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';
import { CreateFurnaceDto } from './dto/create-furnace.dto';
import { UpdateFurnaceDto } from './dto/update-furnace.dto';

@Injectable()
export class FurnacesService {
  constructor(
    @InjectRepository(FurnaceEntity)
    private readonly furnaceRepo: Repository<FurnaceEntity>,
    @InjectRepository(FurnaceTypeEntity)
    private readonly furnaceTypeRepo: Repository<FurnaceTypeEntity>,
    @InjectRepository(AlloyTypeEntity)
    private readonly alloyRepo: Repository<AlloyTypeEntity>,
  ) {}

  listFurnaces(): Promise<FurnaceEntity[]> {
    return this.furnaceRepo.find({ order: { name: 'ASC' } });
  }

  async getFurnace(id: string): Promise<FurnaceEntity> {
    const furnace = await this.furnaceRepo.findOne({ where: { id } });
    if (!furnace) {
      throw new NotFoundException('Furnace not found');
    }
    return furnace;
  }

  async createFurnace(dto: CreateFurnaceDto): Promise<FurnaceEntity> {
    const furnaceType = await this.findFurnaceType(dto.furnaceTypeId);
    const supportedAlloys = await this.resolveAlloys(dto.supportedAlloyTypeIds);
    const entity = this.furnaceRepo.create({
      name: dto.name.trim(),
      furnaceType,
      supportedAlloyTypes: supportedAlloys,
      maxVolumeM3: dto.maxVolumeM3,
      maxMassKg: dto.maxMassKg,
      typicalSmeltingTimeMinutes: dto.typicalSmeltingTimeMinutes,
      status: dto.status ?? FurnaceStatus.IN_SERVICE,
    });
    return this.furnaceRepo.save(entity);
  }

  async updateFurnace(
    id: string,
    dto: UpdateFurnaceDto,
  ): Promise<FurnaceEntity> {
    const furnace = await this.getFurnace(id);

    if (dto.name) furnace.name = dto.name.trim();

    if (dto.furnaceTypeId) {
      furnace.furnaceType = await this.findFurnaceType(dto.furnaceTypeId);
    }

    if (dto.supportedAlloyTypeIds) {
      furnace.supportedAlloyTypes = await this.resolveAlloys(
        dto.supportedAlloyTypeIds,
      );
    }

    if (dto.maxVolumeM3 !== undefined) {
      furnace.maxVolumeM3 = dto.maxVolumeM3;
    }
    if (dto.maxMassKg !== undefined) furnace.maxMassKg = dto.maxMassKg;
    if (dto.typicalSmeltingTimeMinutes !== undefined) {
      furnace.typicalSmeltingTimeMinutes = dto.typicalSmeltingTimeMinutes;
    }
    if (dto.status) furnace.status = dto.status;

    return this.furnaceRepo.save(furnace);
  }

  async deleteFurnace(id: string): Promise<void> {
    const result = await this.furnaceRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Furnace not found');
    }
  }

  private async findFurnaceType(id: string): Promise<FurnaceTypeEntity> {
    const furnaceType = await this.furnaceTypeRepo.findOne({ where: { id } });
    if (!furnaceType) {
      throw new NotFoundException('Furnace type not found');
    }
    return furnaceType;
  }

  private async resolveAlloys(ids: string[]): Promise<AlloyTypeEntity[]> {
    const uniqueIds = Array.from(new Set(ids));
    const alloys = await this.alloyRepo.find({
      where: { id: In(uniqueIds) },
    });
    if (alloys.length !== uniqueIds.length) {
      throw new BadRequestException('One or more alloy types do not exist');
    }
    return alloys;
  }
}
