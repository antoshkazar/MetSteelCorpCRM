import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { BilletEntity, BilletStatus } from './entities/billet.entity';
import { CreateBilletDto } from './dto/create-billet.dto';
import { UpdateBilletDto } from './dto/update-billet.dto';
import { ListBilletDto } from './dto/list-billet.dto';
import { UpdateBilletStatusDto } from './dto/update-billet-status.dto';
import { SmeltingTaskEntity } from '../smelting-tasks/entities/smelting-task.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';
import { GeneratedBilletInputDto } from '../smelting-tasks/dto/generate-billets.dto';

const STATUS_FLOW: Record<BilletStatus, BilletStatus | null> = {
  [BilletStatus.COOLING]: BilletStatus.ON_WAREHOUSE,
  [BilletStatus.ON_WAREHOUSE]: BilletStatus.LOADING,
  [BilletStatus.LOADING]: BilletStatus.SHIPPED,
  [BilletStatus.SHIPPED]: null,
};

@Injectable()
export class BilletsService {
  constructor(
    @InjectRepository(BilletEntity)
    private readonly billetsRepo: Repository<BilletEntity>,
    @InjectRepository(SmeltingTaskEntity)
    private readonly tasksRepo: Repository<SmeltingTaskEntity>,
    @InjectRepository(AlloyTypeEntity)
    private readonly alloyRepo: Repository<AlloyTypeEntity>,
  ) {}

  list(filter: ListBilletDto): Promise<BilletEntity[]> {
    const qb = this.billetsRepo
      .createQueryBuilder('billet')
      .leftJoinAndSelect('billet.smeltingTask', 'task')
      .leftJoinAndSelect('billet.alloyType', 'alloy');

    if (filter.status)
      qb.andWhere('billet.status = :status', { status: filter.status });
    if (filter.alloyTypeId)
      qb.andWhere('billet.alloy_type_id = :alloyId', {
        alloyId: filter.alloyTypeId,
      });
    if (filter.smeltingTaskId)
      qb.andWhere('billet.smelting_task_id = :taskId', {
        taskId: filter.smeltingTaskId,
      });

    return qb.orderBy('billet.createdAt', 'DESC').getMany();
  }

  async getById(id: string): Promise<BilletEntity> {
    const billet = await this.billetsRepo.findOne({
      where: { id },
      relations: ['currentCell', 'currentZone', 'currentCell.zone', 'currentCell.zone.warehouse'],
    });
    if (!billet) {
      throw new NotFoundException('Billet not found');
    }
    return billet;
  }

  async create(dto: CreateBilletDto): Promise<BilletEntity> {
    const task = await this.tasksRepo.findOne({
      where: { id: dto.smeltingTaskId },
    });
    if (!task) throw new NotFoundException('Smelting task not found');

    const alloy = await this.alloyRepo.findOne({
      where: { id: dto.alloyTypeId },
    });
    if (!alloy) throw new NotFoundException('Alloy type not found');

    const entity = this.billetsRepo.create({
      barcode: dto.barcode ?? randomUUID(),
      smeltingTask: task,
      alloyType: alloy,
      lengthMm: dto.lengthMm,
      widthMm: dto.widthMm,
      heightMm: dto.heightMm,
      massKg: dto.massKg,
      status: dto.status ?? BilletStatus.COOLING,
    });
    return this.billetsRepo.save(entity);
  }

  async update(id: string, dto: UpdateBilletDto): Promise<BilletEntity> {
    const billet = await this.getById(id);
    if (dto.barcode !== undefined) billet.barcode = dto.barcode;
    if (dto.lengthMm !== undefined) billet.lengthMm = dto.lengthMm;
    if (dto.widthMm !== undefined) billet.widthMm = dto.widthMm;
    if (dto.heightMm !== undefined) billet.heightMm = dto.heightMm;
    if (dto.massKg !== undefined) billet.massKg = dto.massKg;
    if (dto.status) billet.status = dto.status;
    if (dto.smeltingTaskId) {
      billet.smeltingTask = await this.loadTask(dto.smeltingTaskId);
    }
    if (dto.alloyTypeId) {
      billet.alloyType = await this.loadAlloy(dto.alloyTypeId);
    }
    return this.billetsRepo.save(billet);
  }

  async delete(id: string): Promise<void> {
    const result = await this.billetsRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Billet not found');
    }
  }

  async updateStatus(
    id: string,
    dto: UpdateBilletStatusDto,
  ): Promise<BilletEntity> {
    const billet = await this.getById(id);
    const next = STATUS_FLOW[billet.status];
    if (next && dto.status !== next) {
      throw new BadRequestException(
        `Next status must be ${next} when billet is ${billet.status}`,
      );
    }
    if (!next && billet.status === BilletStatus.SHIPPED) {
      throw new BadRequestException('Billet already shipped');
    }
    billet.status = dto.status;
    return this.billetsRepo.save(billet);
  }

  async createBilletsForTask(
    task: SmeltingTaskEntity,
    billets: GeneratedBilletInputDto[],
  ): Promise<BilletEntity[]> {
    const entities: BilletEntity[] = [];
    for (const billetDto of billets) {
      const alloy =
        billetDto.alloyTypeId && billetDto.alloyTypeId !== task.alloyType.id
          ? await this.loadAlloy(billetDto.alloyTypeId)
          : task.alloyType;

      if (!alloy.densityKgM3 && !billetDto.massKg) {
        throw new BadRequestException(
          `Cannot derive mass for alloy ${alloy.name} without density or explicit mass`,
        );
      }

      const volumeM3 =
        (billetDto.lengthMm / 1000) *
        (billetDto.widthMm / 1000) *
        (billetDto.heightMm / 1000);
      const mass =
        billetDto.massKg ??
        Number((volumeM3 * Number(alloy.densityKgM3 ?? 0)).toFixed(3));

      const quantity = billetDto.quantity ?? 1;
      for (let i = 0; i < quantity; i += 1) {
        const entity = this.billetsRepo.create({
          barcode: randomUUID(),
          smeltingTask: task,
          alloyType: alloy,
          lengthMm: billetDto.lengthMm,
          widthMm: billetDto.widthMm,
          heightMm: billetDto.heightMm,
          massKg: mass,
          status: BilletStatus.COOLING,
        });
        entities.push(entity);
      }
    }
    return this.billetsRepo.save(entities);
  }

  private loadTask(id: string) {
    return this.tasksRepo.findOne({ where: { id } }).then((task) => {
      if (!task) throw new NotFoundException('Smelting task not found');
      return task;
    });
  }

  private loadAlloy(id: string) {
    return this.alloyRepo.findOne({ where: { id } }).then((alloy) => {
      if (!alloy) throw new NotFoundException('Alloy type not found');
      return alloy;
    });
  }
}
