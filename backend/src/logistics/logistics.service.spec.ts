import { LogisticsService } from './logistics.service';
import { BilletEntity } from '../billets/entities/billet.entity';
import {
  MachineEntity,
  MachineOwnershipType,
  MachineStatus,
} from './entities/machine.entity';

const createService = () =>
  new LogisticsService({} as any, {} as any, {} as any, {} as any);

const createBillet = (
  id: string,
  volumeEdgeMm: number,
  massKg: number,
): BilletEntity =>
  ({
    id,
    lengthMm: volumeEdgeMm,
    widthMm: volumeEdgeMm,
    heightMm: volumeEdgeMm,
    massKg,
  }) as BilletEntity;

const createMachine = (overrides?: Partial<MachineEntity>): MachineEntity =>
  ({
    id: overrides?.id ?? 'machine-1',
    machineType: overrides?.machineType ?? 'MEGA_TRUCK',
    registrationNumber: overrides?.registrationNumber ?? 'A123BC',
    bodyLengthMm: overrides?.bodyLengthMm ?? 4000,
    bodyWidthMm: overrides?.bodyWidthMm ?? 2000,
    bodyHeightMm: overrides?.bodyHeightMm ?? 2000,
    loadCapacityKg: overrides?.loadCapacityKg ?? 2000,
    ownershipType: overrides?.ownershipType ?? MachineOwnershipType.OWNED,
    status: overrides?.status ?? MachineStatus.AVAILABLE,
  }) as MachineEntity;

describe('LogisticsService - loading heuristic', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('packs billets greedily without exceeding limits', async () => {
    const service = createService();
    const billets = [
      createBillet('b1', 500, 700),
      createBillet('b2', 400, 600),
      createBillet('b3', 800, 900),
    ];
    const machine = createMachine();

    jest.spyOn(service as any, 'fetchBillets').mockResolvedValue(billets);
    jest
      .spyOn(service as any, 'resolveMachinesForSuggestion')
      .mockResolvedValue([machine]);

    const result = await service.getLoadingSuggestion({
      billetIds: billets.map((b) => b.id),
    });

    expect(result.proposedTrips).toHaveLength(1);
    expect(result.proposedTrips[0].billets.map((b) => b.billetId)).toEqual([
      'b3',
      'b1',
    ]);
    expect(result.unassignedBillets.map((b) => b.billetId)).toEqual(['b2']);
    expect(result.proposedTrips[0].loadUtilization).toBeLessThanOrEqual(1);
    expect(result.proposedTrips[0].volumeUtilization).toBeLessThanOrEqual(1);
  });

  it('flags billets that cannot fit into any machine', async () => {
    const service = createService();
    const billets = [createBillet('oversized', 10_000, 5_000)];
    const machine = createMachine();

    jest.spyOn(service as any, 'fetchBillets').mockResolvedValue(billets);
    jest
      .spyOn(service as any, 'resolveMachinesForSuggestion')
      .mockResolvedValue([machine]);

    const result = await service.getLoadingSuggestion({
      billetIds: billets.map((b) => b.id),
    });

    expect(result.proposedTrips).toHaveLength(0);
    expect(result.unassignedBillets[0]).toMatchObject({
      billetId: 'oversized',
      reason: 'Billet exceeds capacity of selected machines',
    });
  });
});
