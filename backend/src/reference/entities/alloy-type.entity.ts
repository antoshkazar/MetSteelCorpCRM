import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';

@Entity({ name: 'alloy_types' })
export class AlloyTypeEntity extends BaseEntity {
  @Column({ type: 'text', unique: true })
  code!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'numeric', precision: 10, scale: 2, nullable: true })
  densityKgM3?: number;

  @Column({ type: 'text', nullable: true })
  notes?: string;
}
