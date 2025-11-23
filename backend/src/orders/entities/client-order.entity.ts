import { Column, Entity, JoinTable, ManyToMany, OneToMany } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { BilletEntity } from '../../billets/entities/billet.entity';
import { TripEntity } from '../../logistics/entities/trip.entity';

export enum ClientOrderStatus {
  NEW = 'NEW',
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  SHIPPED = 'SHIPPED',
  CANCELLED = 'CANCELLED',
}

export enum ClientOrderPaymentStatus {
  UNPAID = 'UNPAID',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
}

@Entity({ name: 'client_orders' })
export class ClientOrderEntity extends BaseEntity {
  @Column({ type: 'text' })
  clientName!: string;

  @Column({ type: 'text', nullable: true })
  clientCompany?: string | null;

  @Column({ type: 'text', nullable: true })
  contactInfo?: string | null;

  @Column({ type: 'text', nullable: true })
  requestedProducts?: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  desiredShipmentDate?: Date | null;

  @Column({
    type: 'enum',
    enum: ClientOrderStatus,
    default: ClientOrderStatus.NEW,
  })
  status!: ClientOrderStatus;

  @Column({
    type: 'enum',
    enum: ClientOrderPaymentStatus,
    nullable: true,
    default: ClientOrderPaymentStatus.UNPAID,
  })
  paymentStatus?: ClientOrderPaymentStatus | null;

  @OneToMany(() => BilletEntity, (billet) => billet.clientOrder)
  billets?: BilletEntity[];

  @ManyToMany(() => TripEntity, (trip) => trip.orders, { cascade: false })
  @JoinTable({
    name: 'client_order_trips',
    joinColumn: { name: 'order_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'trip_id', referencedColumnName: 'id' },
  })
  trips?: TripEntity[];
}
