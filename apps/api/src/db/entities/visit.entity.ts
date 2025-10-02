import { Entity, Column, ManyToOne, JoinColumn, OneToMany, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { Patient } from './patient.entity';
import { User } from './user.entity';
import { Service } from './service.entity';
import { MedicalRecord } from './record.entity';

export enum VisitStatus {
  SCHEDULED = 'scheduled',
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked_in',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show',
  RESCHEDULED = 'rescheduled',
}

export enum VisitType {
  WALK_IN = 'walk_in',
  SCHEDULED = 'scheduled',
  EMERGENCY = 'emergency',
  FOLLOW_UP = 'follow_up',
  CONSULTATION = 'consultation',
  SURGERY = 'surgery',
  DIAGNOSTIC = 'diagnostic',
  VISIT = 'visit', // Converted from appointment to visit
}

export enum Priority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
  EMERGENCY = 'emergency',
}

@Entity('visits')
export class Visit extends BaseEntity {
  // Basic Visit Information
  @Column({ type: 'varchar', length: 50, unique: true })
  @Index()
  visitNumber!: string; // Unique visit number

  @Column({ type: 'enum', enum: VisitType })
  @Index()
  visitType!: VisitType;

  @Column({ type: 'enum', enum: VisitStatus, default: VisitStatus.SCHEDULED })
  @Index()
  status!: VisitStatus;

  @Column({ type: 'enum', enum: Priority, default: Priority.NORMAL })
  @Index()
  priority!: Priority;

  // Patient Information
  @ManyToOne(() => Patient, (patient) => patient.visits)
  @JoinColumn()
  patient!: Relation<Patient>;

  @Column({ type: 'uuid' })
  @Index()
  patientId!: string;

  // Scheduling Information
  @Column({ type: 'timestamp' })
  @Index()
  scheduledAt!: Date;

  // Visit Information
  @Column({ type: 'timestamp', nullable: true })
  checkInTime?: Date;

  @Column({ type: 'timestamp', nullable: true })
  actualStartTime?: Date;

  @Column({ type: 'timestamp', nullable: true })
  actualEndTime?: Date;

  @Column({ type: 'integer', nullable: true })
  actualDuration?: number; // Actual duration in minutes

  @Column({ type: 'integer', default: 0 })
  waitingTime!: number; // Waiting time in minutes

  @Column({ type: 'text' })
  chiefComplaint!: string; // Why patient is visiting

  @Column({ type: 'text', nullable: true })
  reasonForVisit?: string;

  @Column({ type: 'text', nullable: true })
  symptoms?: string;

  // Services
  @OneToMany(() => VisitService, (visitService) => visitService.visit, { cascade: true })
  visitServices?: Relation<VisitService[]>;

  // Medical Records
  @OneToMany(() => MedicalRecord, (medicalRecord) => medicalRecord.visit)
  medicalRecords?: Relation<MedicalRecord[]>;

  // System Information
  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, unknown>;

  // Created by (receptionist/staff who created visit)
  @ManyToOne(() => User)
  @JoinColumn()
  createdByUser?: Relation<User>;

  @Column({ type: 'uuid', nullable: true })
  createdByUserId?: string;

  constructor() {
    super();
    this.status = this.status || VisitStatus.SCHEDULED;
    this.priority = this.priority || Priority.NORMAL;
    this.waitingTime = this.waitingTime || 0;
    this.isActive = this.isActive !== undefined ? this.isActive : true;
  }
}

// Junction table for Visit-Service relationship with pricing
@Entity('visit_services')
export class VisitService extends BaseEntity {
  @ManyToOne(() => Visit, (visit) => visit.visitServices)
  @JoinColumn()
  visit!: Relation<Visit>;

  @Column({ type: 'uuid' })
  @Index()
  visitId!: string;

  @ManyToOne(() => Service)
  @JoinColumn()
  service!: Relation<Service>;

  @Column({ type: 'uuid' })
  @Index()
  serviceId!: string;

  // Pricing at time of visit (may differ from current service price)
  @Column({ type: 'integer' })
  priceAtTimeOfService!: number; // Price in paisa when service was booked

  @Column({ type: 'integer', default: 1 })
  quantity!: number; // Quantity of service

  @Column({ type: 'integer' })
  totalAmount!: number; // Total amount for this service (price * quantity)

  @Column({ type: 'integer', nullable: true })
  discountAmount?: number; // Discount applied in paisa

  @Column({ type: 'integer', nullable: true })
  taxAmount?: number; // Tax amount in paisa

  @Column({ type: 'integer' })
  finalAmount!: number; // Final amount after discount and tax

  @Column({ type: 'varchar', length: 10, default: 'INR' })
  currency!: string;

  // Service-specific information
  @ManyToOne(() => User)
  @JoinColumn()
  performedByUser?: Relation<User>; // Doctor/staff who will perform this service

  @Column({ type: 'uuid', nullable: true })
  performedByUserId?: string;

  @Column({ type: 'timestamp', nullable: true })
  scheduledTime?: Date; // When this specific service is scheduled

  @Column({ type: 'timestamp', nullable: true })
  completedAt?: Date;

  @Column({ type: 'enum', enum: VisitStatus, default: VisitStatus.SCHEDULED })
  status!: VisitStatus;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  constructor() {
    super();
    this.quantity = this.quantity || 1;
    this.currency = this.currency || 'INR';
    this.status = this.status || VisitStatus.SCHEDULED;
  }
}
