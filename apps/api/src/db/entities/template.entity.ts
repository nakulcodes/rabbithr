import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';

export enum TemplateType {
  CONSULTATION = 'consultation',
  EXAMINATION = 'examination',
  PRESCRIPTION = 'prescription',
  PATIENT_INTAKE = 'patient_intake',
  FOLLOW_UP = 'follow_up',
  OTHER = 'other',
}

export enum TemplateStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

@Entity('templates')
export class Template extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  @Index()
  name!: string;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: TemplateType })
  @Index()
  templateType!: TemplateType;

  @Column({ type: 'enum', enum: TemplateStatus, default: TemplateStatus.ACTIVE })
  @Index()
  status!: TemplateStatus;

  // Template Structure (JSON containing form fields and sections)
  @Column({ type: 'json' })
  templateData!: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  // Created by User
  @ManyToOne(() => User)
  @JoinColumn()
  createdByUser!: Relation<User>;

  @Column({ type: 'uuid' })
  @Index()
  createdByUserId!: string;

  constructor() {
    super();
    this.status = this.status || TemplateStatus.ACTIVE;
    this.isActive = this.isActive !== undefined ? this.isActive : true;
  }
}
