import { Entity, Column, OneToMany, OneToOne, Index } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';

export enum OrganizationStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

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
    name: 'personal_workspace',
    type: 'boolean',
    default: false,
    select: false,
    nullable: false,
  })
  personalWorkspace: boolean;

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
    length: 100,
    nullable: true,
  })
  industry?: string;

  @Column({
    type: 'varchar',
    length: 50,
    name: 'company_size',
    nullable: true,
    comment: 'startup, small, medium, large, enterprise',
  })
  companySize?: string;

  @Column({
    type: 'varchar',
    length: 200,
    nullable: true,
  })
  location?: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: 'IST',
  })
  timezone: string;

  @Column({
    type: 'enum',
    enum: OrganizationStatus,
    default: OrganizationStatus.ACTIVE,
  })
  status: OrganizationStatus;

  // Relationships
  @OneToMany(() => User, (user) => user.organization, {
    cascade: false,
  })
  users: User[];
}