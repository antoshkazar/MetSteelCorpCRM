import {
  Column,
  Entity,
  JoinColumn,
  ManyToMany,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { MachineEntity } from './machine.entity';
import { TripBilletEntity } from './trip-billet.entity';
import { ClientOrderEntity } from '../../orders/entities/client-order.entity';

const numericTransformer = {
  to: (value?: number | null) => value,
  from: (value: string | number | null) =>
    value === null || value === undefined ? null : Number(value),
};

export enum TripStatus {
  PLANNED = 'PLANNED',
  APPROVED = 'APPROVED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

@Entity({ name: 'trips' })
export class TripEntity extends BaseEntity {
  @ManyToOne(() => MachineEntity, (machine) => machine.trips, {
    eager: true,
    nullable: false,
  })
  @JoinColumn({ name: 'machine_id' })
  machine!: MachineEntity;

  @Column({ type: 'text' })
  origin!: string;

  @Column({ type: 'text' })
  destination!: string;

  @Column({ type: 'timestamptz' })
  plannedDepartureAt!: Date;

  @Column({ type: 'timestamptz' })
  plannedArrivalAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  actualDepartureAt?: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  actualArrivalAt?: Date | null;

  @Column({
    type: 'enum',
    enum: TripStatus,
    default: TripStatus.PLANNED,
  })
  status!: TripStatus;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 3,
    default: 0,
    transformer: numericTransformer,
  })
  volumeUtilization!: number;

  @Column({
    type: 'numeric',
    precision: 5,
    scale: 3,
    default: 0,
    transformer: numericTransformer,
  })
  loadUtilization!: number;

  @OneToMany(() => TripBilletEntity, (tripBillet) => tripBillet.trip, {
    cascade: true,
  })
  tripBillets?: TripBilletEntity[];

  @ManyToMany(() => ClientOrderEntity, (order) => order.trips)
  orders?: ClientOrderEntity[];
}
