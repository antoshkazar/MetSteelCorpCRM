import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { TripEntity } from './trip.entity';

const numericTransformer = {
  to: (value?: number | null) => value,
  from: (value: string | number | null) =>
    value === null || value === undefined ? null : Number(value),
};

export enum MachineOwnershipType {
  OWNED = 'OWNED',
  RENTED = 'RENTED',
}

export enum MachineStatus {
  AVAILABLE = 'AVAILABLE',
  IN_TRIP = 'IN_TRIP',
  MAINTENANCE = 'MAINTENANCE',
}

@Entity({ name: 'machines' })
export class MachineEntity extends BaseEntity {
  @Column({ type: 'text' })
  machineType!: string;

  @Column({ type: 'text', unique: true })
  registrationNumber!: string;

  @Column({ type: 'int' })
  bodyLengthMm!: number;

  @Column({ type: 'int' })
  bodyWidthMm!: number;

  @Column({ type: 'int' })
  bodyHeightMm!: number;

  @Column({
    type: 'numeric',
    precision: 12,
    scale: 2,
    transformer: numericTransformer,
  })
  loadCapacityKg!: number;

  @Column({
    type: 'enum',
    enum: MachineOwnershipType,
    default: MachineOwnershipType.OWNED,
  })
  ownershipType!: MachineOwnershipType;

  @Column({
    type: 'enum',
    enum: MachineStatus,
    default: MachineStatus.AVAILABLE,
  })
  status!: MachineStatus;

  @OneToMany(() => TripEntity, (trip) => trip.machine)
  trips?: TripEntity[];
}
