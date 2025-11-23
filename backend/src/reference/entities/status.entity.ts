import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';

export enum StatusScope {
  SMELTING_TASK = 'SMELTING_TASK',
  BILLET = 'BILLET',
  TRIP = 'TRIP',
  CLIENT_ORDER = 'CLIENT_ORDER',
}

@Entity({ name: 'statuses' })
@Index(['scope', 'code'], { unique: true })
export class StatusEntity extends BaseEntity {
  @Column({ type: 'text', enum: StatusScope })
  scope!: StatusScope;

  @Column({ type: 'text' })
  code!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;
}
