import { Entity, Column, ManyToOne, JoinColumn, Index, Relation } from 'typeorm';
import BaseEntity from './base.entity';
import { User } from './user.entity';

export enum ServiceCategory {
  CONSULTATION = 'consultation',
  EXAMINATION = 'examination',
  PROCEDURE = 'procedure',
  SURGERY = 'surgery',
  DIAGNOSTIC = 'diagnostic',
  OTHER = 'other',
}

@Entity('services')
export class Service extends BaseEntity {
  // Basic Service Information
  @Column({ type: 'varchar', length: 100, unique: true })
  @Index()
  serviceCode!: string; // Unique service code (e.g., OPD001, SUR002)

  @Column({ type: 'varchar', length: 255 })
  @Index()
  serviceName!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: ServiceCategory })
  @Index()
  category!: ServiceCategory;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  // Simple pricing
  @Column({ type: 'integer' })
  price!: number; // Price in paise

  // Simple service details
  @Column({ type: 'integer', nullable: true })
  duration?: number; // Duration in minutes

  @Column({ type: 'boolean', default: false })
  requiresAppointment!: boolean;

  // Assigned Doctor/User (e.g., OPD of a specific doctor)
  @ManyToOne(() => User)
  @JoinColumn()
  assignedUser?: Relation<User>;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  assignedUserId?: string;

  @Column({ type: 'text', nullable: true })
  notes?: string;

  constructor() {
    super();
    this.requiresAppointment = this.requiresAppointment || false;
    this.isActive = this.isActive !== undefined ? this.isActive : true;
  }
}
