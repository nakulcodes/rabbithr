import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';
import { Patient } from './patient.entity';
import { Template } from './template.entity';
import { Visit } from './visit.entity';

export enum RecordStatus {
  DRAFT = 'draft',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  SIGNED = 'signed',
  LOCKED = 'locked',
  CANCELLED = 'cancelled',
}

export enum Priority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
  EMERGENCY = 'emergency',
}

@Entity('medical_records')
export class MedicalRecord extends BaseEntity {
  // Basic Record Information
  @Column({ type: 'varchar', length: 100, unique: true })
  @Index()
  recordNumber!: string; // Unique record identifier

  @Column({ type: 'varchar', length: 255 })
  title!: string; // Brief title of the record

  @Column({ type: 'text', nullable: true })
  description?: string; // Brief description

  @Column({ type: 'enum', enum: RecordStatus, default: RecordStatus.DRAFT })
  @Index()
  status!: RecordStatus;

  @Column({ type: 'enum', enum: Priority, default: Priority.NORMAL })
  @Index()
  priority!: Priority;

  // Patient and Visit Relationships
  @ManyToOne(() => Patient, (patient) => patient.medicalRecords, { eager: true })
  @JoinColumn()
  patient!: Relation<Patient>;

  @Column({ type: 'uuid' })
  @Index()
  patientId!: string;

  // Visit Information (record belongs to a visit)
  @ManyToOne(() => Visit, (visit) => visit.medicalRecords)
  @JoinColumn()
  visit?: Relation<Visit>;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  visitId?: string;

  // Template Information (record is created from a template)
  @ManyToOne(() => Template)
  @JoinColumn()
  template!: Relation<Template>;

  @Column({ type: 'uuid' })
  @Index()
  templateId!: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  templateVersion?: string; // Version of template used when record was created

  // Medical Professional Information
  @ManyToOne(() => User, { eager: true })
  @JoinColumn()
  attendingPhysician?: Relation<User>;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  attendingPhysicianId?: string;

  // Template Data - Contains all the actual form data based on the template
  @Column({ type: 'json' })
  templateData!: Record<string, unknown>;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  // Created by User
  @ManyToOne(() => User)
  @JoinColumn()
  createdByUser?: Relation<User>;

  @Column({ type: 'uuid', nullable: true })
  createdByUserId?: string;

  constructor() {
    super();
    this.status = this.status || RecordStatus.DRAFT;
    this.priority = this.priority || Priority.NORMAL;
    this.isActive = this.isActive !== undefined ? this.isActive : true;
  }
}
