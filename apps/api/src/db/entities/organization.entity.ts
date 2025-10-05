import { Entity, Column, OneToMany, OneToOne, Index } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';
import { OrganizationStatus, OrganizationType, Timezone } from '@src/common/constants/enum';

@Entity('organizations')
@Index(['domain'], { unique: true })
@Index(['slug'], { unique: true })
export class Organization extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 200,
    nullable: false,
  })
  name: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: false,
    unique: true,
  })
  type: OrganizationType;

  @Column({
    type: 'varchar',
    length: 100,
    unique: true,
    nullable: false,
  })
  slug: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  domain: string;

  @Column({
    type: 'text',
    name: 'logo_url',
    nullable: true,
  })
  logoUrl?: string;

  @Column({
    type: 'text',
    name: 'website_url',
    nullable: true,
  })
  websiteUrl?: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: 'IST',
  })
  timezone: Timezone;

  @Column({
    type: 'enum',
    enum: OrganizationStatus,
    default: OrganizationStatus.ACTIVE,
  })
  status: OrganizationStatus;

  @OneToMany(() => User, (user) => user.organization, {
    cascade: false,
  })
  users: User[];
}