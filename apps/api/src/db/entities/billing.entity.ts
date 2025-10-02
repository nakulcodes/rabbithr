import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { Patient } from './patient.entity';
import { User } from './user.entity';
import { Visit } from './visit.entity';

export enum BillStatus {
  DRAFT = 'draft',
  GENERATED = 'generated',
  PAID = 'paid',
  CANCELLED = 'cancelled',
}

@Entity('bills')
export class Bill extends BaseEntity {
  @Column({ type: 'varchar', length: 100, unique: true })
  @Index()
  billNumber!: string;

  @Column({ type: 'enum', enum: BillStatus, default: BillStatus.DRAFT })
  @Index()
  status!: BillStatus;

  @Column({ type: 'date' })
  @Index()
  billDate!: Date;

  // Patient Information
  @ManyToOne(() => Patient)
  @JoinColumn()
  patient!: Relation<Patient>;

  @Column({ type: 'uuid' })
  @Index()
  patientId!: string;

  // Visit Information
  @ManyToOne(() => Visit, { nullable: true })
  @JoinColumn()
  visit?: Relation<Visit>;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  visitId?: string;

  // Amount Information (all in paisa)
  @Column({ type: 'integer' })
  subtotalAmount!: number;

  @Column({ type: 'integer', default: 0 })
  discountAmount!: number;

  @Column({ type: 'integer', default: 0 })
  taxAmount!: number;

  @Column({ type: 'integer' })
  totalAmount!: number;

  @Column({ type: 'integer', default: 0 })
  paidAmount!: number;

  @Column({ type: 'integer', default: 0 })
  pendingAmount!: number;

  @Column({ type: 'varchar', length: 10, default: 'INR' })
  currency!: string;

  // Bill Items (detailed breakdown)
  @Column({ type: 'json' })
  billItems!: BillItem[];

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
    this.status = this.status || BillStatus.DRAFT;
    this.discountAmount = this.discountAmount || 0;
    this.taxAmount = this.taxAmount || 0;
    this.paidAmount = this.paidAmount || 0;
    this.pendingAmount = this.pendingAmount || 0;
    this.currency = this.currency || 'INR';
    this.isActive = this.isActive !== undefined ? this.isActive : true;
  }
}

// Interface for bill items
export interface BillItem {
  id: string;
  serviceId: string;
  serviceName: string;
  serviceCode: string;
  description?: string;
  quantity: number;
  unitPrice: number; // Price in paisa
  totalPrice: number; // quantity * unitPrice
  discountAmount?: number;
  discountPercentage?: number;
  taxAmount?: number;
  taxPercentage?: number;
  finalAmount: number; // After discount and tax
  performedByUserId?: string;
  performedByUserName?: string;
  performedAt?: string; // ISO date string
  notes?: string;
}
