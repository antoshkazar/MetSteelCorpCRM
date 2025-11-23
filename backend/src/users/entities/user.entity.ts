import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';

export enum UserRole {
  OWNER = 'OWNER',
  SHIFT_MANAGER = 'SHIFT_MANAGER',
  FURNACE_OPERATOR = 'FURNACE_OPERATOR',
  WAREHOUSE_WORKER = 'WAREHOUSE_WORKER',
  LOGISTICIAN = 'LOGISTICIAN',
  ADMIN = 'ADMIN',
}

@Entity({ name: 'users' })
export class UserEntity extends BaseEntity {
  @Column({ type: 'text' })
  fullName!: string;

  @Column({ type: 'text', unique: true })
  email!: string;

  @Column({ type: 'text', nullable: true })
  phone?: string;

  @Column({ type: 'enum', enum: UserRole })
  role!: UserRole;

  @Column({ type: 'text' })
  passwordHash!: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;
}
