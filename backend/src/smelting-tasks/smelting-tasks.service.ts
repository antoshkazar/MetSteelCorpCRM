import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  SmeltingTaskEntity,
  SmeltingTaskStatus,
} from './entities/smelting-task.entity';
import { FurnaceEntity } from '../furnaces/entities/furnace.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';
import { UserEntity, UserRole } from '../users/entities/user.entity';
import { CreateSmeltingTaskDto } from './dto/create-smelting-task.dto';
import { UpdateSmeltingTaskDto } from './dto/update-smelting-task.dto';
import { CompleteSmeltingTaskDto } from './dto/generate-billets.dto';
import { FilterSmeltingTasksDto } from './dto/filter-smelting-tasks.dto';
import { SuggestSmeltingSlotDto } from './dto/suggest-smelting-slot.dto';
import { BilletsService } from '../billets/billets.service';

export interface AuthenticatedUser {
  userId: string;
  role: UserRole;
}

@Injectable()
export class SmeltingTasksService {
  constructor(
    @InjectRepository(SmeltingTaskEntity)
    private readonly tasksRepo: Repository<SmeltingTaskEntity>,
    @InjectRepository(FurnaceEntity)
    private readonly furnaceRepo: Repository<FurnaceEntity>,
    @InjectRepository(AlloyTypeEntity)
    private readonly alloyRepo: Repository<AlloyTypeEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    private readonly billetsService: BilletsService,
  ) {}

  async listTasks(filters?: FilterSmeltingTasksDto): Promise<SmeltingTaskEntity[]> {
    const queryBuilder = this.tasksRepo
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.furnace', 'furnace')
      .leftJoinAndSelect('task.alloyType', 'alloyType')
      .leftJoinAndSelect('task.responsibleUser', 'responsibleUser')
      .orderBy('task.plannedStartAt', 'ASC');

    if (filters) {
      if (filters.furnaceId) {
        queryBuilder.andWhere('task.furnaceId = :furnaceId', {
          furnaceId: filters.furnaceId,
        });
      }

      if (filters.alloyTypeId) {
        queryBuilder.andWhere('task.alloyTypeId = :alloyTypeId', {
          alloyTypeId: filters.alloyTypeId,
        });
      }

      if (filters.status) {
        queryBuilder.andWhere('task.status = :status', {
          status: filters.status,
        });
      }

      if (filters.dateFrom) {
        const dateFrom = new Date(filters.dateFrom);
        dateFrom.setHours(0, 0, 0, 0);
        queryBuilder.andWhere('task.plannedStartAt >= :dateFrom', {
          dateFrom: dateFrom.toISOString(),
        });
      }

      if (filters.dateTo) {
        const dateTo = new Date(filters.dateTo);
        dateTo.setHours(23, 59, 59, 999);
        queryBuilder.andWhere('task.plannedStartAt <= :dateTo', {
          dateTo: dateTo.toISOString(),
        });
      }
    }

    return queryBuilder.getMany();
  }

  async getTask(id: string): Promise<SmeltingTaskEntity> {
    const task = await this.tasksRepo.findOne({ where: { id } });
    if (!task) {
      throw new NotFoundException('Smelting task not found');
    }
    return task;
  }

  async createTask(dto: CreateSmeltingTaskDto): Promise<SmeltingTaskEntity> {
    const furnace = await this.loadFurnace(dto.furnaceId);
    const alloy = await this.loadAlloy(dto.alloyTypeId);
    const responsibleUser = await this.loadUser(dto.responsibleUserId);
    this.assertFurnaceStatus(furnace);
    this.assertAlloySupported(furnace, alloy.id);
    this.assertCapacity(furnace, dto.plannedVolumeM3, dto.plannedMassKg);

    const { start, end } = this.parseInterval(
      dto.plannedStartAt,
      dto.plannedEndAt,
    );

    const slot = await this.ensureScheduleSlot(furnace.id, start, end, {
      autoSchedule: dto.autoSchedule,
    });

    const entity = this.tasksRepo.create({
      furnace,
      alloyType: alloy,
      responsibleUser,
      plannedVolumeM3: dto.plannedVolumeM3,
      plannedMassKg: dto.plannedMassKg,
      plannedStartAt: slot.start,
      plannedEndAt: slot.end,
      status: dto.status ?? SmeltingTaskStatus.PLANNED,
      notes: dto.notes,
    });
    return this.tasksRepo.save(entity);
  }

  async updateTask(
    id: string,
    dto: UpdateSmeltingTaskDto,
  ): Promise<SmeltingTaskEntity> {
    const task = await this.getTask(id);

    if (dto.furnaceId) {
      task.furnace = await this.loadFurnace(dto.furnaceId);
    }
    if (dto.alloyTypeId) {
      task.alloyType = await this.loadAlloy(dto.alloyTypeId);
    }
    if (dto.responsibleUserId) {
      task.responsibleUser = await this.loadUser(dto.responsibleUserId);
    }
    if (dto.plannedVolumeM3 !== undefined) {
      task.plannedVolumeM3 = dto.plannedVolumeM3;
    }
    if (dto.plannedMassKg !== undefined) {
      task.plannedMassKg = dto.plannedMassKg;
    }
    let targetStart = task.plannedStartAt;
    let targetEnd = task.plannedEndAt;
    if (dto.plannedStartAt || dto.plannedEndAt) {
      targetStart = dto.plannedStartAt
        ? new Date(dto.plannedStartAt)
        : task.plannedStartAt;
      targetEnd = dto.plannedEndAt
        ? new Date(dto.plannedEndAt)
        : task.plannedEndAt;
      this.validateInterval(targetStart, targetEnd);
    }

    const slot = await this.ensureScheduleSlot(
      task.furnace.id,
      targetStart,
      targetEnd,
      {
        ignoreTaskId: task.id,
        autoSchedule: dto.autoSchedule,
      },
    );
    task.plannedStartAt = slot.start;
    task.plannedEndAt = slot.end;
    if (dto.status) task.status = dto.status;
    if (dto.notes !== undefined) task.notes = dto.notes;

    this.assertAlloySupported(task.furnace, task.alloyType.id);
    this.assertCapacity(task.furnace, task.plannedVolumeM3, task.plannedMassKg);

    return this.tasksRepo.save(task);
  }

  async deleteTask(id: string): Promise<void> {
    const result = await this.tasksRepo.delete(id);
    if (!result.affected) {
      throw new NotFoundException('Smelting task not found');
    }
  }

  async startTask(
    id: string,
    user: AuthenticatedUser,
  ): Promise<SmeltingTaskEntity> {
    const task = await this.getTask(id);
    this.assertStatusChangePermission(task, user);
    if (task.status !== SmeltingTaskStatus.PLANNED) {
      throw new BadRequestException('Task must be in PLANNED status to start');
    }
    task.status = SmeltingTaskStatus.IN_PROGRESS;
    task.actualStartAt = task.actualStartAt ?? new Date();
    return this.tasksRepo.save(task);
  }

  async completeTask(
    id: string,
    user: AuthenticatedUser,
    dto?: CompleteSmeltingTaskDto,
  ): Promise<SmeltingTaskEntity> {
    const task = await this.getTask(id);
    this.assertStatusChangePermission(task, user);
    if (task.status !== SmeltingTaskStatus.IN_PROGRESS) {
      throw new BadRequestException('Only IN_PROGRESS tasks can be completed');
    }
    task.status = SmeltingTaskStatus.COMPLETED;
    task.actualEndAt = new Date();
    if (!task.actualStartAt) {
      task.actualStartAt = task.actualEndAt;
    }
    const saved = await this.tasksRepo.save(task);
    if (dto?.billets?.length) {
      await this.billetsService.createBilletsForTask(saved, dto.billets);
    }
    return saved;
  }

  async cancelTask(
    id: string,
    user: AuthenticatedUser,
  ): Promise<SmeltingTaskEntity> {
    const task = await this.getTask(id);
    this.assertStatusChangePermission(task, user);
    if (
      task.status === SmeltingTaskStatus.COMPLETED ||
      task.status === SmeltingTaskStatus.CANCELLED
    ) {
      throw new BadRequestException('Task is already finished');
    }
    task.status = SmeltingTaskStatus.CANCELLED;
    task.actualEndAt = new Date();
    return this.tasksRepo.save(task);
  }

  async findConflicts(
    furnaceId: string,
    from: Date,
    to: Date,
  ): Promise<SmeltingTaskEntity[]> {
    if (
      Number.isNaN(from.getTime()) ||
      Number.isNaN(to.getTime()) ||
      from >= to
    ) {
      throw new BadRequestException('Invalid time range');
    }
    return this.tasksRepo
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.furnace', 'furnace')
      .leftJoinAndSelect('task.alloyType', 'alloy')
      .leftJoinAndSelect('task.responsibleUser', 'responsible')
      .where('task.furnace_id = :furnaceId', { furnaceId })
      .andWhere('(task.plannedStartAt < :to AND task.plannedEndAt > :from)', {
        from,
        to,
      })
      .andWhere('task.status != :cancelled', {
        cancelled: SmeltingTaskStatus.CANCELLED,
      })
      .orderBy('task.plannedStartAt', 'ASC')
      .getMany();
  }

  async suggestSlot(dto: SuggestSmeltingSlotDto) {
    const furnace = await this.loadFurnace(dto.furnaceId);
    const preferredStart = new Date(dto.preferredStartAt);
    if (Number.isNaN(preferredStart.getTime())) {
      throw new BadRequestException('preferredStartAt must be a valid ISO date');
    }
    const durationMs = dto.durationMinutes * 60 * 1000;
    if (durationMs <= 0) {
      throw new BadRequestException('durationMinutes must be greater than zero');
    }
    const preferredEnd = new Date(preferredStart.getTime() + durationMs);
    const slot = await this.ensureScheduleSlot(
      furnace.id,
      preferredStart,
      preferredEnd,
      {
        autoSchedule: true,
        ignoreTaskId: dto.ignoreTaskId,
      },
    );
    return {
      furnaceId: furnace.id,
      suggestedStartAt: slot.start.toISOString(),
      suggestedEndAt: slot.end.toISOString(),
    };
  }

  private async loadFurnace(id: string): Promise<FurnaceEntity> {
    const furnace = await this.furnaceRepo.findOne({ where: { id } });
    if (!furnace) {
      throw new NotFoundException('Furnace not found');
    }
    return furnace;
  }

  private async loadAlloy(id: string): Promise<AlloyTypeEntity> {
    const alloy = await this.alloyRepo.findOne({ where: { id } });
    if (!alloy) {
      throw new NotFoundException('Alloy type not found');
    }
    return alloy;
  }

  private async loadUser(id: string): Promise<UserEntity> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Responsible user not found');
    }
    return user;
  }

  private parseInterval(startIso: string, endIso: string) {
    const start = new Date(startIso);
    const end = new Date(endIso);
    this.validateInterval(start, end);
    return { start, end };
  }

  private async ensureScheduleSlot(
    furnaceId: string,
    start: Date,
    end: Date,
    options?: { ignoreTaskId?: string; autoSchedule?: boolean },
  ) {
    const durationMs = end.getTime() - start.getTime();
    if (durationMs <= 0) {
      throw new BadRequestException('Planned end must be after start');
    }
    let currentStart = start;
    let currentEnd = end;
    let iterations = 0;
    const maxIterations = 50;
    while (iterations < maxIterations) {
      const overlaps = await this.findOverlaps(
        furnaceId,
        currentStart,
        currentEnd,
        options?.ignoreTaskId,
      );
      if (overlaps.length === 0) {
        return { start: currentStart, end: currentEnd };
      }
      if (!options?.autoSchedule) {
        const furnaceConflicts = overlaps
          .map(
            (conflict) =>
              `${conflict.furnace.name} · ${conflict.plannedStartAt.toISOString()} — ${conflict.plannedEndAt.toISOString()}`,
          )
          .join('; ');
        throw new BadRequestException(
          `Smelting task overlaps with an existing schedule: ${furnaceConflicts}`,
        );
      }
      const latestEnd = overlaps.reduce<Date>(
        (latest, conflict) =>
          conflict.plannedEndAt > latest ? conflict.plannedEndAt : latest,
        overlaps[0].plannedEndAt,
      );
      currentStart = new Date(latestEnd.getTime());
      currentEnd = new Date(currentStart.getTime() + durationMs);
      iterations += 1;
    }
    throw new BadRequestException(
      'Unable to find a free slot for the requested duration',
    );
  }

  private async findOverlaps(
    furnaceId: string,
    start: Date,
    end: Date,
    ignoreTaskId?: string,
  ) {
    const query = this.tasksRepo
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.furnace', 'furnace')
      .where('task.furnace_id = :furnaceId', { furnaceId })
      .andWhere('(task.plannedStartAt < :end AND task.plannedEndAt > :start)', {
        start,
        end,
      })
      .andWhere('task.status != :cancelled', {
        cancelled: SmeltingTaskStatus.CANCELLED,
      })
      .orderBy('task.plannedStartAt', 'ASC');

    if (ignoreTaskId) {
      query.andWhere('task.id != :ignoreTaskId', { ignoreTaskId });
    }

    return query.getMany();
  }

  private validateInterval(start: Date, end: Date) {
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('Invalid date values');
    }
    if (start >= end) {
      throw new BadRequestException('Planned end must be after start');
    }
  }

  private assertFurnaceStatus(furnace: FurnaceEntity) {
    if (furnace.status === 'MAINTENANCE') {
      throw new BadRequestException(
        `Cannot create task for furnace ${furnace.name} in MAINTENANCE status`,
      );
    }
  }

  private assertAlloySupported(furnace: FurnaceEntity, alloyId: string) {
    const supported = furnace.supportedAlloyTypes.some(
      (alloy) => alloy.id === alloyId,
    );
    if (!supported) {
      throw new BadRequestException(
        `Furnace ${furnace.name} does not support the selected alloy`,
      );
    }
  }

  private assertCapacity(furnace: FurnaceEntity, volume: number, mass: number) {
    if (volume > Number(furnace.maxVolumeM3)) {
      throw new BadRequestException(
        `Planned volume exceeds furnace capacity (${furnace.maxVolumeM3} m3)`,
      );
    }
    if (mass > Number(furnace.maxMassKg)) {
      throw new BadRequestException(
        `Planned mass exceeds furnace capacity (${furnace.maxMassKg} kg)`,
      );
    }
  }

  private assertStatusChangePermission(
    task: SmeltingTaskEntity,
    user: AuthenticatedUser,
  ) {
    if (
      user.role === UserRole.FURNACE_OPERATOR &&
      task.responsibleUser.id !== user.userId
    ) {
      throw new ForbiddenException('You can only update tasks assigned to you');
    }
  }
}
