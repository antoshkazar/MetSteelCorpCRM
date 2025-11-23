import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { SmeltingTaskEntity } from '../../smelting-tasks/entities/smelting-task.entity';
import { AlloyTypeEntity } from '../../reference/entities/alloy-type.entity';
import { WarehouseZoneEntity } from '../../warehouses/entities/warehouse-zone.entity';
import { WarehouseCellEntity } from '../../warehouses/entities/warehouse-cell.entity';
import { ClientOrderEntity } from '../../orders/entities/client-order.entity';

export enum BilletStatus {
  COOLING = 'COOLING',
  ON_WAREHOUSE = 'ON_WAREHOUSE',
  LOADING = 'LOADING',
  SHIPPED = 'SHIPPED',
}

@Entity({ name: 'billets' })
export class BilletEntity extends BaseEntity {
  @Column({ type: 'text', unique: true, nullable: true })
  barcode?: string | null;

  @ManyToOne(() => SmeltingTaskEntity, (task) => task.billets, {
    eager: true,
    nullable: false,
  })
  @JoinColumn({ name: 'smelting_task_id' })
  smeltingTask!: SmeltingTaskEntity;

  @ManyToOne(() => AlloyTypeEntity, { eager: true, nullable: false })
  @JoinColumn({ name: 'alloy_type_id' })
  alloyType!: AlloyTypeEntity;

  @Column({ type: 'int' })
  lengthMm!: number;

  @Column({ type: 'int' })
  widthMm!: number;

  @Column({ type: 'int' })
  heightMm!: number;

  @Column({ type: 'numeric', precision: 12, scale: 3 })
  massKg!: number;

  @Column({
    type: 'enum',
    enum: BilletStatus,
    default: BilletStatus.COOLING,
  })
  status!: BilletStatus;

  @ManyToOne(() => WarehouseZoneEntity, { nullable: true })
  @JoinColumn({ name: 'current_zone_id' })
  currentZone?: WarehouseZoneEntity | null;

  @ManyToOne(() => WarehouseCellEntity, { nullable: true })
  @JoinColumn({ name: 'current_cell_id' })
  currentCell?: WarehouseCellEntity | null;

  @ManyToOne(() => ClientOrderEntity, (order) => order.billets, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'client_order_id' })
  clientOrder?: ClientOrderEntity | null;

  @Column({ type: 'int', nullable: true })
  positionXmm?: number | null;

  @Column({ type: 'int', nullable: true })
  positionYmm?: number | null;

  @Column({ type: 'int', nullable: true })
  positionZmm?: number | null;
}
