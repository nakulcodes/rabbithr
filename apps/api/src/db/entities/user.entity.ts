import { Entity, Column, Index, ManyToOne, JoinColumn, OneToMany, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { Session } from './session.entity';
import { Organization } from './organization.entity';
import { UserStatus } from '@src/common/constants/enum';


@Entity('users')
export class User extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  email!: string;

  @Column({ type: 'varchar', length: 255 })
  password!: string;

  @Column({ type: 'varchar', length: 255, name: 'first_name' })
  firstName!: string;

  @Column({ type: 'varchar', length: 255, name: 'last_name', nullable: true })
  lastName!: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'google_id' })
  googleId!: string;

  @Column({ type: 'timestamp', nullable: true, name: 'last_login_at' })
  lastLoginAt?: Date;

  @Column({ type: 'varchar', length: 255, nullable: false, name: 'status' })
  status!: UserStatus;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'invite_link' })
  inviteLink!: string;

  @Column({ type: 'uuid' })
  organizationId!: string;

  @OneToMany(() => Session, (session) => session.user)
  sessions?: Relation<Session[]>;

  @ManyToOne(() => Organization, (organization) => organization.users)
  @JoinColumn()
  organization!: Relation<Organization>;
}
