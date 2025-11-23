import { WarehousesService } from './warehouses.service';
import {
  WarehouseCellEntity,
  WarehouseCellStatus,
} from './entities/warehouse-cell.entity';
import { BilletEntity } from '../billets/entities/billet.entity';

const createService = () =>
  new WarehousesService(
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
    {} as any,
  );

const createCell = (): WarehouseCellEntity =>
  ({
    id: 'cell-1',
    code: 'A-1',
    lengthMm: 3000,
    widthMm: 2000,
    heightMm: 1500,
    maxLoadKg: 5000,
    currentLoadKg: 0,
    currentVolumeM3: 0,
    status: WarehouseCellStatus.AVAILABLE,
    zone: null,
  }) as WarehouseCellEntity;

const createBillet = (overrides?: Partial<BilletEntity>): BilletEntity =>
  ({
    id: 'billet-1',
    lengthMm: 1000,
    widthMm: 500,
    heightMm: 400,
    massKg: 300,
    ...overrides,
  }) as BilletEntity;

describe('WarehousesService - placement heuristic helpers', () => {
  it('rejects billets that exceed remaining load capacity', () => {
    const service = createService();
    const state = (service as any).createCellPlacementState(createCell());
    state.freeMassKg = 100;
    const heavyBillet = createBillet({ massKg: 150 });

    expect((service as any).canFitBilletInCell(heavyBillet, state)).toBe(false);
  });

  it('rejects billets that do not fit into cell geometry', () => {
    const service = createService();
    const state = (service as any).createCellPlacementState(createCell());
    const oversized = createBillet({ widthMm: 2500 });

    expect((service as any).canFitBilletInCell(oversized, state)).toBe(false);
  });

  it('reserves capacity when a billet is placed successfully', () => {
    const service = createService();
    const cell = createCell();
    const state = (service as any).createCellPlacementState(cell);
    const billet = createBillet({ massKg: 400 });

    const position = (service as any).tryPlaceBilletInCell(billet, state);

    expect(position).toEqual({ xMm: 0, yMm: 0, zMm: 0 });
    expect(state.freeMassKg).toBe(cell.maxLoadKg - billet.massKg);
    expect(state.placedCount).toBe(1);
    expect(state.freeVolumeMm3).toBeGreaterThan(0);
  });
});
