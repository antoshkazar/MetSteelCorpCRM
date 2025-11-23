import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';

@Entity({ name: 'auth_sessions' })
export class AuthSessionEntity extends BaseEntity {
  @Column({ type: 'text', nullable: true })
  userAgent?: string;
}
