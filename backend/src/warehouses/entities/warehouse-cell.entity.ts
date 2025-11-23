import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { WarehouseZoneEntity } from './warehouse-zone.entity';

export enum WarehouseCellStatus {
  AVAILABLE = 'AVAILABLE',
  RESERVED = 'RESERVED',
  BLOCKED = 'BLOCKED',
}

@Entity({ name: 'warehouse_cells' })
export class WarehouseCellEntity extends BaseEntity {
  @ManyToOne(() => WarehouseZoneEntity, (zone) => zone.cells, {
    nullable: false,
    eager: true,
  })
  @JoinColumn({ name: 'zone_id' })
  zone!: WarehouseZoneEntity;

  @Column({ type: 'text' })
  code!: string;

  @Column({ type: 'int' })
  lengthMm!: number;

  @Column({ type: 'int' })
  widthMm!: number;

  @Column({ type: 'int' })
  heightMm!: number;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  maxLoadKg!: number;

  @Column({
    type: 'enum',
    enum: WarehouseCellStatus,
    default: WarehouseCellStatus.AVAILABLE,
  })
  status!: WarehouseCellStatus;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  currentLoadKg!: number;

  @Column({ type: 'numeric', precision: 10, scale: 3, default: 0 })
  currentVolumeM3!: number;

  @Column({ type: 'text', nullable: true })
  description?: string;
}
