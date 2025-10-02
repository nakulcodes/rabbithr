import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';
import { Patient } from './patient.entity';
import { Visit } from './visit.entity';

export enum QueueStatus {
  WAITING = 'waiting',
  CALLED = 'called',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum Priority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
  EMERGENCY = 'emergency',
}

export enum QueueType {
  REGISTRATION = 'registration',
  OPTOMETRIST = 'optometrist',
  DOCTOR = 'doctor',
  BILLING = 'billing',
  PHARMACY = 'pharmacy',
  INVESTIGATION = 'investigation',
  EMERGENCY = 'emergency',
}

@Entity('queue')
export class Queue extends BaseEntity {
  // Queue Information
  @Column({ type: 'varchar', length: 20, unique: true })
  @Index()
  queueNumber!: string; // Queue token number (e.g., A001, B045)

  @Column({ type: 'enum', enum: QueueStatus, default: QueueStatus.WAITING })
  @Index()
  status!: QueueStatus;

  @Column({ type: 'enum', enum: Priority, default: Priority.NORMAL })
  priority!: Priority;

  @Column({ type: 'enum', enum: QueueType })
  @Index()
  queueType!: QueueType;

  // Simple timing
  @Column({ type: 'timestamp', nullable: true })
  calledAt?: Date;

  // Patient Relationship
  @ManyToOne(() => Patient, { eager: true })
  @JoinColumn()
  patient!: Relation<Patient>;

  @Column({ type: 'uuid' })
  @Index()
  patientId!: string;

  // Visit relationship
  @ManyToOne(() => Visit, { nullable: true })
  @JoinColumn()
  visit?: Relation<Visit>;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  visitId?: string;

  // Assigned User (Doctor, Optometrist, etc.)
  @ManyToOne(() => User, { eager: true })
  @JoinColumn()
  assignedUser!: Relation<User>;

  @Column({ type: 'uuid' })
  @Index()
  assignedUserId!: string;

  // Queue Management
  @Column({ type: 'integer', default: 0 })
  positionInQueue!: number;

  // Simple queue notes
  @Column({ type: 'text', nullable: true })
  notes?: string;

  constructor() {
    super();
    this.status = this.status || QueueStatus.WAITING;
    this.priority = this.priority || Priority.NORMAL;
    this.positionInQueue = this.positionInQueue || 0;
  }
}
