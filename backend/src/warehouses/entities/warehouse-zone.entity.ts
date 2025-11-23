import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { WarehouseEntity } from './warehouse.entity';
import { WarehouseCellEntity } from './warehouse-cell.entity';

export enum ZonePurpose {
  STORAGE = 'STORAGE',
  BUFFER = 'BUFFER',
  SHIPPING = 'SHIPPING',
}

@Entity({ name: 'warehouse_zones' })
export class WarehouseZoneEntity extends BaseEntity {
  @ManyToOne(() => WarehouseEntity, (warehouse) => warehouse.zones, {
    nullable: false,
    eager: true,
  })
  @JoinColumn({ name: 'warehouse_id' })
  warehouse!: WarehouseEntity;

  @Column({ type: 'text' })
  code!: string;

  @Column({ type: 'enum', enum: ZonePurpose, default: ZonePurpose.STORAGE })
  purpose!: ZonePurpose;

  @Column({ type: 'jsonb', nullable: true })
  safetyParams?: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @OneToMany(() => WarehouseCellEntity, (cell) => cell.zone)
  cells!: WarehouseCellEntity[];
}
