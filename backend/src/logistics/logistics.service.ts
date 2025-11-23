import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { MachineEntity, MachineStatus } from './entities/machine.entity';
import { TripEntity, TripStatus } from './entities/trip.entity';
import { TripBilletEntity } from './entities/trip-billet.entity';
import { BilletEntity, BilletStatus } from '../billets/entities/billet.entity';
import { CreateMachineDto } from './dto/create-machine.dto';
import { UpdateMachineDto } from './dto/update-machine.dto';
import { CreateTripDto } from './dto/create-trip.dto';
import { UpdateTripDto } from './dto/update-trip.dto';
import { AssignTripBilletDto } from './dto/assign-trip-billet.dto';
import {
  LoadingSuggestionRequestDto,
  LoadingSuggestionResponseDto,
  LoadingSuggestionTripDto,
  LoadingSuggestionBilletDto,
  LoadingSuggestionUnassignedDto,
  LoadingSortMode,
} from './dto/loading-suggestion.dto';

const MM3_IN_M3 = 1_000_000_000;

@Injectable()
export class LogisticsService {
  constructor(
    @InjectRepository(MachineEntity)
    private readonly machineRepo: Repository<MachineEntity>,
    @InjectRepository(TripEntity)
    private readonly tripRepo: Repository<TripEntity>,
    @InjectRepository(TripBilletEntity)
    private readonly tripBilletRepo: Repository<TripBilletEntity>,
    @InjectRepository(BilletEntity)
    private readonly billetRepo: Repository<BilletEntity>,
  ) {}

  listMachines(): Promise<MachineEntity[]> {
    return this.machineRepo.find({
      order: { createdAt: 'DESC' },
    });
  }

  async getMachine(id: string): Promise<MachineEntity> {
    const machine = await this.machineRepo.findOne({ where: { id } });
    if (!machine) {
      throw new NotFoundException(`Machine ${id} not found`);
    }
    return machine;
  }

  async createMachine(dto: CreateMachineDto): Promise<MachineEntity> {
    const machine = this.machineRepo.create(dto);
    return this.machineRepo.save(machine);
  }

  async updateMachine(
    id: string,
    dto: UpdateMachineDto,
  ): Promise<MachineEntity> {
    const machine = await this.getMachine(id);
    Object.assign(machine, dto);
    return this.machineRepo.save(machine);
  }

  async deleteMachine(id: string): Promise<void> {
    await this.getMachine(id);
    await this.machineRepo.delete(id);
  }

  listTrips(): Promise<TripEntity[]> {
    return this.tripRepo.find({
      relations: { tripBillets: { billet: true }, orders: true },
      order: {
        plannedDepartureAt: 'ASC',
      },
    });
  }

  async getTrip(id: string): Promise<TripEntity> {
    const trip = await this.tripRepo.findOne({
      where: { id },
      relations: { tripBillets: { billet: true }, orders: true },
    });
    if (!trip) {
      throw new NotFoundException(`Trip ${id} not found`);
    }
    return trip;
  }

  async createTrip(dto: CreateTripDto): Promise<TripEntity> {
    const machine = await this.getMachine(dto.machineId);
    const trip = this.tripRepo.create({
      machine,
      origin: dto.origin,
      destination: dto.destination,
      plannedDepartureAt: new Date(dto.plannedDepartureAt),
      plannedArrivalAt: new Date(dto.plannedArrivalAt),
      actualDepartureAt: dto.actualDepartureAt
        ? new Date(dto.actualDepartureAt)
        : undefined,
      actualArrivalAt: dto.actualArrivalAt
        ? new Date(dto.actualArrivalAt)
        : undefined,
      status: dto.status ?? TripStatus.PLANNED,
      volumeUtilization: 0,
      loadUtilization: 0,
    });
    const created = await this.tripRepo.save(trip);
    return this.getTrip(created.id);
  }

  async updateTrip(id: string, dto: UpdateTripDto): Promise<TripEntity> {
    const trip = await this.getTrip(id);
    const prevStatus = trip.status;
    if (dto.machineId && dto.machineId !== trip.machine.id) {
      trip.machine = await this.getMachine(dto.machineId);
    }
    if (dto.origin) {
      trip.origin = dto.origin;
    }
    if (dto.destination) {
      trip.destination = dto.destination;
    }
    if (dto.plannedDepartureAt) {
      trip.plannedDepartureAt = new Date(dto.plannedDepartureAt);
    }
    if (dto.plannedArrivalAt) {
      trip.plannedArrivalAt = new Date(dto.plannedArrivalAt);
    }
    if (dto.actualDepartureAt) {
      trip.actualDepartureAt = new Date(dto.actualDepartureAt);
    }
    if (dto.actualArrivalAt) {
      trip.actualArrivalAt = new Date(dto.actualArrivalAt);
    }
    if (dto.status) {
      trip.status = dto.status;
    }
    await this.tripRepo.save(trip);
    const updated = await this.getTrip(id);
    if (dto.status && dto.status !== prevStatus) {
      await this.updateBilletStatusesForTrip(updated);
    }
    return updated;
  }

  async deleteTrip(id: string): Promise<void> {
    await this.getTrip(id);
    await this.tripRepo.delete(id);
  }

  async assignBilletToTrip(
    tripId: string,
    dto: AssignTripBilletDto,
  ): Promise<TripEntity> {
    const trip = await this.tripRepo.findOne({
      where: { id: tripId },
      relations: { machine: true },
    });
    if (!trip) {
      throw new NotFoundException(`Trip ${tripId} not found`);
    }
    if (
      trip.status === TripStatus.COMPLETED ||
      trip.status === TripStatus.CANCELLED
    ) {
      throw new BadRequestException(
        'Cannot modify a completed or cancelled trip',
      );
    }
    const billet = await this.billetRepo.findOne({
      where: { id: dto.billetId },
    });
    if (!billet) {
      throw new NotFoundException(`Billet ${dto.billetId} not found`);
    }
    if (billet.status === BilletStatus.SHIPPED) {
      throw new BadRequestException('Billet already shipped');
    }
    const existing = await this.tripBilletRepo.findOne({
      where: {
        trip: { id: tripId },
        billet: { id: dto.billetId },
      },
    });
    if (existing) {
      throw new BadRequestException('Billet already assigned to this trip');
    }
    const assignment = this.tripBilletRepo.create({
      trip,
      billet,
      layerIndex: dto.layerIndex ?? 0,
      positionIndex: dto.positionIndex ?? 0,
    });
    await this.tripBilletRepo.save(assignment);
    billet.status = BilletStatus.LOADING;
    await this.billetRepo.save(billet);
    return this.recalculateTripUtilization(tripId);
  }

  async removeBilletFromTrip(
    tripId: string,
    billetId: string,
  ): Promise<TripEntity> {
    const result = await this.tripBilletRepo.delete({
      trip: { id: tripId },
      billet: { id: billetId },
    });
    if (!result.affected) {
      throw new NotFoundException('Billet not found in trip');
    }
    return this.recalculateTripUtilization(tripId);
  }

  async getLoadingSuggestion(
    dto: LoadingSuggestionRequestDto,
  ): Promise<LoadingSuggestionResponseDto> {
    const billets = await this.fetchBillets(dto.billetIds);
    const machines = await this.resolveMachinesForSuggestion(dto);
    const machineStats = machines
      .map((machine) => ({
        machine,
        volumeMm3: this.computeMachineVolumeMm3(machine),
        loadKg: Math.max(0, machine.loadCapacityKg ?? 0),
      }))
      .filter((stat) => stat.volumeMm3 > 0 || stat.loadKg > 0);

    if (!machineStats.length) {
      throw new BadRequestException(
        'Selected machines do not have usable capacity settings',
      );
    }

    const sortMode = dto.sortBy ?? LoadingSortMode.VOLUME;
    const sortedBillets = [...billets].sort((a, b) => {
      const diff =
        this.getBilletSortMetric(b, sortMode) -
        this.getBilletSortMetric(a, sortMode);
      if (diff !== 0) {
        return diff;
      }
      return this.computeBilletVolumeMm3(b) - this.computeBilletVolumeMm3(a);
    });

    const assigned = new Set<string>();
    const proposedTrips: LoadingSuggestionTripDto[] = [];

    for (const stat of machineStats) {
      let usedVolume = 0;
      let usedLoad = 0;
      const assignedBillets: LoadingSuggestionBilletDto[] = [];

      for (const billet of sortedBillets) {
        if (assigned.has(billet.id)) {
          continue;
        }
        const billetVolume = this.computeBilletVolumeMm3(billet);
        const billetMass = Number(billet.massKg);

        if (
          (stat.volumeMm3 > 0 && usedVolume + billetVolume > stat.volumeMm3) ||
          (stat.loadKg > 0 && usedLoad + billetMass > stat.loadKg)
        ) {
          continue;
        }

        assigned.add(billet.id);
        usedVolume += billetVolume;
        usedLoad += billetMass;
        assignedBillets.push({
          billetId: billet.id,
          volumeM3: this.mm3ToM3(billetVolume),
          massKg: billetMass,
        });
      }

      if (assignedBillets.length) {
        proposedTrips.push({
          machineId: stat.machine.id,
          machineType: stat.machine.machineType,
          registrationNumber: stat.machine.registrationNumber,
          volumeUtilization: this.roundUtilization(
            stat.volumeMm3 > 0 ? usedVolume / stat.volumeMm3 : 0,
          ),
          loadUtilization: this.roundUtilization(
            stat.loadKg > 0 ? usedLoad / stat.loadKg : 0,
          ),
          billets: assignedBillets,
        });
      }
    }

    const unassignedBillets: LoadingSuggestionUnassignedDto[] = sortedBillets
      .filter((billet) => !assigned.has(billet.id))
      .map((billet) => ({
        billetId: billet.id,
        reason: this.canBilletFitAnyMachine(billet, machineStats)
          ? 'No remaining capacity on selected machines'
          : 'Billet exceeds capacity of selected machines',
      }));

    return { proposedTrips, unassignedBillets };
  }

  private async recalculateTripUtilization(
    tripId: string,
  ): Promise<TripEntity> {
    const trip = await this.tripRepo.findOne({
      where: { id: tripId },
      relations: { machine: true, tripBillets: { billet: true }, orders: true },
    });
    if (!trip) {
      throw new NotFoundException(`Trip ${tripId} not found`);
    }

    const totalVolume = (trip.tripBillets ?? []).reduce((acc, assignment) => {
      if (!assignment.billet) {
        return acc;
      }
      return acc + this.computeBilletVolumeMm3(assignment.billet);
    }, 0);

    const totalLoad = (trip.tripBillets ?? []).reduce((acc, assignment) => {
      if (!assignment.billet) {
        return acc;
      }
      return acc + Number(assignment.billet.massKg);
    }, 0);

    const machineVolume = this.computeMachineVolumeMm3(trip.machine);
    const machineLoad = Math.max(0, trip.machine.loadCapacityKg ?? 0);

    trip.volumeUtilization = this.roundUtilization(
      machineVolume > 0 ? totalVolume / machineVolume : 0,
    );
    trip.loadUtilization = this.roundUtilization(
      machineLoad > 0 ? totalLoad / machineLoad : 0,
    );

    await this.tripRepo.save(trip);
    return this.getTrip(trip.id);
  }

  private computeMachineVolumeMm3(machine: MachineEntity): number {
    if (
      !machine.bodyLengthMm ||
      !machine.bodyWidthMm ||
      !machine.bodyHeightMm
    ) {
      return 0;
    }
    return machine.bodyLengthMm * machine.bodyWidthMm * machine.bodyHeightMm;
  }

  private computeBilletVolumeMm3(billet: BilletEntity): number {
    return billet.lengthMm * billet.widthMm * billet.heightMm;
  }

  private mm3ToM3(value: number): number {
    return Number((value / MM3_IN_M3).toFixed(3));
  }

  private roundUtilization(value: number): number {
    const normalized = Math.min(Math.max(value, 0), 1);
    return Number(normalized.toFixed(3));
  }

  private getBilletSortMetric(
    billet: BilletEntity,
    sortMode: LoadingSortMode,
  ): number {
    if (sortMode === LoadingSortMode.MASS) {
      return Number(billet.massKg);
    }
    return this.computeBilletVolumeMm3(billet);
  }

  private async fetchBillets(ids: string[]): Promise<BilletEntity[]> {
    const billets = await this.billetRepo.find({
      where: { id: In(ids) },
    });
    if (billets.length !== ids.length) {
      const foundIds = new Set(billets.map((b) => b.id));
      const missing = ids.filter((id) => !foundIds.has(id));
      throw new NotFoundException(`Billets not found: ${missing.join(', ')}`);
    }
    return billets;
  }

  private async resolveMachinesForSuggestion(
    dto: LoadingSuggestionRequestDto,
  ): Promise<MachineEntity[]> {
    if (dto.machineIds?.length) {
      const machines = await this.machineRepo.find({
        where: { id: In(dto.machineIds) },
      });
      if (machines.length !== dto.machineIds.length) {
        const foundIds = new Set(machines.map((m) => m.id));
        const missing = dto.machineIds.filter((id) => !foundIds.has(id));
        throw new NotFoundException(
          `Machines not found: ${missing.join(', ')}`,
        );
      }
      return machines.sort(
        (a, b) => (b.loadCapacityKg ?? 0) - (a.loadCapacityKg ?? 0),
      );
    }

    if (dto.machineTypes?.length) {
      const machines = await this.machineRepo.find({
        where: dto.machineTypes.map((type) => ({
          machineType: type,
          status: MachineStatus.AVAILABLE,
        })),
      });
      if (!machines.length) {
        throw new NotFoundException(
          'No machines match requested types in AVAILABLE status',
        );
      }
      return machines.sort(
        (a, b) => (b.loadCapacityKg ?? 0) - (a.loadCapacityKg ?? 0),
      );
    }

    const available = await this.machineRepo.find({
      where: { status: MachineStatus.AVAILABLE },
    });
    if (!available.length) {
      throw new NotFoundException('No available machines for loading');
    }
    return available.sort(
      (a, b) => (b.loadCapacityKg ?? 0) - (a.loadCapacityKg ?? 0),
    );
  }

  private canBilletFitAnyMachine(
    billet: BilletEntity,
    machines: Array<{
      machine: MachineEntity;
      volumeMm3: number;
      loadKg: number;
    }>,
  ): boolean {
    const billetVolume = this.computeBilletVolumeMm3(billet);
    const billetMass = Number(billet.massKg);
    return machines.some((stat) => {
      const volumeOk = stat.volumeMm3 <= 0 || billetVolume <= stat.volumeMm3;
      const loadOk = stat.loadKg <= 0 || billetMass <= stat.loadKg;
      return volumeOk && loadOk;
    });
  }

  private async updateBilletStatusesForTrip(trip: TripEntity) {
    const billetIds =
      trip.tripBillets?.map((tb) => tb.billet?.id).filter(Boolean) ?? [];
    if (!billetIds.length) return;

    let targetStatus: BilletStatus | null = null;
    if (
      trip.status === TripStatus.IN_PROGRESS ||
      trip.status === TripStatus.COMPLETED
    ) {
      targetStatus = BilletStatus.SHIPPED;
    } else if (trip.status === TripStatus.CANCELLED) {
      targetStatus = BilletStatus.LOADING;
    }

    if (!targetStatus) return;

    await this.billetRepo.update(
      { id: In(billetIds as string[]) },
      { status: targetStatus },
    );
  }
}
