import { Column, Entity, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { WarehouseZoneEntity } from './warehouse-zone.entity';

export enum WarehouseType {
  OPEN = 'OPEN',
  COVERED = 'COVERED',
}

@Entity({ name: 'warehouses' })
export class WarehouseEntity extends BaseEntity {
  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'enum', enum: WarehouseType, default: WarehouseType.COVERED })
  type!: WarehouseType;

  @Column({ type: 'int', default: 0 })
  lengthMm!: number;

  @Column({ type: 'int', default: 0 })
  widthMm!: number;

  @Column({ type: 'int', default: 0 })
  heightMm!: number;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @OneToMany(() => WarehouseZoneEntity, (zone) => zone.warehouse)
  zones!: WarehouseZoneEntity[];
}
