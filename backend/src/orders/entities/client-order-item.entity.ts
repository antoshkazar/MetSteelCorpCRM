import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';

@Entity({ name: 'client_order_items' })
export class ClientOrderItemEntity extends BaseEntity {
  @Column({ type: 'int', default: 0 })
  quantity!: number;
}
