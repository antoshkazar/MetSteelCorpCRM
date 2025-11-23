import { Column, Entity, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { TripEntity } from './trip.entity';
import { BilletEntity } from '../../billets/entities/billet.entity';

@Entity({ name: 'trip_billets' })
@Unique('UQ_trip_billet', ['trip', 'billet'])
export class TripBilletEntity extends BaseEntity {
  @ManyToOne(() => TripEntity, (trip) => trip.tripBillets, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'trip_id' })
  trip!: TripEntity;

  @ManyToOne(() => BilletEntity, {
    eager: true,
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'billet_id' })
  billet!: BilletEntity;

  @Column({ type: 'int', default: 0 })
  layerIndex!: number;

  @Column({ type: 'int', default: 0 })
  positionIndex!: number;
}
