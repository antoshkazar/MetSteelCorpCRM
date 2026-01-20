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
import {
  PlacementHistoryAction,
  PlacementHistoryEntity,
} from '../warehouses/entities/placement-history.entity';
import { UserEntity } from '../users/entities/user.entity';

const MM3_IN_M3 = 1_000_000_000;

export interface AuthUser {
  userId: string;
}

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
    @InjectRepository(PlacementHistoryEntity)
    private readonly historyRepo: Repository<PlacementHistoryEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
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
    const plannedDeparture = new Date(dto.plannedDepartureAt);
    const plannedArrival = new Date(dto.plannedArrivalAt);
    await this.ensureMachineWindowAvailability(
      machine.id,
      plannedDeparture,
      plannedArrival,
    );
    const trip = this.tripRepo.create({
      machine,
      origin: dto.origin,
      destination: dto.destination,
      plannedDepartureAt: plannedDeparture,
      plannedArrivalAt: plannedArrival,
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
    const full = await this.getTrip(created.id);
    await this.syncMachineAvailabilityForMachine(machine.id);
    return full;
  }

  async updateTrip(
    id: string,
    dto: UpdateTripDto,
    user?: AuthUser,
  ): Promise<TripEntity> {
    console.log(`[DEBUG] Updating trip ${id} with payload:`, JSON.stringify(dto, null, 2));
    const trip = await this.getTrip(id);
    console.log(`[DEBUG] Current trip status: ${trip.status}`);
    const prevStatus = trip.status;
    const prevMachineId = trip.machine.id;
    
    if (dto.machineId && dto.machineId !== trip.machine.id) {
      trip.machine = await this.getMachine(dto.machineId);
    }
    if (dto.origin) {
      trip.origin = dto.origin;
    }
    if (dto.destination) {
      trip.destination = dto.destination;
    }
    const machineId = dto.machineId ?? trip.machine.id;

    // Only check machine availability if machine, departure or arrival times are being changed
    const needsAvailabilityCheck = 
      dto.machineId || 
      dto.plannedDepartureAt || 
      dto.plannedArrivalAt;
      
    if (needsAvailabilityCheck) {
      const plannedDeparture = dto.plannedDepartureAt
        ? new Date(dto.plannedDepartureAt)
        : trip.plannedDepartureAt;
      const plannedArrival = dto.plannedArrivalAt
        ? new Date(dto.plannedArrivalAt)
        : trip.plannedArrivalAt;
        
      await this.ensureMachineWindowAvailability(
        machineId,
        plannedDeparture,
        plannedArrival,
        trip.id,
      );
      
      trip.plannedDepartureAt = plannedDeparture;
      trip.plannedArrivalAt = plannedArrival;
    }
    if (dto.actualDepartureAt !== undefined) {
      trip.actualDepartureAt = dto.actualDepartureAt
        ? new Date(dto.actualDepartureAt)
        : null;
    }
    if (dto.actualArrivalAt !== undefined) {
      trip.actualArrivalAt = dto.actualArrivalAt
        ? new Date(dto.actualArrivalAt)
        : null;
    }
    
    // Auto-update status based on actual times if status not explicitly set
    if (!dto.status) {
      console.log(`[DEBUG] No status in DTO, checking actual times...`);
      if (trip.actualArrivalAt) {
        console.log(`[DEBUG] Setting status to COMPLETED due to actualArrivalAt`);
        trip.status = TripStatus.COMPLETED;
      } else if (trip.actualDepartureAt) {
        console.log(`[DEBUG] Setting status to IN_PROGRESS due to actualDepartureAt`);
        trip.status = TripStatus.IN_PROGRESS;
      }
    } else {
      console.log(`[DEBUG] Setting status from DTO: ${dto.status}`);
      trip.status = dto.status;
    }
    
    console.log(`[DEBUG] Saving trip with status: ${trip.status}`);
    const savedTrip = await this.tripRepo.save(trip);
    console.log(`[DEBUG] Saved trip status: ${savedTrip.status}`);
    
    const updated = await this.getTrip(id);
    console.log(`[DEBUG] Updated trip status after getTrip: ${updated.status}`);
    
    const statusChanged = updated.status !== prevStatus;
    const machineChanged = machineId !== prevMachineId;
    console.log(`[DEBUG] Status changed: ${statusChanged} (${prevStatus} -> ${updated.status})`);
    console.log(`[DEBUG] Machine changed: ${machineChanged}`);
    
    if (statusChanged) {
      await this.updateBilletStatusesForTrip(updated, user);
    }
    
    // Sync machine availability for both old and new machine if machine changed
    if (machineChanged) {
      await this.syncMachineAvailabilityForMachine(prevMachineId);
      await this.syncMachineAvailabilityForMachine(machineId);
    } else if (statusChanged || dto.actualDepartureAt !== undefined || dto.actualArrivalAt !== undefined) {
      await this.syncMachineAvailabilityForMachine(machineId);
    }
    
    console.log(`[DEBUG] Returning updated trip with status: ${updated.status}`);
    return updated;
  }

  async deleteTrip(id: string): Promise<void> {
    const trip = await this.getTrip(id);
    const machineId = trip.machine.id;
    await this.tripRepo.delete(id);
    // Sync machine availability after deletion
    await this.syncMachineAvailabilityForMachine(machineId);
  }

  async assignBilletToTrip(
    tripId: string,
    dto: AssignTripBilletDto,
    user?: AuthUser,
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
    const billet = await this.loadBilletWithLocation(dto.billetId);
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
    await this.logHistoryEntry(billet, PlacementHistoryAction.TRIP_ASSIGNED, {
      trip,
      userId: user?.userId,
      comment: `Assigned to ${this.describeTrip(trip)}`,
    });
    return this.recalculateTripUtilization(tripId);
  }

  async removeBilletFromTrip(
    tripId: string,
    billetId: string,
    user?: AuthUser,
  ): Promise<TripEntity> {
    const trip = await this.tripRepo.findOne({
      where: { id: tripId },
      relations: { machine: true },
    });
    if (!trip) {
      throw new NotFoundException(`Trip ${tripId} not found`);
    }
    const assignment = await this.tripBilletRepo.findOne({
      where: {
        trip: { id: tripId },
        billet: { id: billetId },
      },
      relations: [
        'billet',
        'billet.currentZone',
        'billet.currentCell',
        'billet.currentCell.zone',
      ],
    });
    if (!assignment) {
      throw new NotFoundException('Billet not found in trip');
    }
    await this.tripBilletRepo.delete({ id: assignment.id });
    if (assignment.billet.status !== BilletStatus.SHIPPED) {
      assignment.billet.status = BilletStatus.ON_WAREHOUSE;
      await this.billetRepo.save(assignment.billet);
    }
    await this.logHistoryEntry(
      assignment.billet,
      PlacementHistoryAction.TRIP_REMOVED,
      {
        trip,
        userId: user?.userId,
        comment: `Removed from ${this.describeTrip(trip)}`,
      },
    );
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

  private async updateBilletStatusesForTrip(
    trip: TripEntity,
    user?: AuthUser,
  ) {
    const assignments = await this.tripBilletRepo.find({
      where: { trip: { id: trip.id } },
      relations: [
        'billet',
        'billet.currentZone',
        'billet.currentCell',
        'billet.currentCell.zone',
      ],
    });
    if (!assignments.length) {
      return;
    }

    const targetStatus = this.getTargetBilletStatus(trip.status);
    if (!targetStatus) {
      return;
    }

    const historyAction = this.getHistoryActionForTripStatus(trip.status);
    const comment = this.describeTripStatusComment(trip.status);

    await this.billetRepo.update(
      { id: In(assignments.map((a) => a.billet.id)) },
      { status: targetStatus },
    );

    if (!historyAction) {
      return;
    }

    await Promise.all(
      assignments.map((assignment) =>
        this.logHistoryEntry(assignment.billet, historyAction, {
          trip,
          userId: user?.userId,
          comment,
        }),
      ),
    );
  }

  private getTargetBilletStatus(status: TripStatus): BilletStatus | null {
    if (
      status === TripStatus.IN_PROGRESS ||
      status === TripStatus.COMPLETED
    ) {
      return BilletStatus.SHIPPED;
    }
    if (status === TripStatus.CANCELLED) {
      return BilletStatus.LOADING;
    }
    return null;
  }

  private getHistoryActionForTripStatus(
    status: TripStatus,
  ): PlacementHistoryAction | null {
    switch (status) {
      case TripStatus.IN_PROGRESS:
        return PlacementHistoryAction.TRIP_STATUS_IN_PROGRESS;
      case TripStatus.COMPLETED:
        return PlacementHistoryAction.TRIP_STATUS_COMPLETED;
      case TripStatus.CANCELLED:
        return PlacementHistoryAction.TRIP_STATUS_CANCELLED;
      default:
        return null;
    }
  }

  private describeTripStatusComment(status: TripStatus): string {
    switch (status) {
      case TripStatus.IN_PROGRESS:
        return 'Trip started';
      case TripStatus.COMPLETED:
        return 'Trip completed';
      case TripStatus.CANCELLED:
        return 'Trip cancelled';
      default:
        return '';
    }
  }

  private describeTrip(trip: TripEntity): string {
    const reg = trip.machine?.registrationNumber;
    const type = trip.machine?.machineType;
    const label = [reg, type].filter(Boolean).join(' · ');
    return label || `Trip ${trip.id}`;
  }

  private async loadBilletWithLocation(id: string): Promise<BilletEntity> {
    const billet = await this.billetRepo.findOne({
      where: { id },
      relations: ['currentZone', 'currentCell', 'currentCell.zone'],
    });
    if (!billet) {
      throw new NotFoundException(`Billet ${id} not found`);
    }
    return billet;
  }

  private async logHistoryEntry(
    billet: BilletEntity,
    action: PlacementHistoryAction,
    params: { userId?: string; trip?: TripEntity | null; comment?: string },
  ) {
    const user = await this.loadUser(params.userId);
    const entry = this.historyRepo.create({
      billet,
      fromZone: billet.currentZone ?? null,
      toZone: billet.currentZone ?? null,
      fromCell: billet.currentCell ?? null,
      toCell: billet.currentCell ?? null,
      trip: params.trip ?? null,
      user,
      comment: params.comment,
      action,
    });
    await this.historyRepo.save(entry);
  }

  private async loadUser(userId?: string): Promise<UserEntity | null> {
    if (!userId) {
      return null;
    }
    const user = await this.userRepo.findOne({ where: { id: userId } });
    return user ?? null;
  }

  /**
   * Syncs machine availability based on ALL trips for that machine.
   * Machine is IN_TRIP if ANY active trip is IN_PROGRESS.
   * Otherwise, machine is AVAILABLE (unless in MAINTENANCE).
   */
  private async syncMachineAvailabilityForMachine(machineId: string) {
    const machine = await this.machineRepo.findOne({ where: { id: machineId } });
    if (!machine) return;
    
    // Don't change status if machine is in maintenance
    if (machine.status === MachineStatus.MAINTENANCE) return;
    
    // Find all active trips (not cancelled or completed) for this machine
    const activeTrips = await this.tripRepo.find({
      where: {
        machine: { id: machineId },
        status: In([
          TripStatus.PLANNED,
          TripStatus.APPROVED,
          TripStatus.IN_PROGRESS,
        ]),
      },
    });
    
    // Check if any trip is IN_PROGRESS
    const hasInProgressTrip = activeTrips.some(
      (trip) => trip.status === TripStatus.IN_PROGRESS,
    );
    
    // Also check if any trip has actualDepartureAt but status wasn't updated
    const hasActualDeparture = activeTrips.some(
      (trip) => trip.actualDepartureAt && !trip.actualArrivalAt,
    );
    
    const desiredStatus =
      hasInProgressTrip || hasActualDeparture
        ? MachineStatus.IN_TRIP
        : MachineStatus.AVAILABLE;
    
    if (machine.status !== desiredStatus) {
      await this.machineRepo.update(
        { id: machineId },
        { status: desiredStatus },
      );
    }
  }
  
  /**
   * Legacy method for backward compatibility - now delegates to syncMachineAvailabilityForMachine
   */
  private async syncMachineAvailability(trip: TripEntity) {
    if (!trip.machine?.id) return;
    await this.syncMachineAvailabilityForMachine(trip.machine.id);
  }

  private async ensureMachineWindowAvailability(
    machineId: string,
    plannedDeparture: Date,
    plannedArrival: Date,
    excludeTripId?: string,
  ) {
    if (!plannedDeparture || !plannedArrival) {
      throw new BadRequestException('Planned dates are required');
    }
    if (plannedArrival <= plannedDeparture) {
      throw new BadRequestException(
        'Planned arrival must be after planned departure',
      );
    }

    const qb = this.tripRepo
      .createQueryBuilder('trip')
      .where('trip.machine_id = :machineId', { machineId })
      .andWhere('trip.status NOT IN (:...statuses)', {
        statuses: [TripStatus.CANCELLED, TripStatus.COMPLETED],
      })
      .andWhere(
        'trip.plannedDepartureAt < :newEnd AND trip.plannedArrivalAt > :newStart',
        {
          newStart: plannedDeparture,
          newEnd: plannedArrival,
        },
      );

    if (excludeTripId) {
      qb.andWhere('trip.id <> :excludeTripId', { excludeTripId });
    }

    const overlapCount = await qb.getCount();
    if (overlapCount > 0) {
      throw new BadRequestException(
        'Selected machine already has trips in this time window',
      );
    }
  }
}
