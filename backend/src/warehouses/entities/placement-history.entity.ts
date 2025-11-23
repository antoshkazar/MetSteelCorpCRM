import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { BilletEntity } from '../../billets/entities/billet.entity';
import { WarehouseZoneEntity } from './warehouse-zone.entity';
import { WarehouseCellEntity } from './warehouse-cell.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity({ name: 'placement_history' })
export class PlacementHistoryEntity extends BaseEntity {
  @ManyToOne(() => BilletEntity, { nullable: false })
  @JoinColumn({ name: 'billet_id' })
  billet!: BilletEntity;

  @ManyToOne(() => WarehouseZoneEntity, { nullable: true })
  @JoinColumn({ name: 'from_zone_id' })
  fromZone?: WarehouseZoneEntity | null;

  @ManyToOne(() => WarehouseZoneEntity, { nullable: true })
  @JoinColumn({ name: 'to_zone_id' })
  toZone?: WarehouseZoneEntity | null;

  @ManyToOne(() => WarehouseCellEntity, { nullable: true })
  @JoinColumn({ name: 'from_cell_id' })
  fromCell?: WarehouseCellEntity | null;

  @ManyToOne(() => WarehouseCellEntity, { nullable: true })
  @JoinColumn({ name: 'to_cell_id' })
  toCell?: WarehouseCellEntity | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity | null;

  @Column({ type: 'timestamptz', default: () => 'now()' })
  timestamp!: Date;

  @Column({ type: 'text', nullable: true })
  comment?: string;

  @Column({ type: 'int', nullable: true })
  toPositionXmm?: number | null;

  @Column({ type: 'int', nullable: true })
  toPositionYmm?: number | null;

  @Column({ type: 'int', nullable: true })
  toPositionZmm?: number | null;
}
