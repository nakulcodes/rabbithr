import { Entity, Column, Index, ManyToOne, JoinColumn, OneToMany, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { Role } from './role.entity';
import { UserType } from '../../common/constants/user-types.enum';
import { Session } from './session.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  @Index()
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  password!: string;

  @Column({ type: 'varchar', length: 255 })
  firstName!: string;

  @Column({ type: 'varchar', length: 255 })
  lastName!: string;

  @Column({ type: 'enum', enum: UserType })
  userType!: UserType;

  @Column({ type: 'boolean', default: false })
  isSuperAdmin!: boolean;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt?: Date;

  @ManyToOne(() => Role, (role) => role.users, { eager: true })
  @JoinColumn()
  role!: Relation<Role>;

  @Column({ type: 'uuid' })
  roleId!: string;

  @OneToMany(() => Session, (session) => session.user)
  sessions?: Relation<Session[]>;
}
