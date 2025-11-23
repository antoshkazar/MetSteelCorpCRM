import { SmeltingTasksService } from './smelting-tasks.service';
import {
  FurnaceEntity,
  FurnaceStatus,
} from '../furnaces/entities/furnace.entity';
import { AlloyTypeEntity } from '../reference/entities/alloy-type.entity';

describe('SmeltingTasksService - capacity validation', () => {
  let service: SmeltingTasksService;
  let furnace: FurnaceEntity;

  beforeEach(() => {
    service = new SmeltingTasksService(
      {} as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );

    furnace = {
      id: 'furnace-1',
      name: 'Arc Furnace',
      furnaceType: {} as any,
      supportedAlloyTypes: [{ id: 'alloy-1' } as AlloyTypeEntity],
      maxVolumeM3: 10,
      maxMassKg: 5000,
      typicalSmeltingTimeMinutes: 120,
      status: FurnaceStatus.IN_SERVICE,
      smeltingTasks: [],
    } as FurnaceEntity;
  });

  const callAssertCapacity = (volume: number, mass: number) =>
    (service as any).assertCapacity(furnace, volume, mass);

  it('allows planned load that is within furnace limits', () => {
    expect(() => callAssertCapacity(9.5, 4000)).not.toThrow();
  });

  it('throws when planned volume exceeds furnace capacity', () => {
    expect(() => callAssertCapacity(12, 4000)).toThrow(
      /Planned volume exceeds furnace capacity/,
    );
  });

  it('throws when planned mass exceeds furnace capacity', () => {
    expect(() => callAssertCapacity(9, 6500)).toThrow(
      /Planned mass exceeds furnace capacity/,
    );
  });
});
