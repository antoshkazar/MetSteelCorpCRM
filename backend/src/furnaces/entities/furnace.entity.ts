import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { FurnaceTypeEntity } from '../../reference/entities/furnace-type.entity';
import { AlloyTypeEntity } from '../../reference/entities/alloy-type.entity';
import { SmeltingTaskEntity } from '../../smelting-tasks/entities/smelting-task.entity';

export enum FurnaceStatus {
  IN_SERVICE = 'IN_SERVICE',
  MAINTENANCE = 'MAINTENANCE',
}

@Entity({ name: 'furnaces' })
export class FurnaceEntity extends BaseEntity {
  @Column({ type: 'text' })
  name!: string;

  @ManyToOne(() => FurnaceTypeEntity, { eager: true, nullable: false })
  @JoinColumn({ name: 'furnace_type_id' })
  furnaceType!: FurnaceTypeEntity;

  @ManyToMany(() => AlloyTypeEntity, { eager: true })
  @JoinTable({
    name: 'furnaces_supported_alloy_types',
    joinColumn: { name: 'furnace_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'alloy_type_id', referencedColumnName: 'id' },
  })
  supportedAlloyTypes!: AlloyTypeEntity[];

  @Column({ type: 'numeric', precision: 10, scale: 3 })
  maxVolumeM3!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  maxMassKg!: number;

  @Column({ type: 'int' })
  typicalSmeltingTimeMinutes!: number;

  @Column({
    type: 'enum',
    enum: FurnaceStatus,
    default: FurnaceStatus.IN_SERVICE,
  })
  status!: FurnaceStatus;

  @OneToMany(() => SmeltingTaskEntity, (task) => task.furnace)
  smeltingTasks!: SmeltingTaskEntity[];
}
