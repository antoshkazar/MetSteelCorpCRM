import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { FurnaceEntity } from '../../furnaces/entities/furnace.entity';
import { AlloyTypeEntity } from '../../reference/entities/alloy-type.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { BilletEntity } from '../../billets/entities/billet.entity';

export enum SmeltingTaskStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity({ name: 'smelting_tasks' })
export class SmeltingTaskEntity extends BaseEntity {
  @ManyToOne(() => FurnaceEntity, (furnace) => furnace.smeltingTasks, {
    eager: true,
  })
  @JoinColumn({ name: 'furnace_id' })
  furnace!: FurnaceEntity;

  @ManyToOne(() => AlloyTypeEntity, { eager: true })
  @JoinColumn({ name: 'alloy_type_id' })
  alloyType!: AlloyTypeEntity;

  @ManyToOne(() => UserEntity, { eager: true })
  @JoinColumn({ name: 'responsible_user_id' })
  responsibleUser!: UserEntity;

  @Column({ type: 'numeric', precision: 10, scale: 3 })
  plannedVolumeM3!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  plannedMassKg!: number;

  @Column({ type: 'timestamptz' })
  plannedStartAt!: Date;

  @Column({ type: 'timestamptz' })
  plannedEndAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  actualStartAt?: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  actualEndAt?: Date | null;

  @Column({
    type: 'enum',
    enum: SmeltingTaskStatus,
    default: SmeltingTaskStatus.PLANNED,
  })
  status!: SmeltingTaskStatus;

  @Column({ type: 'text', nullable: true })
  notes?: string | null;

  @OneToMany(() => BilletEntity, (billet) => billet.smeltingTask)
  billets!: BilletEntity[];
}
